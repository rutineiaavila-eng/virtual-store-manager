import { conexao } from "./database.js";

// Representa os dados de um pagamento
export interface Pagamento {
    id?: number;
    order_id: number;
    payment_method: "card" | "boleto" | "pix";
    amount: number;
}

// Classe responsável pelas operações de pagamento
export class Pagamentos {

    // Registrar o pagamento de um pedido
    async registrar(pagamento: Pagamento): Promise<void> {
        const banco = await conexao.connect();

        try {
            await banco.query("BEGIN");

            // Consulta o pedido
            const pedido = await banco.query(
                `SELECT id, total, status
                 FROM orders
                 WHERE id = $1
                 FOR UPDATE`,
                [pagamento.order_id]
            );

            if (pedido.rowCount === 0) {
                throw new Error("Pedido não encontrado.");
            }

            if (pedido.rows[0].status === "cancelled") {
                throw new Error("Não é possível pagar um pedido cancelado.");
            }

            if (pedido.rows[0].status === "paid") {
                throw new Error("Este pedido já está pago.");
            }

            // Valida o valor do pagamento
            const totalPedido = Number(pedido.rows[0].total);

            if (!Number.isFinite(pagamento.amount) ||
                Number(pagamento.amount.toFixed(2)) !==
                Number(totalPedido.toFixed(2))) {
                throw new Error(
                    "O valor do pagamento deve ser igual ao total do pedido."
                );
            }

            // Registra o pagamento
            await banco.query(
                `INSERT INTO payments
                 (order_id, payment_method, amount)
                 VALUES ($1, $2, $3)`,
                [
                    pagamento.order_id,
                    pagamento.payment_method,
                    pagamento.amount
                ]
            );

            // Atualiza o status do pedido
            await banco.query(
                "UPDATE orders SET status = 'paid' WHERE id = $1",
                [pagamento.order_id]
            );

            await banco.query("COMMIT");

            console.log("Pagamento registrado com sucesso!");

        } catch (erro) {
            await banco.query("ROLLBACK");
            console.error("Erro ao registrar pagamento:", erro);
            throw erro;
        } finally {
            banco.release();
        }
    }

    // Consultar os pagamentos registrados
    async listar(): Promise<Pagamento[]> {
        try {
            const resultado = await conexao.query(
                `SELECT
                    p.id,
                    p.order_id,
                    p.payment_method,
                    p.amount,
                    p.payment_date
                 FROM payments p
                 ORDER BY p.payment_date DESC`
            );

            return resultado.rows as Pagamento[];
        } catch (erro) {
            console.error("Erro ao consultar pagamentos:", erro);
            throw erro;
        }
    }
}