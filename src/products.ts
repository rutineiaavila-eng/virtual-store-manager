import { pool } from "./database.js";
import { Product } from "./types.js";

// Classe responsável pelas operações de produtos
export class ProductManager {

    // Impede nome em branco e preço inválido
    private validate(product: Product): void {
        if (!product.name.trim()) {
            throw new Error("O nome do produto é obrigatório.");
        }

        if (!Number.isFinite(product.price) || product.price <= 0) {
            throw new Error("O preço deve ser maior que zero.");
        }
    }

    // Cadastrar um novo produto
    async create(product: Product): Promise<number> {
        this.validate(product);

        const result = await pool.query(
            `INSERT INTO products (name, description, price)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [
                product.name,
                product.description ?? null,
                product.price
            ]
        );

        console.log("Produto cadastrado com sucesso!");
        return result.rows[0].id;
    }

    // Consultar todos os produtos
    async list(): Promise<Product[]> {
        const result = await pool.query(
            "SELECT * FROM products ORDER BY id"
        );

        return result.rows as Product[];
    }

    // Consultar um produto pelo ID
    async findById(id: number): Promise<Product> {
        const result = await pool.query(
            "SELECT * FROM products WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            throw new Error("Produto não encontrado.");
        }

        return result.rows[0] as Product;
    }

    // Atualizar os dados de um produto
    async update(id: number, product: Product): Promise<void> {
        this.validate(product);

        const result = await pool.query(
            `UPDATE products
             SET name = $1, description = $2, price = $3
             WHERE id = $4`,
            [
                product.name,
                product.description ?? null,
                product.price,
                id
            ]
        );

        if (result.rowCount === 0) {
            throw new Error("Produto não encontrado.");
        }

        console.log("Produto atualizado com sucesso!");
    }

    // Excluir um produto
    async remove(id: number): Promise<void> {
        try {
            const result = await pool.query(
                "DELETE FROM products WHERE id = $1",
                [id]
            );

            if (result.rowCount === 0) {
                throw new Error("Produto não encontrado.");
            }

            console.log("Produto excluído com sucesso!");

        } catch (error) {
            if ((error as { code?: string }).code === "23503") {
                throw new Error(
                    "Não é possível excluir um produto vinculado ao estoque ou a pedidos."
                );
            }

            throw error;
        }
    }
}
