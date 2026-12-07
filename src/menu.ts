import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { conexao, testarConexao } from "./database.js";
import { Clientes } from "./clients.js";
import { Produtos } from "./products.js";
import { Inventario } from "./inventory.js";
import { Pedidos, ItemPedido } from "./orders.js";
import { Pagamentos } from "./payment.js";

// Configura a leitura de dados pelo terminal
const terminal = createInterface({
    input,
    output,
    terminal: false
});

// Instancia as classes do sistema
const clientes = new Clientes();
const produtos = new Produtos();
const inventario = new Inventario();
const pedidos = new Pedidos();
const pagamentos = new Pagamentos();

// Recebe uma informação digitada pelo usuário
async function perguntar(mensagem: string): Promise<string> {
    return (await terminal.question(mensagem)).trim();
}

// Converte e valida valores numéricos
async function lerNumero(mensagem: string, inteiro = true): Promise<number> {
    const resposta = await perguntar(mensagem);
    const valor = Number(resposta.replace(",", "."));

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new Error("Digite um número válido e maior que zero.");
    }

    if (inteiro && !Number.isInteger(valor)) {
        throw new Error("Digite um número inteiro.");
    }

    return valor;
}

// Exibe os dados de clientes
async function listarClientes(): Promise<void> {
    const resultado = await clientes.listar();
    console.table(resultado);
}

// Exibe os dados de produtos
async function listarProdutos(): Promise<void> {
    const resultado = await produtos.listar();
    console.table(resultado);
}

// Exibe as opções do sistema
function exibirMenu(): void {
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
async function executarSistema(): Promise<void> {
    let continuar = true;

    while (continuar) {
        exibirMenu();

        const opcao = await perguntar("Escolha uma opção: ");

        try {
            switch (opcao) {

                case "1": {
                    const name = await perguntar("Nome do cliente: ");
                    const email = await perguntar("E-mail: ");
                    const phone = await perguntar("Telefone: ");
                    const address = await perguntar("Endereço: ");

                    if (!name || !email) {
                        throw new Error("Nome e e-mail são obrigatórios.");
                    }

                    await clientes.cadastrar({
                        name,
                        email,
                        phone: phone || undefined,
                        address: address || undefined
                    });
                    break;
                }

                case "2":
                    await listarClientes();
                    break;

                case "3": {
                    const id = await lerNumero("ID do cliente: ");
                    const name = await perguntar("Novo nome: ");
                    const email = await perguntar("Novo e-mail: ");
                    const phone = await perguntar("Novo telefone: ");
                    const address = await perguntar("Novo endereço: ");

                    if (!name || !email) {
                        throw new Error("Nome e e-mail são obrigatórios.");
                    }

                    await clientes.atualizar(id, {
                        name,
                        email,
                        phone: phone || undefined,
                        address: address || undefined
                    });
                    break;
                }

                case "4": {
                    const id = await lerNumero(
                        "ID do cliente que deseja excluir: "
                    );

                    await clientes.excluir(id);
                    break;
                }

                case "5": {
                    const name = await perguntar("Nome do produto: ");
                    const description = await perguntar("Descrição: ");
                    const price = await lerNumero("Preço: ", false);

                    if (!name) {
                        throw new Error("O nome do produto é obrigatório.");
                    }

                    await produtos.cadastrar({
                        name,
                        description: description || undefined,
                        price
                    });
                    break;
                }

                case "6":
                    await listarProdutos();
                    break;

                case "7": {
                    const id = await lerNumero("ID do produto: ");
                    const name = await perguntar("Novo nome: ");
                    const description = await perguntar("Nova descrição: ");
                    const price = await lerNumero("Novo preço: ", false);

                    if (!name) {
                        throw new Error("O nome do produto é obrigatório.");
                    }

                    await produtos.atualizar(id, {
                        name,
                        description: description || undefined,
                        price
                    });
                    break;
                }

                case "8": {
                    const id = await lerNumero(
                        "ID do produto que deseja excluir: "
                    );

                    await produtos.excluir(id);
                    break;
                }

                case "9": {
                    const resultado = await inventario.listar();
                    console.table(resultado);
                    break;
                }

                case "10": {
                    const id = await lerNumero("ID do produto: ");
                    const quantidade = await lerNumero(
                        "Quantidade de entrada: "
                    );

                    await inventario.entrada(id, quantidade);
                    break;
                }

                case "11": {
                    const id = await lerNumero("ID do produto: ");
                    const quantidade = await lerNumero(
                        "Quantidade de saída: "
                    );

                    await inventario.saida(id, quantidade);
                    break;
                }

                case "12": {
                    const client_id = await lerNumero("ID do cliente: ");
                    const items: ItemPedido[] = [];

                    console.log("Informe os produtos do pedido.");
                    console.log("Deixe o ID em branco para finalizar.");

                    while (true) {
                        const resposta = await perguntar("ID do produto: ");

                        if (!resposta) {
                            break;
                        }

                        const product_id = Number(resposta);

                        if (!Number.isInteger(product_id) || product_id <= 0) {
                            throw new Error("ID de produto inválido.");
                        }

                        const quantity = await lerNumero("Quantidade: ");
                        items.push({ product_id, quantity });
                    }

                    if (items.length === 0) {
                        throw new Error(
                            "Adicione pelo menos um produto ao pedido."
                        );
                    }

                    await pedidos.cadastrar({ client_id, items });
                    break;
                }

                case "13": {
                    await pedidos.exibirPedidos();
                    break;
                }

                case "14": {
                    const id = await lerNumero(
                        "ID do pedido que deseja cancelar: "
                    );

                    await pedidos.cancelar(id);
                    break;
                }

                case "15": {
                    const order_id = await lerNumero("ID do pedido: ");

                    console.log("Métodos: card, boleto ou pix");
                    const metodo = await perguntar("Método de pagamento: ");

                    if (!["card", "boleto", "pix"].includes(metodo)) {
                        throw new Error("Método de pagamento inválido.");
                    }

                    const payment_method = metodo as "card" | "boleto" | "pix";
                    const amount = await lerNumero(
                        "Valor do pagamento: ",
                        false
                    );

                    await pagamentos.registrar({
                        order_id,
                        payment_method,
                        amount
                    });
                    break;
                }

                case "16": {
                    const resultado = await pagamentos.listar();
                    console.table(resultado);
                    break;
                }

                case "17": {
                    const id = await lerNumero("ID do cliente: ");
                    const resultado = await clientes.consultarPorId(id);

                    console.table([resultado]);
                    break;
                }

                case "18": {
                    const id = await lerNumero("ID do produto: ");
                    const resultado = await produtos.consultarPorId(id);

                    console.table([resultado]);
                    break;
                }

                case "19": {
                    const id = await lerNumero("ID do produto: ");
                    const resultado = await inventario.consultarPorProduto(id);

                    console.table([resultado]);
                    break;
                }

                case "0":
                    continuar = false;
                    console.log("Encerrando o sistema...");
                    break;

                default:
                    console.log("Opção inválida. Tente novamente.");
            }

        } catch (erro) {
            console.error(
                "Não foi possível executar a operação:",
                erro instanceof Error ? erro.message : erro
            );
        }
    }
}

// Inicializa o sistema e encerra a conexão ao sair
async function iniciarSistema(): Promise<void> {
    try {
        console.log("Iniciando o Virtual Store Manager...");
        await testarConexao();
        await executarSistema();

    } catch (erro) {
        console.error("Erro ao iniciar o sistema:", erro);

    } finally {
        terminal.close();
        await conexao.end();
        console.log("Sistema encerrado.");
    }
}

iniciarSistema();