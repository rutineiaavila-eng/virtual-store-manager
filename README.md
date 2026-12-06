# Gerenciador de Loja Virtual

## Sobre o projeto

Este projeto foi desenvolvido como atividade avaliativa do curso de Desenvolvimento Back-End Node.

O objetivo é desenvolver um sistema de gerenciamento de uma loja virtual, utilizando Node.js, TypeScript e PostgreSQL.

O sistema funciona através de um menu no terminal, permitindo realizar operações de cadastro, consulta, atualização e exclusão de dados.

## Tecnologias utilizadas

- Node.js
- TypeScript
- PostgreSQL
- npm
- Git e GitHub
- Visual Studio Code

## Funcionalidades

### Clientes

- Cadastrar clientes.
- Listar clientes.
- Atualizar clientes.
- Excluir clientes.

### Produtos

- Cadastrar produtos.
- Listar produtos.
- Atualizar produtos.
- Excluir produtos.

### Estoque

- Consultar estoque.
- Registrar entrada de produtos.
- Registrar saída de produtos.
- Verificar a quantidade disponível.

### Pedidos

- Cadastrar pedidos.
- Listar pedidos.
- Cancelar pedidos.
- Calcular o valor total do pedido.
- Atualizar o estoque.

### Pagamentos

- Registrar pagamentos.
- Listar pagamentos.
- Atualizar a situação do pedido.
- Formas de pagamento: cartão, boleto e Pix.

## Estrutura do projeto

Pasta src:

- main.ts: menu principal.
- database.ts: conexão com o banco de dados.
- clients.ts: gerenciamento de clientes.
- products.ts: gerenciamento de produtos.
- inventory.ts: controle de estoque.
- orders.ts: gerenciamento de pedidos.
- payment.ts: gerenciamento de pagamentos.
- types.ts: definição dos tipos de dados.
- executarSchema.ts: criação das tabelas.

Pasta database:

- schema.sql: estrutura das tabelas do banco de dados.

Arquivos de configuração:

- package.json
- package-lock.json
- tsconfig.json
- .gitignore
- .env.example

## Banco de dados

O banco de dados foi desenvolvido no PostgreSQL e possui as seguintes tabelas:

- clients
- products
- stock
- orders
- order_items
- payments

## Instalação

Para executar o projeto, é necessário ter o Node.js e o PostgreSQL instalados.

Na pasta do projeto, instalar as dependências com o comando:

    npm install

Criar o banco de dados no PostgreSQL:

    CREATE DATABASE loja_virtual;

Criar uma cópia do arquivo .env.example com o nome .env e preencher os dados de conexão:

    DB_HOST=localhost
    DB_PORT=5432
    DB_USER=postgres
    DB_PASSWORD=sua_senha
    DB_NAME=loja_virtual

Para criar as tabelas, executar:

    npx tsx src/executarSchema.ts

## Execução do projeto

Para iniciar o sistema:

    npm run dev

Para compilar:

    npm run build

Para executar o sistema compilado:

    npm start

## Testes realizados

Durante o desenvolvimento, foram realizados testes de cadastro, consulta, atualização e exclusão de clientes e produtos.

Também foram testadas as movimentações de estoque, o cadastro e cancelamento de pedidos e o registro de pagamentos.

O sistema foi testado com quantidades superiores ao estoque disponível, para verificar se a operação seria bloqueada corretamente.

## Considerações finais

O desenvolvimento deste projeto permitiu colocar em prática os conhecimentos adquiridos durante o curso, principalmente em relação à programação com TypeScript, conexão com banco de dados e organização dos códigos.

## Autora

Rutineia Cordeiro de Ávila

Curso: Desenvolvimento Back-End Node

GitHub: https://github.com/rutineiaavila-eng