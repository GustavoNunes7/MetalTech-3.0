# 🏭 MetalTech — Sistema de Gestão de Vendas e Produção

## 📌 Sobre o projeto

O **MetalTech** é um sistema web desenvolvido para uma indústria fictícia de fabricação e comercialização de peças e materiais metálicos.

O projeto foi desenvolvido com o objetivo de solucionar problemas relacionados ao processo manual de vendas e produção, como:

* Falhas de comunicação;
* Retrabalho;
* Atrasos na produção;
* Falta de organização;
* Dificuldade para acompanhar pedidos;
* Falta de rastreabilidade das ordens de produção.

O principal diferencial do sistema é permitir que **o próprio cliente crie sua conta, consulte os produtos disponíveis, realize uma compra e acompanhe o pedido até a finalização da produção**.

Dessa forma, o sistema conecta o cliente, o setor administrativo e o setor de produção em uma única plataforma.

---

# 🚀 Funcionalidades

## 👤 Cliente

O cliente pode:

* Criar sua própria conta;
* Fazer login;
* Editar seus dados;
* Visualizar o catálogo de produtos;
* Pesquisar produtos;
* Adicionar produtos ao carrinho;
* Alterar quantidades;
* Finalizar compras;
* Escolher a forma de pagamento;
* Escolher entre entrega ou retirada;
* Visualizar seus pedidos;
* Consultar o histórico de compras;
* Acompanhar o status do pedido;
* Visualizar o andamento da produção.

### Fluxo do cliente

```text
Criar conta
    ↓
Login
    ↓
Catálogo
    ↓
Carrinho
    ↓
Finalização da compra
    ↓
Pedido realizado
    ↓
Pedido aprovado
    ↓
Em produção
    ↓
Produção finalizada
    ↓
Pronto para entrega/retirada
    ↓
Pedido concluído
```

---

# 👨‍💼 Área Administrativa

O setor administrativo possui um painel para controlar o funcionamento da empresa.

É possível:

* Visualizar o dashboard;
* Consultar pedidos;
* Visualizar clientes;
* Cadastrar produtos;
* Editar produtos;
* Controlar estoque;
* Alterar preços;
* Acompanhar o andamento dos pedidos;
* Aprovar pedidos;
* Enviar pedidos para produção;
* Alterar o status dos pedidos;
* Acompanhar informações gerais do sistema.

O dashboard apresenta informações como:

* Quantidade de clientes;
* Quantidade de produtos;
* Quantidade de pedidos;
* Faturamento;
* Distribuição dos pedidos por status.

---

# 🏭 Área de Produção — FactoryTrack

O módulo **FactoryTrack** é utilizado pelo setor responsável pela produção.

Quando um pedido é aprovado e enviado para produção, uma ordem de produção é criada.

A equipe pode:

* Visualizar ordens de produção;
* Ver o cliente relacionado;
* Ver o número do pedido;
* Consultar o prazo;
* Iniciar uma produção;
* Finalizar uma produção.

### Fluxo da produção

```text
Aguardando Produção
        ↓
   Em Produção
        ↓
Produção Finalizada
```

As alterações realizadas na produção também ficam registradas no histórico do pedido.

---

# 🔄 Integração entre os setores

Uma das principais características do MetalTech é a integração entre as áreas.

O processo ocorre automaticamente:

```text
CLIENTE
   │
   │ Realiza compra
   ▼
PEDIDO
   │
   │ Administração aprova
   ▼
ORDEM DE PRODUÇÃO
   │
   │ Produção inicia
   ▼
EM PRODUÇÃO
   │
   │ Produção finaliza
   ▼
PRODUÇÃO FINALIZADA
   │
   ▼
CLIENTE ACOMPANHA
```

Isso reduz a necessidade de registrar as mesmas informações várias vezes e melhora a rastreabilidade do processo.

---

# 🛠️ Tecnologias utilizadas

### Back-end

* Node.js
* Express
* SQLite
* SQL.js
* JWT
* bcrypt

### Front-end

* HTML5
* CSS3
* JavaScript

### Arquitetura

* API REST
* Separação de rotas
* Middleware de autenticação
* Controle de permissões
* Banco de dados relacional

---

# 📂 Estrutura principal

```text
MetalTech/
│
├── public/
│   ├── index.html
│   ├── app.js
│   └── style.css
│
├── src/
│   ├── database/
│   │   └── sqlite.js
│   │
│   ├── middlewares/
│   │   └── auth.js
│   │
│   ├── models/
│   │
│   └── routes/
│       └── index.js
│
├── seed.js
├── index.js
├── package.json
├── .env
└── metalDados.db
```

---

# 💻 Como instalar e executar

## 1. Requisitos

Antes de executar o projeto, certifique-se de possuir:

* **Node.js 18 ou superior**
* **npm**

Para verificar se estão instalados:

```bash
node -v
npm -v
```

---

## 2. Abrir a pasta do projeto

