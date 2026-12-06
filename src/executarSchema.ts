
import { readFile } from "node:fs/promises";
import { conexao } from "./database.js";

async function executarSchema(): Promise<void> {
    try {
        const sql = await readFile("database/schema.sql", "utf8");

        await conexao.query(sql);

        console.log("Tabelas criadas com sucesso!");
    } catch (erro) {
        console.error("Erro ao criar as tabelas:", erro);
    } finally {
        await conexao.end();
    }
}

executarSchema();
