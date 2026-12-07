import { conexao } from "./database.js";

// Representa os dados de um cliente
export interface Cliente {
    id?: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
}

// Classe responsável pelas operações de clientes
export class Clientes {

    // Cadastrar um novo cliente
    async cadastrar(cliente: Cliente): Promise<number> {
        try {
            const resultado = await conexao.query(
                `INSERT INTO clients (name, email, phone, address)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id`,
                [
                    cliente.name,
                    cliente.email,
                    cliente.phone ?? null,
                    cliente.address ?? null
                ]
            );

            console.log("Cliente cadastrado com sucesso!");
            return resultado.rows[0].id;

        } catch (erro) {
            if ((erro as { code?: string }).code === "23505") {
                throw new Error("Já existe um cliente com este e-mail.");
            }

            throw erro;
        }
    }

    // Consultar todos os clientes
    async listar(): Promise<Cliente[]> {
        const resultado = await conexao.query(
            "SELECT * FROM clients ORDER BY id"
        );

        return resultado.rows as Cliente[];
    }

    // Consultar um cliente pelo ID
    async consultarPorId(id: number): Promise<Cliente> {
        const resultado = await conexao.query(
            "SELECT * FROM clients WHERE id = $1",
            [id]
        );

        if (resultado.rows.length === 0) {
            throw new Error("Cliente não encontrado.");
        }

        return resultado.rows[0] as Cliente;
    }

    // Atualizar os dados de um cliente
    async atualizar(id: number, cliente: Cliente): Promise<void> {
        try {
            const resultado = await conexao.query(
                `UPDATE clients
                 SET name = $1, email = $2, phone = $3, address = $4
                 WHERE id = $5`,
                [
                    cliente.name,
                    cliente.email,
                    cliente.phone ?? null,
                    cliente.address ?? null,
                    id
                ]
            );

            if (resultado.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            console.log("Cliente atualizado com sucesso!");

        } catch (erro) {
            if ((erro as { code?: string }).code === "23505") {
                throw new Error("Este e-mail já está cadastrado.");
            }

            throw erro;
        }
    }

    // Excluir um cliente
    async excluir(id: number): Promise<void> {
        try {
            const resultado = await conexao.query(
                "DELETE FROM clients WHERE id = $1",
                [id]
            );

            if (resultado.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            console.log("Cliente excluído com sucesso!");

        } catch (erro) {
            if ((erro as { code?: string }).code === "23503") {
                throw new Error(
                    "Não é possível excluir um cliente que possui pedidos."
                );
            }

            throw erro;
        }
    }
}