import { conexao } from "./database.js";

// Representa os dados do estoque
export interface Estoque {
    id?: number | null;
    product_id: number;
    product_name?: string;
    quantity: number;
    updated_at?: Date | null;
}

// Classe responsável pelo controle de estoque
export class Inventario {

    // Consultar todo o estoque
    async listar(): Promise<Estoque[]> {
        const resultado = await conexao.query(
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

        return resultado.rows as Estoque[];
    }

    // Consultar o estoque de um produto pelo ID
    async consultarPorProduto(productId: number): Promise<Estoque> {
        const resultado = await conexao.query(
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

        if (resultado.rows.length === 0) {
            throw new Error("Produto não encontrado.");
        }

        return resultado.rows[0] as Estoque;
    }

    // Registrar entrada de produtos no estoque
    async entrada(productId: number, quantidade: number): Promise<void> {
        if (!Number.isInteger(quantidade) || quantidade <= 0) {
            throw new Error(
                "A quantidade deve ser um número inteiro positivo."
            );
        }

        await this.consultarPorProduto(productId);

        await conexao.query(
            `INSERT INTO stock (product_id, quantity)
             VALUES ($1, $2)
             ON CONFLICT (product_id)
             DO UPDATE SET
                quantity = stock.quantity + EXCLUDED.quantity,
                updated_at = CURRENT_TIMESTAMP`,
            [productId, quantidade]
        );

        console.log("Entrada registrada com sucesso!");
    }

    // Registrar saída de produtos do estoque
    async saida(productId: number, quantidade: number): Promise<void> {
        if (!Number.isInteger(quantidade) || quantidade <= 0) {
            throw new Error(
                "A quantidade deve ser um número inteiro positivo."
            );
        }

        await this.consultarPorProduto(productId);

        const resultado = await conexao.query(
            `UPDATE stock
             SET quantity = quantity - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE product_id = $2
               AND quantity >= $1`,
            [quantidade, productId]
        );

        if (resultado.rowCount === 0) {
            throw new Error("Estoque insuficiente para este produto.");
        }

        console.log("Saída registrada com sucesso!");
    }
}