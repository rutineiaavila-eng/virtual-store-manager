import dotenv from "dotenv";
import { Pool } from "pg";

// Carrega as configurações do arquivo .env
dotenv.config();

// Configura a conexão com o banco de dados
export const conexao = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Verifica se a conexão com o banco de dados está funcionando
export async function testarConexao(): Promise<void> {
    try {
        await conexao.query("SELECT NOW()");
        console.log("Conexão com o banco de dados realizada com sucesso!");
    } catch (erro) {
        console.error("Erro ao conectar com o banco de dados:", erro);
        throw erro;
    }
}