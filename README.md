# Gerenciador de Loja Virtual

## 1. Sobre o projeto

Este projeto foi desenvolvido como atividade avaliativa do curso de Desenvolvimento Back-End Node.

O objetivo é desenvolver um sistema de gerenciamento de uma loja virtual, utilizando Node.js, TypeScript e PostgreSQL, aplicando os conhecimentos adquiridos durante o módulo.

O sistema permite realizar o gerenciamento de clientes, produtos, estoque, pedidos e pagamentos, além de gerar relatórios para consulta das informações cadastradas.

## 2. Tecnologias utilizadas

- Node.js
- TypeScript
- PostgreSQL
- Biblioteca pg
- Dotenv
- TSX
- Git e GitHub

## 3. Funcionalidades

### Clientes

- Cadastrar clientes.
- Listar clientes.
- Atualizar dados.
- Excluir clientes.

### Produtos

- Cadastrar produtos.
- Listar produtos.
- Atualizar informações.
- Excluir produtos.

### Estoque

- Consultar estoque.
- Registrar entrada de produtos.
- Registrar saída de produtos.
- Verificar a quantidade disponível.
- Impedir movimentações com estoque insuficiente.

### Pedidos

- Cadastrar pedidos.
- Consultar pedidos.
- Calcular o valor total.
- Atualizar o estoque automaticamente.
- Cancelar pedidos.
- Devolver os produtos ao estoque após o cancelamento.
- Impedir o cancelamento de pedidos já pagos.

### Pagamentos

- Registrar pagamentos.
- Consultar pagamentos.
- Validar o valor do pagamento.
- Atualizar a situação do pedido.
- Impedir pagamentos duplicados.

### Relatórios

- Produtos com estoque disponível.
- Produtos sem estoque.
- Quantidade de pedidos e valor gasto por cliente.
- Quantidade vendida por produto.
- Pedidos pendentes de pagamento.

## 4. Estrutura do projeto

    LojaVirtual/
    |
    |-- database/
    |   |-- schema.sql
    |
    |-- src/
    |   |-- main.ts
    |   |-- menu.ts
    |   |-- database.ts
    |   |-- clients.ts
    |   |-- products.ts
    |   |-- inventory.ts
    |   |-- orders.ts
    |   |-- payment.ts
    |   |-- reports.ts
    |   |-- types.ts
    |   |-- executarSchema.ts
    |
    |-- .env.example
    |-- .gitignore
    |-- package.json
    |-- package-lock.json
    |-- tsconfig.json
    |-- README.md

## 5. Banco de dados

O banco de dados foi desenvolvido utilizando PostgreSQL.

As tabelas utilizadas são:

- clients: cadastro de clientes.
- products: cadastro de produtos.
- stock: controle de estoque.
- orders: registro dos pedidos.
- order_items: produtos vinculados aos pedidos.
- payments: registro dos pagamentos.

As tabelas possuem relacionamentos por meio de chaves primárias e estrangeiras.

Foram utilizadas transações nas operações de pedidos, cancelamentos e pagamentos para manter a consistência das informações.

## 6. Instalação e configuração

Para executar o projeto, é necessário ter o Node.js e o PostgreSQL instalados.

Após baixar o projeto, abrir o terminal na pasta principal e instalar as dependências:

    npm install

Criar um banco de dados no PostgreSQL:

    CREATE DATABASE loja_virtual;

Criar o arquivo .env utilizando o arquivo .env.example como referência.

No terminal do Windows:

    copy .env.example .env

Configurar as informações de conexão:

    DB_HOST=localhost
    DB_PORT=5432
    DB_USER=postgres
    DB_PASSWORD=sua_senha
    DB_NAME=loja_virtual

Substituir o campo DB_PASSWORD pela senha do PostgreSQL.

Executar o comando abaixo para criar as tabelas:

    npx tsx src/executarSchema.ts

O arquivo .env não deve ser publicado no GitHub, pois contém informações de acesso ao banco de dados.

## 7. Execução do sistema

### Demonstração automática

    npm run dev

O arquivo main.ts executa uma demonstração das principais funcionalidades, incluindo cadastros, atualizações, exclusões, movimentações de estoque, pedidos, pagamentos e relatórios.

Cada execução cria novos registros de demonstração, preservando os dados existentes.

### Menu interativo

    npm run menu

Permite utilizar o sistema pelo terminal, selecionando as opções disponíveis no menu.

### Compilação

    npm run build

### Execução da demonstração compilada

    npm start

### Execução do menu compilado

    npm run menu:prod

## 8. Versionamento

O versionamento do projeto foi realizado utilizando Git.

Branches utilizadas:

- main
- feat/clients
- feat/products
- feat/inventory
- feat/orders

As funcionalidades foram organizadas em módulos separados e registradas por meio de commits.

## 9. Testes realizados

Durante o desenvolvimento foram realizados testes de:

- Conexão com o banco de dados.
- Cadastro, consulta, atualização e exclusão de clientes.
- Cadastro, consulta, atualização e exclusão de produtos.
- Entrada e saída de estoque.
- Tentativa de movimentação com estoque insuficiente.
- Cadastro e cancelamento de pedidos.
- Devolução de produtos ao estoque.
- Tentativa de cancelamento de pedido pago.
- Registro de pagamentos.
- Geração dos cinco relatórios.
- Compilação do TypeScript.
- Execução da demonstração automática.
- Execução do menu interativo.

## 10. Considerações finais

O desenvolvimento deste projeto permitiu aplicar na prática os conhecimentos de programação, banco de dados, programação orientada a objetos, funções assíncronas, tratamento de erros e versionamento de código.

O sistema foi desenvolvido de forma modular, facilitando a organização do código e futuras melhorias.

## 11. Autora

Rutineia Cordeiro de Ávila

Curso de Desenvolvimento Back-End Node.

GitHub: https://github.com/rutineiaavila-eng