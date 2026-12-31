import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { pool, testConnection } from "./database.js";
import { ClientManager } from "./clients.js";
import { ProductManager } from "./products.js";
import { InventoryManager } from "./inventory.js";
import { OrderManager } from "./orders.js";
import { PaymentManager } from "./payment.js";
import { OrderItem, PaymentMethod } from "./types.js";

// Configura a leitura de dados pelo terminal
const terminal = createInterface({
    input,
    output,
    terminal: false
});

// Instancia as classes do sistema
const clientManager = new ClientManager();
const productManager = new ProductManager();
const inventoryManager = new InventoryManager();
const orderManager = new OrderManager();
const paymentManager = new PaymentManager();

// Recebe uma informação digitada pelo usuário
async function ask(message: string): Promise<string> {
    return (await terminal.question(message)).trim();
}

// Converte e valida valores numéricos
async function readNumber(message: string, mustBeInteger = true): Promise<number> {
    const answer = await ask(message);
    const value = Number(answer.replace(",", "."));

    if (!Number.isFinite(value) || value <= 0) {
        throw new Error("Digite um número válido e maior que zero.");
    }

    if (mustBeInteger && !Number.isInteger(value)) {
        throw new Error("Digite um número inteiro.");
    }

    return value;
}

// Exibe os dados de clientes
async function printClients(): Promise<void> {
    const result = await clientManager.list();
    console.table(result);
}

// Exibe os dados de produtos
async function printProducts(): Promise<void> {
    const result = await productManager.list();
    console.table(result);
}

// Exibe as opções do sistema
function printMenu(): void {
    console.log("\n======================================");
    console.log("        VIRTUAL STORE MANAGER");
    console.log("======================================");
    console.log("1  - Cadastrar cliente");
    console.log("2  - Listar clientes");
    console.log("3  - Atualizar cliente");
    console.log("4  - Excluir cliente");
    console.log("--------------------------------------");
    console.log("5  - Cadastrar produto");
    console.log("6  - Listar produtos");
    console.log("7  - Atualizar produto");
    console.log("8  - Excluir produto");
    console.log("--------------------------------------");
    console.log("9  - Consultar estoque");
    console.log("10 - Registrar entrada no estoque");
    console.log("11 - Registrar saída do estoque");
    console.log("--------------------------------------");
    console.log("12 - Cadastrar pedido");
    console.log("13 - Listar pedidos");
    console.log("14 - Cancelar pedido");
    console.log("--------------------------------------");
    console.log("15 - Registrar pagamento");
    console.log("16 - Listar pagamentos");
    console.log("--------------------------------------");
    console.log("17 - Consultar cliente por ID");
    console.log("18 - Consultar produto por ID");
    console.log("19 - Consultar estoque por produto");
    console.log("--------------------------------------");
    console.log("0  - Sair");
    console.log("======================================");
}

