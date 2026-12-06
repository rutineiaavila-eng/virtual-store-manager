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
const relatorios = new Relatorios();

// Demonstração das funcionalidades do sistema
async function iniciarSistema(): Promise<void> {
    try {
        console.log("\nGERENCIADOR DE LOJA VIRTUAL");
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

        // 5. Cadastro de produtos
        console.log("\n5. Cadastro de produtos");

        const tecladoId = await produtos.cadastrar({
            name: "Teclado USB",
            description: "Teclado para computador",
            price: 89.90
        });

        await produtos.cadastrar({
            name: "Mouse USB",
            description: "Mouse óptico",
            price: 49.90
        });

        const produtoTemporario = await produtos.cadastrar({
            name: "Produto temporário",
            description: "Produto para teste de exclusão",
            price: 10.00
        });

        // 6. Atualização de produto
        console.log("\n6. Atualização de produto");

        await produtos.atualizar(tecladoId, {
            name: "Teclado USB",
            description: "Teclado USB atualizado",
            price: 90.00
        });

        // 7. Exclusão de produto
        console.log("\n7. Exclusão de produto");

        await produtos.excluir(produtoTemporario);

        // 8. Listagem de produtos
        console.log("\n8. Listagem de produtos");

        console.table(await produtos.listar());

        // 9. Entrada de estoque
        console.log("\n9. Entrada de estoque");

        await inventario.entrada(tecladoId, 20);

        // 10. Saída de estoque
        console.log("\n10. Saída de estoque");

        await inventario.saida(tecladoId, 2);

        // 11. Consulta de estoque
        console.log("\n11. Consulta de estoque");

        console.table(await inventario.listar());

        // 12. Cadastro de pedidos
        console.log("\n12. Cadastro de pedidos");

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

        // 13. Cancelamento de pedido
        console.log("\n13. Cancelamento de pedido");

        await pedidos.cancelar(pedidoCancelamento);

        // 14. Registro de pagamento
        console.log("\n14. Registro de pagamento");

        await pagamentos.registrar({
            order_id: pedidoPagamento,
            payment_method: "pix",
            amount: 180.00
        });

        // 15. Listagem de pedidos
        console.log("\n15. Listagem de pedidos");

        console.table(await pedidos.listar());

        // 16. Listagem de pagamentos
        console.log("\n16. Listagem de pagamentos");

        console.table(await pagamentos.listar());

        // 17. Estoque final
        console.log("\n17. Estoque final");

        console.table(await inventario.listar());

        // 18. Relatórios
        console.log("\n18. Relatórios gerenciais");

        await relatorios.produtosComEstoque();
        await relatorios.produtosSemEstoque();
        await relatorios.pedidosPorCliente();
        await relatorios.vendasPorProduto();
        await relatorios.pedidosPendentes();

        console.log("\nDemonstração concluída com sucesso.");

    } catch (erro) {
        console.error("\nErro durante a demonstração:", erro);
        process.exitCode = 1;

    } finally {
        await conexao.end();
    }
}

iniciarSistema();