import { conexao, testarConexao } from "./database.js";
import { Clientes } from "./clients.js";
import { Produtos } from "./products.js";
import { Inventario } from "./inventory.js";
import { Pedidos } from "./orders.js";
import { Pagamentos } from "./payment.js";
import { Relatorios } from "./reports.js";

// Instâncias das classes
const clientes = new Clientes();
const produtos = new Produtos();
const inventario = new Inventario();
const pedidos = new Pedidos();
const pagamentos = new Pagamentos();
const relatorios = new Relatorios(5);

// Demonstração das funcionalidades do sistema
async function iniciarSistema(): Promise<void> {
    try {
        console.log("\nVIRTUAL STORE MANAGER");
        console.log("Gerenciador de Loja Virtual");
        console.log("Demonstração das funcionalidades\n");

        await testarConexao();

        // Identificação única para cada demonstração
        const identificador = Date.now();

        // 1. Cadastro de clientes
        console.log("\n1. Cadastro de clientes");

        const clienteId = await clientes.cadastrar({
            name: "Maria Silva",
            email: `maria${identificador}@exemplo.com`,
            phone: "47999999999",
            address: "Brusque - SC"
        });

        const clienteTemporario = await clientes.cadastrar({
            name: "Cliente temporário",
            email: `temporario${identificador}@exemplo.com`
        });

        // 2. Atualização de cliente
        console.log("\n2. Atualização de cliente");

        await clientes.atualizar(clienteId, {
            name: "Maria Silva Santos",
            email: `maria${identificador}@exemplo.com`,
            phone: "47988888888",
            address: "Brusque - SC"
        });

        // 3. Exclusão de cliente
        console.log("\n3. Exclusão de cliente");

        await clientes.excluir(clienteTemporario);

        // 4. Listagem de clientes
        console.log("\n4. Listagem de clientes");

        console.table(await clientes.listar());

        // 5. Consulta individual de cliente
        console.log("\n5. Consulta de cliente por ID");

        const clienteConsultado = await clientes.consultarPorId(clienteId);

        console.table([clienteConsultado]);

        // 6. Cadastro de produtos
        console.log("\n6. Cadastro de produtos");

        const tecladoId = await produtos.cadastrar({
            name: "Teclado USB",
            description: "Teclado para computador",
            price: 89.90
        });

        const mouseId = await produtos.cadastrar({
            name: "Mouse USB",
            description: "Mouse óptico",
            price: 49.90
        });

        const produtoTemporario = await produtos.cadastrar({
            name: "Produto temporário",
            description: "Produto para teste de exclusão",
            price: 10.00
        });

        // 7. Atualização de produto
        console.log("\n7. Atualização de produto");

        await produtos.atualizar(tecladoId, {
            name: "Teclado USB",
            description: "Teclado USB atualizado",
            price: 90.00
        });

        // 8. Exclusão de produto
        console.log("\n8. Exclusão de produto");

        await produtos.excluir(produtoTemporario);

        // 9. Listagem de produtos
        console.log("\n9. Listagem de produtos");

        console.table(await produtos.listar());

        // 10. Consulta individual de produto
        console.log("\n10. Consulta de produto por ID");

        const produtoConsultado = await produtos.consultarPorId(tecladoId);

        console.table([produtoConsultado]);

        // 11. Entrada de estoque
        console.log("\n11. Entrada de estoque");

        await inventario.entrada(tecladoId, 20);

        // 12. Saída de estoque
        console.log("\n12. Saída de estoque");

        await inventario.saida(tecladoId, 2);

        // 13. Consulta geral de estoque
        console.log("\n13. Consulta geral de estoque");

        console.table(await inventario.listar());

        // 14. Consulta individual de estoque
        console.log("\n14. Consulta de estoque por produto");

        const estoqueTeclado = await inventario.consultarPorProduto(tecladoId);

        console.table([estoqueTeclado]);

        // 15. Consulta de produto sem estoque
        console.log("\n15. Consulta de produto com estoque zerado");

        const estoqueMouse = await inventario.consultarPorProduto(mouseId);

        console.table([estoqueMouse]);

        // 16. Cadastro de pedidos
        console.log("\n16. Cadastro de pedidos");

        const pedidoPagamento = await pedidos.cadastrar({
            client_id: clienteId,
            items: [
                {
                    product_id: tecladoId,
                    quantity: 2
                }
            ]
        });

        await pedidos.cadastrar({
            client_id: clienteId,
            items: [
                {
                    product_id: tecladoId,
                    quantity: 3
                }
            ]
        });

        const pedidoCancelamento = await pedidos.cadastrar({
            client_id: clienteId,
            items: [
                {
                    product_id: tecladoId,
                    quantity: 1
                }
            ]
        });

        console.log("\nEstoque após os pedidos:");
        console.table(await inventario.listar());

        // 17. Teste de estoque insuficiente
        console.log("\n17. Pedido com estoque insuficiente");

        let pedidoRecusado = false;

        try {
            await pedidos.cadastrar({
                client_id: clienteId,
                items: [
                    {
                        product_id: tecladoId,
                        quantity: 100
                    }
                ]
            });

        } catch (erro) {
            if (
                erro instanceof Error &&
                erro.message.toLowerCase().includes("estoque insuficiente")
            ) {
                pedidoRecusado = true;
                console.log("Pedido recusado:", erro.message);
            } else {
                throw erro;
            }
        }

        if (!pedidoRecusado) {
            throw new Error("O teste de estoque insuficiente falhou.");
        }

        console.log("\nEstoque após a tentativa de pedido:");
        console.table(await inventario.listar());

        // 18. Cancelamento de pedido
        console.log("\n18. Cancelamento de pedido");

        await pedidos.cancelar(pedidoCancelamento);

        console.log("\nEstoque após o cancelamento:");
        console.table(await inventario.listar());

        // 19. Registro de pagamento
        console.log("\n19. Registro de pagamento");

        await pagamentos.registrar({
            order_id: pedidoPagamento,
            payment_method: "pix",
            amount: 180.00
        });

        // 20. Listagem de pedidos
        console.log("\n20. Listagem de pedidos");

        await pedidos.exibirPedidos();

        // 21. Listagem de pagamentos
        console.log("\n21. Listagem de pagamentos");

        console.table(await pagamentos.listar());

        // 22. Estoque final
        console.log("\n22. Estoque final");

        console.table(await inventario.listar());

        // 23. Relatórios gerenciais
        console.log("\n23. Relatórios gerenciais");

        await relatorios.produtosComEstoque();
        await relatorios.produtosSemEstoque();
        await relatorios.pedidosPorCliente();
        await relatorios.vendasPorProduto();
        await relatorios.pedidosPendentes();
        await relatorios.produtosMaisVendidos();

        console.log("\nDemonstração concluída com sucesso.");

    } catch (erro) {
        console.error("\nErro durante a demonstração:", erro);
        process.exitCode = 1;

    } finally {
        await conexao.end();
    }
}

iniciarSistema();