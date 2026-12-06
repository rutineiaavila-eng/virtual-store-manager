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
        try {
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

        } catch (erro) {
            console.error("Erro ao cadastrar produto:", erro);
            throw erro;
        }
    }

    // Consultar todos os produtos
    async listar(): Promise<Produto[]> {
        try {
            const resultado = await conexao.query(
                "SELECT * FROM products ORDER BY id"
            );

            return resultado.rows as Produto[];
        } catch (erro) {
            console.error("Erro ao listar produtos:", erro);
            throw erro;
        }
    }

    // Atualizar os dados de um produto
    async atualizar(id: number, produto: Produto): Promise<void> {
        try {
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
        } catch (erro) {
            console.error("Erro ao atualizar produto:", erro);
            throw erro;
        }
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
            console.error("Erro ao excluir produto:", erro);
            throw erro;
        }
    }
}