Abra o terminal dentro da pasta principal do projeto:

```text
MetalTech-main
```

No Visual Studio Code, você pode utilizar:

**Terminal → New Terminal**

---

## 3. Instalar as dependências

Execute:

```bash
npm install
```

Aguarde a instalação terminar.

---

## 4. Preparar o banco de dados

Execute:

```bash
npm run seed
```

Esse comando cria/preenche o banco de dados com dados de demonstração, incluindo produtos e usuários para testes.

---

## 5. Iniciar o sistema

Execute:

```bash
npm start
```

Quando o servidor iniciar, será exibida uma mensagem semelhante a:

```text
MetalTech online: http://localhost:3001
```

---

# 🌐 Como acessar o sistema

Depois de executar:

```bash
npm start
```

abra o navegador e acesse:

```text
http://localhost:3001
```

A página inicial do MetalTech será aberta.

---

# 🔑 Contas para teste

O sistema possui contas de demonstração criadas pelo comando `npm run seed`.

## 👤 Cliente

```text
E-mail: cliente@metaltech.com
Senha: 123456
```

Essa conta permite testar:

* Login;
* Catálogo;
* Carrinho;
* Compra;
* Meus pedidos;
* Acompanhamento do pedido.

---

## 👨‍💼 Administrador

```text
E-mail: admin@metaltech.com
Senha: 123456
```

Essa conta permite acessar:

* Dashboard;
* Pedidos;
* Produtos;
* Produção;
* Gerenciamento administrativo.

---

## 🏭 Produção

```text
E-mail: producao@metaltech.com
Senha: 123456
```

Essa conta permite acessar o módulo **FactoryTrack** e testar:

* Ordens de produção;
* Início da produção;
* Finalização da produção;
* Atualização dos pedidos.

---

# 🧪 Como testar o sistema completo

Para testar o principal diferencial do projeto, recomenda-se seguir este fluxo:

### 1. Entrar como cliente

Utilize:

```text
cliente@metaltech.com
123456
```

Acesse o catálogo e escolha um produto.

### 2. Adicionar ao carrinho

Escolha a quantidade desejada e adicione o produto ao carrinho.

### 3. Finalizar a compra

Escolha:

* Forma de pagamento;
* Forma de recebimento.

Depois confirme o pedido.

### 4. Acessar o administrativo

Saia da conta e entre com:

```text
admin@metaltech.com
123456
```

Acesse **Pedidos**.

O pedido realizado pelo cliente estará disponível para administração.

### 5. Aprovar o pedido

Altere o status do pedido para:

```text
Aprovado
```

Depois:

```text
Aguardando Produção
```

Uma ordem de produção será criada.

### 6. Acessar a produção

Entre com:

```text
producao@metaltech.com
123456
```

Acesse o **FactoryTrack**.

A ordem de produção estará disponível.

### 7. Iniciar a produção

Clique em:

```text
Iniciar produção
```

O pedido passará para:

```text
Em Produção
```

### 8. Finalizar a produção

Quando a fabricação terminar, clique em:

```text
Finalizar produção
```

O pedido será atualizado para:

```text
Produção Finalizada
```

### 9. Voltar para o cliente

Entre novamente como cliente.

Em **Meus Pedidos**, será possível visualizar o pedido e seu histórico de alterações.

---

# 🔐 Autenticação e segurança

O sistema utiliza autenticação baseada em **JWT (JSON Web Token)**.

As senhas dos usuários não são armazenadas diretamente no banco de dados. Elas são protegidas utilizando **bcrypt**.

Também existe controle de permissões para separar os diferentes tipos de usuários:

```text
Cliente
Administrador
Produção
```

Cada perfil possui acesso somente às funcionalidades necessárias para sua função.

---

# 🎯 Objetivo do projeto

O objetivo do MetalTech é demonstrar como uma empresa industrial pode integrar seu processo de **vendas, atendimento e produção** através de uma plataforma digital.

O sistema busca reduzir:

* Retrabalho;
* Erros de comunicação;
* Processos manuais;
* Falta de acompanhamento;
* Atrasos;
* Dificuldade na localização das informações.

Ao mesmo tempo, oferece ao cliente uma experiência mais moderna, permitindo que ele tenha autonomia para realizar e acompanhar suas compras.

---

# ⭐ Diferencial do MetalTech

O principal diferencial do projeto é a integração entre **cliente, venda e produção**.

Em vez de o funcionário precisar registrar manualmente uma solicitação recebida do cliente, o próprio cliente realiza a compra através da plataforma.

O pedido então percorre todo o processo:

```text
Cliente compra
      ↓
Pedido registrado
      ↓
Administrador aprova
      ↓
Ordem de produção criada
      ↓
Produção inicia
      ↓
Produção finaliza
      ↓
Cliente acompanha
```

Dessa forma, o MetalTech funciona como uma solução integrada de **e-commerce + gestão de pedidos + gestão da produção** para uma indústria metalúrgica.
