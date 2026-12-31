import { pool } from "./database.js";
import { Payment } from "./types.js";

// Classe responsável pelas operações de pagamento
export class PaymentManager {

    // Registrar o pagamento de um pedido
    async register(payment: Payment): Promise<void> {
        const connection = await pool.connect();

        try {
            await connection.query("BEGIN");

            // Consulta o pedido
            const order = await connection.query(
                `SELECT id, total, status
                 FROM orders
                 WHERE id = $1
                 FOR UPDATE`,
                [payment.order_id]
            );

            if (order.rowCount === 0) {
                throw new Error("Pedido não encontrado.");
            }

            if (order.rows[0].status === "cancelled") {
                throw new Error("Não é possível pagar um pedido cancelado.");
            }

            if (order.rows[0].status === "paid") {
                throw new Error("Este pedido já está pago.");
            }

            // Valida o valor do pagamento
            const orderTotal = Number(order.rows[0].total);

            if (!Number.isFinite(payment.amount) ||
                Number(payment.amount.toFixed(2)) !==
                Number(orderTotal.toFixed(2))) {
                throw new Error(
                    "O valor do pagamento deve ser igual ao total do pedido."
                );
            }

            // Registra o pagamento
            await connection.query(
                `INSERT INTO payments
                 (order_id, payment_method, amount)
                 VALUES ($1, $2, $3)`,
                [
                    payment.order_id,
                    payment.payment_method,
                    payment.amount
                ]
            );

            // Atualiza o status do pedido
            await connection.query(
                "UPDATE orders SET status = 'paid' WHERE id = $1",
                [payment.order_id]
            );

            await connection.query("COMMIT");

            console.log("Pagamento registrado com sucesso!");

        } catch (error) {
            await connection.query("ROLLBACK");
            throw error;
        } finally {
            connection.release();
        }
    }

    // Consultar os pagamentos registrados
    async list(): Promise<Payment[]> {
        const result = await pool.query(
            `SELECT
                p.id,
                p.order_id,
                p.payment_method,
                p.amount,
                p.payment_date
             FROM payments p
             ORDER BY p.payment_date DESC`
        );

        return result.rows as Payment[];
    }
}
