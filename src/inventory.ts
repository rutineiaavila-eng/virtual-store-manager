import { pool } from "./database.js";
import { Stock } from "./types.js";

// Classe responsável pelo controle de estoque
export class InventoryManager {

    // Consultar todo o estoque
    async list(): Promise<Stock[]> {
        const result = await pool.query(
            `SELECT
                s.id,
                p.id AS product_id,
                p.name AS product_name,
                COALESCE(s.quantity, 0) AS quantity,
                s.updated_at
             FROM products p
             LEFT JOIN stock s ON p.id = s.product_id
             ORDER BY p.name, p.id`
        );

        return result.rows as Stock[];
    }

    // Consultar o estoque de um produto pelo ID
    async findByProduct(productId: number): Promise<Stock> {
        const result = await pool.query(
            `SELECT
                s.id,
                p.id AS product_id,
                p.name AS product_name,
                COALESCE(s.quantity, 0) AS quantity,
                s.updated_at
             FROM products p
             LEFT JOIN stock s ON p.id = s.product_id
             WHERE p.id = $1`,
            [productId]
        );

        if (result.rows.length === 0) {
            throw new Error("Produto não encontrado.");
        }

        return result.rows[0] as Stock;
    }

    // Registrar entrada de produtos no estoque
    async addStock(productId: number, quantity: number): Promise<void> {
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error(
                "A quantidade deve ser um número inteiro positivo."
            );
        }

        await this.findByProduct(productId);

        await pool.query(
            `INSERT INTO stock (product_id, quantity)
             VALUES ($1, $2)
             ON CONFLICT (product_id)
             DO UPDATE SET
                quantity = stock.quantity + EXCLUDED.quantity,
                updated_at = CURRENT_TIMESTAMP`,
            [productId, quantity]
        );

        console.log("Entrada registrada com sucesso!");
    }

    // Registrar saída de produtos do estoque
    async removeStock(productId: number, quantity: number): Promise<void> {
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error(
                "A quantidade deve ser um número inteiro positivo."
            );
        }

        await this.findByProduct(productId);

        const result = await pool.query(
            `UPDATE stock
             SET quantity = quantity - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE product_id = $2
               AND quantity >= $1`,
            [quantity, productId]
        );

        if (result.rowCount === 0) {
            throw new Error("Estoque insuficiente para este produto.");
        }

        console.log("Saída registrada com sucesso!");
    }
}
