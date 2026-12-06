import { conexao } from "./database.js";

// Representa os dados do estoque
export interface Estoque {
    id?: number;
    product_id: number;
    quantity: number;
}

// Classe responsável pelo controle de estoque
export class Inventario {

    // Consultar todo o estoque
    async listar(): Promise<Estoque[]> {
        try {
            const resultado = await conexao.query(
                `SELECT
                    s.id,
                    s.product_id,
                    p.name AS product_name,
                    s.quantity,
                    s.updated_at
                 FROM stock s
                 INNER JOIN products p ON p.id = s.product_id
                 ORDER BY p.name`
            );

            return resultado.rows as Estoque[];
        } catch (erro) {
            console.error("Erro ao consultar estoque:", erro);
            throw erro;
        }
    }

    // Registrar entrada de produtos no estoque
    async entrada(productId: number, quantidade: number): Promise<void> {
        try {
            if (!Number.isInteger(quantidade) || quantidade <= 0) {
                throw new Error("A quantidade deve ser um número inteiro positivo.");
            }

            const resultado = await conexao.query(
                `INSERT INTO stock (product_id, quantity)
                 VALUES ($1, $2)
                 ON CONFLICT (product_id)
                 DO UPDATE SET
                    quantity = stock.quantity + EXCLUDED.quantity,
                    updated_at = CURRENT_TIMESTAMP`,
                [productId, quantidade]
            );

            console.log("Entrada registrada com sucesso!");
        } catch (erro) {
            console.error("Erro ao registrar entrada:", erro);
            throw erro;
        }
    }

    // Registrar saída de produtos do estoque
    async saida(productId: number, quantidade: number): Promise<void> {
        try {
            if (!Number.isInteger(quantidade) || quantidade <= 0) {
                throw new Error("A quantidade deve ser um número inteiro positivo.");
            }

            const resultado = await conexao.query(
                `UPDATE stock
                 SET quantity = quantity - $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE product_id = $2
                   AND quantity >= $1`,
                [quantidade, productId]
            );

            if (resultado.rowCount === 0) {
                throw new Error(
                    "Produto sem estoque cadastrado ou quantidade insuficiente."
                );
            }

            console.log("Saída registrada com sucesso!");
        } catch (erro) {
            console.error("Erro ao registrar saída:", erro);
            throw erro;
        }
    }
}
