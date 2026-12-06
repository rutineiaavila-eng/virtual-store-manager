import { conexao } from "./database.js";

// Representa um item do pedido
export interface ItemPedido {
    product_id: number;
    quantity: number;
}

// Representa os dados de um pedido
export interface Pedido {
    id?: number;
    client_id: number;
    items: ItemPedido[];
    total?: number;
    status?: string;
}

// Classe responsável pelas operações de pedidos
export class Pedidos {

    // Cadastrar um novo pedido
    async cadastrar(pedido: Pedido): Promise<number> {
        const banco = await conexao.connect();

        try {
            await banco.query("BEGIN");

            if (!pedido.items || pedido.items.length === 0) {
                throw new Error(
                    "O pedido deve possuir pelo menos um produto."
                );
            }

            // Verifica se o cliente existe
            const cliente = await banco.query(
                "SELECT id FROM clients WHERE id = $1",
                [pedido.client_id]
            );

            if (cliente.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            // Cria o pedido inicialmente com total zero
            const novoPedido = await banco.query(
                `INSERT INTO orders (client_id, total)
                 VALUES ($1, 0)
                 RETURNING id`,
                [pedido.client_id]
            );

            const pedidoId = novoPedido.rows[0].id;
            let totalPedido = 0;

            // Verifica os produtos e atualiza o estoque
            for (const item of pedido.items) {

                if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                    throw new Error(
                        "A quantidade deve ser um número inteiro positivo."
                    );
                }

                // Verifica a existência e o preço do produto
                const produto = await banco.query(
                    "SELECT price FROM products WHERE id = $1",
                    [item.product_id]
                );

                if (produto.rowCount === 0) {
                    throw new Error(
                        `Produto ${item.product_id} não encontrado.`
                    );
                }

                // Bloqueia o estoque durante a operação
                const estoque = await banco.query(
                    `SELECT quantity
                     FROM stock
                     WHERE product_id = $1
                     FOR UPDATE`,
                    [item.product_id]
                );

                if (
                    estoque.rowCount === 0 ||
                    estoque.rows[0].quantity < item.quantity
                ) {
                    throw new Error(
                        `Estoque insuficiente para o produto ${item.product_id}.`
                    );
                }

                const precoUnitario = Number(produto.rows[0].price);

                // Calcula o valor do item
                const subtotal = precoUnitario * item.quantity;
                totalPedido += subtotal;

                // Registra o produto no pedido
                await banco.query(
                    `INSERT INTO order_items
                     (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)`,
                    [
                        pedidoId,
                        item.product_id,
                        item.quantity,
                        precoUnitario
                    ]
                );

                // Deduz a quantidade do estoque
                await banco.query(
                    `UPDATE stock
                     SET quantity = quantity - $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2`,
                    [item.quantity, item.product_id]
                );
            }

            // Atualiza o valor total do pedido
            await banco.query(
                "UPDATE orders SET total = $1 WHERE id = $2",
                [Number(totalPedido.toFixed(2)), pedidoId]
            );

            await banco.query("COMMIT");

            console.log(`Pedido ${pedidoId} cadastrado com sucesso!`);
            console.log(`Total do pedido: R$ ${totalPedido.toFixed(2)}`);

            return pedidoId;

        } catch (erro) {
            await banco.query("ROLLBACK");
            throw erro;

        } finally {
            banco.release();
        }
    }

    // Consultar todos os pedidos
    async listar(): Promise<Pedido[]> {
        try {
            const resultado = await conexao.query(
                `SELECT
                    o.id,
                    o.client_id,
                    c.name AS client_name,
                    o.order_date,
                    o.status,
                    o.total,
                    COALESCE(
                        JSON_AGG(
                            JSON_BUILD_OBJECT(
                                'product_id', oi.product_id,
                                'product_name', p.name,
                                'quantity', oi.quantity,
                                'unit_price', oi.unit_price
                            )
                        ) FILTER (WHERE oi.id IS NOT NULL),
                        '[]'
                    ) AS items
                 FROM orders o
                 INNER JOIN clients c ON c.id = o.client_id
                 LEFT JOIN order_items oi ON oi.order_id = o.id
                 LEFT JOIN products p ON p.id = oi.product_id
                 GROUP BY o.id, c.name
                 ORDER BY o.order_date DESC`
            );

            return resultado.rows as Pedido[];

        } catch (erro) {
            throw erro;
        }
    }

    // Exibir os pedidos e seus respectivos produtos
    async exibirPedidos(): Promise<void> {
        const lista = await this.listar();

        if (lista.length === 0) {
            console.log("Nenhum pedido cadastrado.");
            return;
        }

        for (const pedido of lista) {
            const { items, ...dadosPedido } = pedido;

            console.log(`\nPedido: ${pedido.id}`);
            console.table([dadosPedido]);

            console.log("Produtos do pedido:");
            console.table(items);
        }
    }

    // Cancelar um pedido e devolver os produtos ao estoque
    async cancelar(id: number): Promise<void> {
        const banco = await conexao.connect();

        try {
            await banco.query("BEGIN");

            // Consulta e bloqueia o pedido
            const pedido = await banco.query(
                `SELECT id, status
                 FROM orders
                 WHERE id = $1
                 FOR UPDATE`,
                [id]
            );

            if (pedido.rowCount === 0) {
                throw new Error("Pedido não encontrado.");
            }

            if (pedido.rows[0].status === "cancelled") {
                throw new Error("Este pedido já foi cancelado.");
            }

            if (pedido.rows[0].status === "paid") {
                throw new Error(
                    "Não é possível cancelar um pedido já pago."
                );
            }

            // Consulta os produtos do pedido
            const itens = await banco.query(
                `SELECT product_id, quantity
                 FROM order_items
                 WHERE order_id = $1`,
                [id]
            );

            // Devolve os produtos ao estoque
            for (const item of itens.rows) {
                const resultado = await banco.query(
                    `UPDATE stock
                     SET quantity = quantity + $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2`,
                    [item.quantity, item.product_id]
                );

                if (resultado.rowCount === 0) {
                    throw new Error(
                        `Estoque do produto ${item.product_id} não encontrado.`
                    );
                }
            }

            // Atualiza o status do pedido
            await banco.query(
                "UPDATE orders SET status = 'cancelled' WHERE id = $1",
                [id]
            );

            await banco.query("COMMIT");

            console.log(`Pedido ${id} cancelado com sucesso!`);
            console.log("Os produtos foram devolvidos ao estoque.");

        } catch (erro) {
            await banco.query("ROLLBACK");
            throw erro;

        } finally {
            banco.release();
        }
    }
}