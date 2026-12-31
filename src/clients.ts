import { pool } from "./database.js";
import { Client } from "./types.js";

// Classe responsável pelas operações de clientes
export class ClientManager {

    // Impede nome ou e-mail em branco
    private validate(client: Client): void {
        if (!client.name.trim() || !client.email.trim()) {
            throw new Error("Nome e e-mail são obrigatórios.");
        }
    }

    // Cadastrar um novo cliente
    async create(client: Client): Promise<number> {
        this.validate(client);

        try {
            const result = await pool.query(
                `INSERT INTO clients (name, email, phone, address)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id`,
                [
                    client.name,
                    client.email,
                    client.phone ?? null,
                    client.address ?? null
                ]
            );

            console.log("Cliente cadastrado com sucesso!");
            return result.rows[0].id;

        } catch (error) {
            if ((error as { code?: string }).code === "23505") {
                throw new Error("Já existe um cliente com este e-mail.");
            }

            throw error;
        }
    }

    // Consultar todos os clientes
    async list(): Promise<Client[]> {
        const result = await pool.query(
            "SELECT * FROM clients ORDER BY id"
        );

        return result.rows as Client[];
    }

    // Consultar um cliente pelo ID
    async findById(id: number): Promise<Client> {
        const result = await pool.query(
            "SELECT * FROM clients WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            throw new Error("Cliente não encontrado.");
        }

        return result.rows[0] as Client;
    }

    // Atualizar os dados de um cliente
    async update(id: number, client: Client): Promise<void> {
        this.validate(client);

        try {
            const result = await pool.query(
                `UPDATE clients
                 SET name = $1, email = $2, phone = $3, address = $4
                 WHERE id = $5`,
                [
                    client.name,
                    client.email,
                    client.phone ?? null,
                    client.address ?? null,
                    id
                ]
            );

            if (result.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            console.log("Cliente atualizado com sucesso!");

        } catch (error) {
            if ((error as { code?: string }).code === "23505") {
                throw new Error("Este e-mail já está cadastrado.");
            }

            throw error;
        }
    }

    // Excluir um cliente
    async remove(id: number): Promise<void> {
        try {
            const result = await pool.query(
                "DELETE FROM clients WHERE id = $1",
                [id]
            );

            if (result.rowCount === 0) {
                throw new Error("Cliente não encontrado.");
            }

            console.log("Cliente excluído com sucesso!");

        } catch (error) {
            if ((error as { code?: string }).code === "23503") {
                throw new Error(
                    "Não é possível excluir um cliente que possui pedidos."
                );
            }

            throw error;
        }
    }
}