// Executa as opções do menu
async function runMenu(): Promise<void> {
    let keepRunning = true;

    while (keepRunning) {
        printMenu();

        const option = await ask("Escolha uma opção: ");

        try {
            switch (option) {

                case "1": {
                    const name = await ask("Nome do cliente: ");
                    const email = await ask("E-mail: ");
                    const phone = await ask("Telefone: ");
                    const address = await ask("Endereço: ");

                    if (!name || !email) {
                        throw new Error("Nome e e-mail são obrigatórios.");
                    }

                    await clientManager.create({
                        name,
                        email,
                        phone: phone || undefined,
                        address: address || undefined
                    });
                    break;
                }

                case "2":
                    await printClients();
                    break;

                case "3": {
                    const id = await readNumber("ID do cliente: ");
                    const name = await ask("Novo nome: ");
                    const email = await ask("Novo e-mail: ");
                    const phone = await ask("Novo telefone: ");
                    const address = await ask("Novo endereço: ");

                    if (!name || !email) {
                        throw new Error("Nome e e-mail são obrigatórios.");
                    }

                    await clientManager.update(id, {
                        name,
                        email,
                        phone: phone || undefined,
                        address: address || undefined
                    });
                    break;
                }

                case "4": {
                    const id = await readNumber(
                        "ID do cliente que deseja excluir: "
                    );

                    await clientManager.remove(id);
                    break;
                }

                case "5": {
                    const name = await ask("Nome do produto: ");
                    const description = await ask("Descrição: ");
                    const price = await readNumber("Preço: ", false);

                    if (!name) {
                        throw new Error("O nome do produto é obrigatório.");
                    }

                    await productManager.create({
                        name,
                        description: description || undefined,
                        price
                    });
                    break;
                }

                case "6":
                    await printProducts();
                    break;

                case "7": {
                    const id = await readNumber("ID do produto: ");
                    const name = await ask("Novo nome: ");
                    const description = await ask("Nova descrição: ");
                    const price = await readNumber("Novo preço: ", false);

                    if (!name) {
                        throw new Error("O nome do produto é obrigatório.");
                    }

                    await productManager.update(id, {
                        name,
                        description: description || undefined,
                        price
                    });
                    break;
                }

                case "8": {
                    const id = await readNumber(
                        "ID do produto que deseja excluir: "
                    );

                    await productManager.remove(id);
                    break;
                }

                case "9": {
                    const result = await inventoryManager.list();
                    console.table(result);
                    break;
                }

                case "10": {
                    const id = await readNumber("ID do produto: ");
                    const quantity = await readNumber(
                        "Quantidade de entrada: "
                    );

                    await inventoryManager.addStock(id, quantity);
                    break;
                }

                case "11": {
                    const id = await readNumber("ID do produto: ");
                    const quantity = await readNumber(
                        "Quantidade de saída: "
                    );

                    await inventoryManager.removeStock(id, quantity);
                    break;
                }

                case "12": {
                    const client_id = await readNumber("ID do cliente: ");
                    const items: OrderItem[] = [];

                    console.log("Informe os produtos do pedido.");
                    console.log("Deixe o ID em branco para finalizar.");

                    while (true) {
                        const answer = await ask("ID do produto: ");

                        if (!answer) {
                            break;
                        }

                        const product_id = Number(answer);

                        if (!Number.isInteger(product_id) || product_id <= 0) {
                            throw new Error("ID de produto inválido.");
                        }

                        const quantity = await readNumber("Quantidade: ");
                        items.push({ product_id, quantity });
                    }

                    if (items.length === 0) {
                        throw new Error(
                            "Adicione pelo menos um produto ao pedido."
                        );
                    }

                    await orderManager.create({ client_id, items });
                    break;
                }

                case "13": {
                    await orderManager.printOrders();
                    break;
                }

                case "14": {
                    const id = await readNumber(
                        "ID do pedido que deseja cancelar: "
                    );

                    await orderManager.cancel(id);
                    break;
                }

                case "15": {
                    const order_id = await readNumber("ID do pedido: ");

                    console.log("Métodos: card, boleto ou pix");
                    const method = await ask("Método de pagamento: ");

                    if (!["card", "boleto", "pix"].includes(method)) {
                        throw new Error("Método de pagamento inválido.");
                    }

                    const payment_method = method as PaymentMethod;
                    const amount = await readNumber(
                        "Valor do pagamento: ",
                        false
                    );

                    await paymentManager.register({
                        order_id,
                        payment_method,
                        amount
                    });
                    break;
                }

                case "16": {
                    const result = await paymentManager.list();
                    console.table(result);
                    break;
                }

                case "17": {
                    const id = await readNumber("ID do cliente: ");
                    const result = await clientManager.findById(id);

                    console.table([result]);
                    break;
                }

                case "18": {
                    const id = await readNumber("ID do produto: ");
                    const result = await productManager.findById(id);

                    console.table([result]);
                    break;
                }

                case "19": {
                    const id = await readNumber("ID do produto: ");
                    const result = await inventoryManager.findByProduct(id);

                    console.table([result]);
                    break;
                }

                case "0":
                    keepRunning = false;
                    console.log("Encerrando o sistema...");
                    break;

                default:
                    console.log("Opção inválida. Tente novamente.");
            }

        } catch (error) {
            console.error(
                "Não foi possível executar a operação:",
                error instanceof Error ? error.message : error
            );
        }
    }
}

// Inicializa o sistema e encerra a conexão ao sair
async function startApp(): Promise<void> {
    try {
        console.log("Iniciando o Virtual Store Manager...");
        await testConnection();
        await runMenu();

    } catch (error) {
        console.error("Erro ao iniciar o sistema:", error);

    } finally {
        terminal.close();
        await pool.end();
        console.log("Sistema encerrado.");
    }
}

startApp();
