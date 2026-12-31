import { pool, testConnection } from "./database.js";
import { ClientManager } from "./clients.js";
import { ProductManager } from "./products.js";
import { InventoryManager } from "./inventory.js";
import { OrderManager } from "./orders.js";
import { PaymentManager } from "./payment.js";
import { ReportManager } from "./reports.js";

// Instâncias das classes
const clientManager = new ClientManager();
const productManager = new ProductManager();
const inventoryManager = new InventoryManager();
const orderManager = new OrderManager();
const paymentManager = new PaymentManager();
const reportManager = new ReportManager(5);

// Executa uma operação inválida e mostra que o sistema a recusou
async function showRejected(
    description: string,
    operation: () => Promise<unknown>
): Promise<void> {
    try {
        await operation();
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.log(`${description} -> recusado: ${message}`);
        return;
    }

    throw new Error(`A operação deveria ter sido recusada: ${description}`);
}

// Demonstração das funcionalidades do sistema
async function startApp(): Promise<void> {
    try {
        console.log("\nVIRTUAL STORE MANAGER");
        console.log("Gerenciador de Loja Virtual");
        console.log("Demonstração das funcionalidades\n");

        await testConnection();

        // Identificação única para cada demonstração
        const demoId = Date.now();

        // 1. Cadastro de clientes
        console.log("\n1. Cadastro de clientes");

        const clientId = await clientManager.create({
            name: "Maria Silva",
            email: `maria${demoId}@exemplo.com`,
            phone: "47999999999",
            address: "Brusque - SC"
        });

        const temporaryClientId = await clientManager.create({
            name: "Cliente temporário",
            email: `temporario${demoId}@exemplo.com`
        });

        // 2. Atualização de cliente
        console.log("\n2. Atualização de cliente");

        await clientManager.update(clientId, {
            name: "Maria Silva Santos",
            email: `maria${demoId}@exemplo.com`,
            phone: "47988888888",
            address: "Brusque - SC"
        });

        // 3. Exclusão de cliente
        console.log("\n3. Exclusão de cliente");

        await clientManager.remove(temporaryClientId);

        // 4. Listagem de clientes
        console.log("\n4. Listagem de clientes");

        console.table(await clientManager.list());

        // 5. Consulta individual de cliente
        console.log("\n5. Consulta de cliente por ID");

        const foundClient = await clientManager.findById(clientId);

        console.table([foundClient]);

        // 6. Cadastro de produtos
        console.log("\n6. Cadastro de produtos");

        const keyboardId = await productManager.create({
            name: "Teclado USB",
            description: "Teclado para computador",
            price: 89.90
        });

        const mouseId = await productManager.create({
            name: "Mouse USB",
            description: "Mouse óptico",
            price: 49.90
        });

        const webcamId = await productManager.create({
            name: "Webcam USB",
            description: "Webcam sem estoque",
            price: 150.00
        });

        const temporaryProductId = await productManager.create({
            name: "Produto temporário",
            description: "Produto para teste de exclusão",
            price: 10.00
        });

        // 7. Atualização de produto
        console.log("\n7. Atualização de produto");

        await productManager.update(keyboardId, {
            name: "Teclado USB",
            description: "Teclado USB atualizado",
            price: 90.00
        });

        // 8. Exclusão de produto
        console.log("\n8. Exclusão de produto");

        await productManager.remove(temporaryProductId);

        // 9. Listagem de produtos
        console.log("\n9. Listagem de produtos");

        console.table(await productManager.list());

        // 10. Consulta individual de produto
        console.log("\n10. Consulta de produto por ID");

        const foundProduct = await productManager.findById(keyboardId);

        console.table([foundProduct]);

        // 11. Entrada de estoque
        console.log("\n11. Entrada de estoque");

        await inventoryManager.addStock(keyboardId, 20);
        await inventoryManager.addStock(mouseId, 10);

        // 12. Saída de estoque
        console.log("\n12. Saída de estoque");

        await inventoryManager.removeStock(keyboardId, 2);

        // 13. Consulta geral de estoque
        console.log("\n13. Consulta geral de estoque");

        console.table(await inventoryManager.list());

        // 14. Consulta individual de estoque
        console.log("\n14. Consulta de estoque por produto");

        const keyboardStock = await inventoryManager.findByProduct(keyboardId);

        console.table([keyboardStock]);

        // 15. Consulta de produto sem estoque
        console.log("\n15. Consulta de produto com estoque zerado");

        const webcamStock = await inventoryManager.findByProduct(webcamId);

        console.table([webcamStock]);

        // 16. Cadastro de pedidos
        console.log("\n16. Cadastro de pedidos");

        const orderToPay = await orderManager.create({
            client_id: clientId,
            items: [
                {
                    product_id: keyboardId,
                    quantity: 2
                },
                {
                    product_id: mouseId,
                    quantity: 1
                }
            ]
        });

        const pendingOrder = await orderManager.create({
            client_id: clientId,
            items: [
                {
                    product_id: keyboardId,
                    quantity: 3
                }
            ]
        });

        const orderToCancel = await orderManager.create({
            client_id: clientId,
            items: [
                {
                    product_id: keyboardId,
                    quantity: 1
                }
            ]
        });

        console.log("\nEstoque após os pedidos:");
        console.table(await inventoryManager.list());

        // 17. Teste de estoque insuficiente
        console.log("\n17. Pedido com estoque insuficiente");

        // O teclado tem estoque, a webcam não: o pedido inteiro é recusado
        await showRejected("Pedido de teclado e webcam", () =>
            orderManager.create({
                client_id: clientId,
                items: [
                    { product_id: keyboardId, quantity: 1 },
                    { product_id: webcamId, quantity: 1 }
                ]
            })
        );

        console.log("\nEstoque após a tentativa de pedido:");
        console.table(await inventoryManager.list());

        // 18. Cancelamento de pedido
        console.log("\n18. Cancelamento de pedido");

        await orderManager.cancel(orderToCancel);

        console.log("\nEstoque após o cancelamento:");
        console.table(await inventoryManager.list());

        // 19. Registro de pagamento
        console.log("\n19. Registro de pagamento");

        await paymentManager.register({
            order_id: orderToPay,
            payment_method: "pix",
            amount: 229.90
        });

        // 20. Tratamento de erros
        console.log("\n20. Operações inválidas");

        await showRejected("Consulta de cliente inexistente", () =>
            clientManager.findById(999999999)
        );

        await showRejected("Consulta de produto inexistente", () =>
            productManager.findById(999999999)
        );

        await showRejected("Cancelamento de pedido inexistente", () =>
            orderManager.cancel(999999999)
        );

        await showRejected("Cancelamento repetido", () =>
            orderManager.cancel(orderToCancel)
        );

        await showRejected("Pagamento com valor diferente", () =>
            paymentManager.register({
                order_id: pendingOrder,
                payment_method: "boleto",
                amount: 1.00
            })
        );

        await showRejected("Pagamento duplicado", () =>
            paymentManager.register({
                order_id: orderToPay,
                payment_method: "pix",
                amount: 229.90
            })
        );

        await showRejected("Cliente com e-mail repetido", () =>
            clientManager.create({
                name: "Maria Silva",
                email: `maria${demoId}@exemplo.com`
            })
        );

        await showRejected("Produto sem nome", () =>
            productManager.create({ name: "", price: 10.00 })
        );

        // 21. Listagem de pedidos
        console.log("\n21. Listagem de pedidos");

        await orderManager.printOrders();

        // 22. Listagem de pagamentos
        console.log("\n22. Listagem de pagamentos");

        console.table(await paymentManager.list());

        // 23. Estoque final
        console.log("\n23. Estoque final");

        console.table(await inventoryManager.list());

        // 24. Relatórios gerenciais
        console.log("\n24. Relatórios gerenciais");

        await reportManager.productsInStock();
        await reportManager.productsOutOfStock();
        await reportManager.ordersByClient();
        await reportManager.salesByProduct();
        await reportManager.pendingOrders();
        await reportManager.bestSellingProducts();

        console.log("\nDemonstração concluída com sucesso.");

    } catch (error) {
        console.error("\nErro durante a demonstração:", error);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

startApp();
