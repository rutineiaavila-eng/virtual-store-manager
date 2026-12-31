
import { readFile } from "node:fs/promises";
import { pool } from "./database.js";

async function runSchema(): Promise<void> {
    try {
        const sql = await readFile("database/schema.sql", "utf8");

        await pool.query(sql);

        console.log("Tabelas criadas com sucesso!");
    } catch (error) {
        console.error("Erro ao criar as tabelas:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

runSchema();
