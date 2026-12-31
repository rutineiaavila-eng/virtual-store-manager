import { pool } from "./database.js";

// Classe responsável pelos relatórios da loja
export class ReportManager {

    private limit: number;

    constructor(limit: number = 5) {
        this.limit = limit;
    }

    // Produtos com estoque disponível
    public async productsInStock(): Promise<void> {
        const result = await pool.query(`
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
        console.table(result.rows);
    }

    // Produtos sem estoque
    public async productsOutOfStock(): Promise<void> {
        const result = await pool.query(`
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
        console.table(result.rows);
    }

    // Total de pedidos e valor gasto por cliente
    public async ordersByClient(): Promise<void> {
        const result = await pool.query(`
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
        console.table(result.rows);
    }

    // Quantidade vendida por produto
    public async salesByProduct(): Promise<void> {
        const result = await pool.query(`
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
        console.table(result.rows);
    }

    // Pedidos pendentes de pagamento
    public async pendingOrders(): Promise<void> {
        const result = await pool.query(`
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
        console.table(result.rows);
    }

    // Produtos mais vendidos
    public async bestSellingProducts(): Promise<void> {
        const result = await pool.query(`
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
        `, [this.limit]);

        console.log(`\n${this.limit} produtos mais vendidos:`);
        console.table(result.rows);
    }
}
