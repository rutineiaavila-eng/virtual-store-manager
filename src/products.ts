import { conexao } from "./database.js";

// Representa os dados de um produto
export interface Produto {
    id?: number;
    name: string;
    description?: string;
    price: number;
}

// Classe responsável pelas operações de produtos
export class Produtos {

    // Cadastrar um novo produto
    async cadastrar(produto: Produto): Promise<number> {
        if (!Number.isFinite(produto.price) || produto.price <= 0) {
            throw new Error("O preço deve ser maior que zero.");
        }

        const resultado = await conexao.query(
            `INSERT INTO products (name, description, price)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [
                produto.name,
                produto.description ?? null,
                produto.price
            ]
        );

        console.log("Produto cadastrado com sucesso!");
        return resultado.rows[0].id;
    }

    // Consultar todos os produtos
    async listar(): Promise<Produto[]> {
        const resultado = await conexao.query(
            "SELECT * FROM products ORDER BY id"
        );

        return resultado.rows as Produto[];
    }

    // Consultar um produto pelo ID
    async consultarPorId(id: number): Promise<Produto> {
        const resultado = await conexao.query(
            "SELECT * FROM products WHERE id = $1",
            [id]
        );

        if (resultado.rows.length === 0) {
            throw new Error("Produto não encontrado.");
        }

        return resultado.rows[0] as Produto;
    }

    // Atualizar os dados de um produto
    async atualizar(id: number, produto: Produto): Promise<void> {
        if (!Number.isFinite(produto.price) || produto.price <= 0) {
            throw new Error("O preço deve ser maior que zero.");
        }

        const resultado = await conexao.query(
            `UPDATE products
             SET name = $1, description = $2, price = $3
             WHERE id = $4`,
            [
                produto.name,
                produto.description ?? null,
                produto.price,
                id
            ]
        );

        if (resultado.rowCount === 0) {
            throw new Error("Produto não encontrado.");
        }

        console.log("Produto atualizado com sucesso!");
    }

    // Excluir um produto
    async excluir(id: number): Promise<void> {
        try {
            const resultado = await conexao.query(
                "DELETE FROM products WHERE id = $1",
                [id]
            );

            if (resultado.rowCount === 0) {
                throw new Error("Produto não encontrado.");
            }

            console.log("Produto excluído com sucesso!");

        } catch (erro) {
            if ((erro as { code?: string }).code === "23503") {
                throw new Error(
                    "Não é possível excluir um produto vinculado ao estoque ou a pedidos."
                );
            }

            throw erro;
        }
    }
}