import { pool } from "./database.js";
import { Order } from "./types.js";

// Classe responsável pelas operações de pedidos
export class OrderManager {

    // Cadastrar um novo pedido
    async create(order: Order): Promise<number> {
        const connection = await pool.connect();

        try {
            await connection.query("BEGIN");

            if (!order.items || order.items.length === 0) {
                throw new Error(
                    "O pedido deve possuir pelo menos um produto."
                );
            }

            // Verifica se o cliente existe
            const client = await connection.query(
                "SELECT id FROM clients WHERE id = $1",
                [order.client_id]
            );

            if (client.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            // Cria o pedido inicialmente com total zero
            const newOrder = await connection.query(
                `INSERT INTO orders (client_id, total)
                 VALUES ($1, 0)
                 RETURNING id`,
                [order.client_id]
            );

            const orderId = newOrder.rows[0].id;
            let orderTotal = 0;

            // Verifica os produtos e atualiza o estoque
            for (const item of order.items) {

                if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                    throw new Error(
                        "A quantidade deve ser um número inteiro positivo."
                    );
                }

                // Verifica a existência e o preço do produto
                const product = await connection.query(
                    "SELECT price FROM products WHERE id = $1",
                    [item.product_id]
                );

                if (product.rowCount === 0) {
                    throw new Error(
                        `Produto ${item.product_id} não encontrado.`
                    );
                }

                // Bloqueia o estoque durante a operação
                const stock = await connection.query(
                    `SELECT quantity
                     FROM stock
                     WHERE product_id = $1
                     FOR UPDATE`,
                    [item.product_id]
                );

                if (
                    stock.rowCount === 0 ||
                    stock.rows[0].quantity < item.quantity
                ) {
                    throw new Error(
                        `Estoque insuficiente para o produto ${item.product_id}.`
                    );
                }

                const unitPrice = Number(product.rows[0].price);

                // Calcula o valor do item
                const subtotal = unitPrice * item.quantity;
                orderTotal += subtotal;

                // Registra o produto no pedido
                await connection.query(
                    `INSERT INTO order_items
                     (order_id, product_id, quantity, unit_price)
                     VALUES ($1, $2, $3, $4)`,
                    [
                        orderId,
                        item.product_id,
                        item.quantity,
                        unitPrice
                    ]
                );

                // Deduz a quantidade do estoque
                await connection.query(
                    `UPDATE stock
                     SET quantity = quantity - $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2`,
                    [item.quantity, item.product_id]
                );
            }

            // Atualiza o valor total do pedido
            await connection.query(
                "UPDATE orders SET total = $1 WHERE id = $2",
                [Number(orderTotal.toFixed(2)), orderId]
            );

            await connection.query("COMMIT");

            console.log(`Pedido ${orderId} cadastrado com sucesso!`);
            console.log(`Total do pedido: R$ ${orderTotal.toFixed(2)}`);

            return orderId;

        } catch (error) {
            await connection.query("ROLLBACK");
            throw error;

        } finally {
            connection.release();
        }
    }

    // Consultar todos os pedidos
    async list(): Promise<Order[]> {
        const result = await pool.query(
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

        return result.rows as Order[];
    }

    // Exibir os pedidos e seus respectivos produtos
    async printOrders(): Promise<void> {
        const orderList = await this.list();

        if (orderList.length === 0) {
            console.log("Nenhum pedido cadastrado.");
            return;
        }

        for (const order of orderList) {
            const { items, ...orderData } = order;

            console.log(`\nPedido: ${order.id}`);
            console.table([orderData]);

            console.log("Produtos do pedido:");
            console.table(items);
        }
    }

    // Cancelar um pedido e devolver os produtos ao estoque
    async cancel(id: number): Promise<void> {
        const connection = await pool.connect();

        try {
            await connection.query("BEGIN");

            // Consulta e bloqueia o pedido
            const order = await connection.query(
                `SELECT id, status
                 FROM orders
                 WHERE id = $1
                 FOR UPDATE`,
                [id]
            );

            if (order.rowCount === 0) {
                throw new Error("Pedido não encontrado.");
            }

            if (order.rows[0].status === "cancelled") {
                throw new Error("Este pedido já foi cancelado.");
            }

            if (order.rows[0].status === "paid") {
                throw new Error(
                    "Não é possível cancelar um pedido já pago."
                );
            }

            // Consulta os produtos do pedido
            const items = await connection.query(
                `SELECT product_id, quantity
                 FROM order_items
                 WHERE order_id = $1`,
                [id]
            );

            // Devolve os produtos ao estoque
            for (const item of items.rows) {
                const result = await connection.query(
                    `UPDATE stock
                     SET quantity = quantity + $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2`,
                    [item.quantity, item.product_id]
                );

                if (result.rowCount === 0) {
                    throw new Error(
                        `Estoque do produto ${item.product_id} não encontrado.`
                    );
                }
            }

            // Atualiza o status do pedido
            await connection.query(
                "UPDATE orders SET status = 'cancelled' WHERE id = $1",
                [id]
            );

            await connection.query("COMMIT");

            console.log(`Pedido ${id} cancelado com sucesso!`);
            console.log("Os produtos foram devolvidos ao estoque.");

        } catch (error) {
            await connection.query("ROLLBACK");
            throw error;

        } finally {
            connection.release();
        }
    }
}
