import { conexao } from "./database.js";

// Classe responsável pelos relatórios da loja
export class Relatorios {

    private limite: number;

    constructor(limite: number = 5) {
        this.limite = limite;
    }

    // Produtos com estoque disponível
    public async produtosComEstoque(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                p.id,
                p.name AS produto,
                p.price AS preco,
                s.quantity AS quantidade
            FROM products p
            INNER JOIN stock s ON s.product_id = p.id
            WHERE s.quantity > 0
            ORDER BY p.name
        `);

        console.log("\nProdutos com estoque disponível:");
        console.table(resultado.rows);
    }

    // Produtos sem estoque
    public async produtosSemEstoque(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                p.id,
                p.name AS produto,
                COALESCE(s.quantity, 0) AS quantidade
            FROM products p
            LEFT JOIN stock s ON s.product_id = p.id
            WHERE COALESCE(s.quantity, 0) = 0
            ORDER BY p.name
        `);

        console.log("\nProdutos sem estoque:");
        console.table(resultado.rows);
    }

    // Total de pedidos e valor gasto por cliente
    public async pedidosPorCliente(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                c.id,
                c.name AS cliente,
                COUNT(o.id) AS total_pedidos,
                COALESCE(
                    SUM(o.total) FILTER (WHERE o.status = 'paid'),
                    0
                ) AS valor_gasto
            FROM clients c
            LEFT JOIN orders o ON o.client_id = c.id
            GROUP BY c.id, c.name
            ORDER BY c.name
        `);

        console.log("\nPedidos e valor gasto por cliente:");
        console.table(resultado.rows);
    }

    // Quantidade vendida por produto
    public async vendasPorProduto(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                p.id,
                p.name AS produto,
                COALESCE(
                    SUM(oi.quantity) FILTER (WHERE o.status = 'paid'),
                    0
                ) AS quantidade_vendida
            FROM products p
            LEFT JOIN order_items oi ON oi.product_id = p.id
            LEFT JOIN orders o ON o.id = oi.order_id
            GROUP BY p.id, p.name
            ORDER BY quantidade_vendida DESC
        `);

        console.log("\nQuantidade vendida por produto:");
        console.table(resultado.rows);
    }

    // Pedidos pendentes de pagamento
    public async pedidosPendentes(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                o.id AS pedido,
                c.name AS cliente,
                o.order_date AS data_pedido,
                o.total AS valor,
                o.status
            FROM orders o
            INNER JOIN clients c ON c.id = o.client_id
            WHERE o.status = 'pending'
            ORDER BY o.order_date
        `);

        console.log("\nPedidos pendentes de pagamento:");
        console.table(resultado.rows);
    }

    // Produtos mais vendidos
    public async produtosMaisVendidos(): Promise<void> {
        const resultado = await conexao.query(`
            SELECT
                p.id,
                p.name AS produto,
                SUM(oi.quantity) AS quantidade_vendida
            FROM products p
            INNER JOIN order_items oi ON oi.product_id = p.id
            INNER JOIN orders o ON o.id = oi.order_id
            WHERE o.status = 'paid'
            GROUP BY p.id, p.name
            ORDER BY quantidade_vendida DESC, p.id
            LIMIT $1
        `, [this.limite]);

        console.log(`\n${this.limite} produtos mais vendidos:`);
        console.table(resultado.rows);
    }
}