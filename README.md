# 🪐 Rota de Fuga

API REST para controle financeiro pessoal, feita com **Node.js**, **Express** e **SQLite**.

## Sobre o projeto

Sou motorista de aplicativo e o que entra e sai muda todo dia: corridas, combustível, manutenção, taxas. Criei o Rota de Fuga para organizar essa rotina e saber, a qualquer momento, quanto ganhei, quanto gastei e quanto separei para investir.

O foco do projeto é o **backend**: modelagem dos dados, rotas da API, persistência em banco e cálculo do resumo financeiro direto em SQL.

## Tecnologias

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/): servidor e rotas
- [SQLite](https://www.sqlite.org/) (pacote `sqlite3`): banco de dados em arquivo
- [CORS](https://github.com/expressjs/cors): liberação de acesso à API

## Funcionalidades

- Cadastrar transações (ganho, gasto ou investimento)
- Listar todas as transações, da mais recente para a mais antiga
- Editar e excluir transações
- Resumo financeiro calculado no banco: total de ganhos, gastos, investimentos e saldo atual
- Validação dos campos obrigatórios no cadastro
- Banco e tabela criados automaticamente na primeira execução
- Encerramento seguro: o banco é fechado corretamente ao parar o servidor

## Como rodar

Pré-requisito: ter o [Node.js](https://nodejs.org/) instalado.

```bash
# clonar o repositório
git clone https://github.com/Theoribiro/rota-de-fuga.git
cd rota-de-fuga

# instalar as dependências
npm install

# iniciar o servidor
node server.js
```

O servidor sobe em `http://localhost:3000`. O arquivo `rota_de_fuga.db` é criado sozinho na primeira vez.

## Modelo de dados

Tabela `transacoes`:

| Campo       | Tipo                  | Descrição                                   |
| ----------- | --------------------- | ------------------------------------------- |
| `id`        | INTEGER (PK, auto)    | Identificador da transação                  |
| `data`      | TEXT                  | Data da transação (`AAAA-MM-DD`)            |
| `tipo`      | TEXT                  | `ganho`, `gasto` ou `investimento`          |
| `valor`     | REAL                  | Valor em reais                              |
| `descricao` | TEXT                  | Descrição (ex.: combustível, corridas do dia) |

## Rotas da API

| Método   | Rota              | Descrição                         |
| -------- | ----------------- | --------------------------------- |
| `GET`    | `/transacoes`     | Lista todas as transações         |
| `POST`   | `/transacoes`     | Cadastra uma nova transação       |
| `PUT`    | `/transacoes/:id` | Atualiza uma transação            |
| `DELETE` | `/transacoes/:id` | Remove uma transação              |
| `GET`    | `/resumo`         | Retorna os totais e o saldo atual |

### Exemplos

**Cadastrar uma transação**

```http
POST /transacoes
Content-Type: application/json
```

```json
{
  "data": "2026-12-02",
  "tipo": "ganho",
  "valor": 200.00,
  "descricao": "Corridas do dia"
}
```

Resposta `201`:

```json
{
  "mensagem": "Transação cadastrada!",
  "id": 1,
  "data": "2026-12-02",
  "tipo": "ganho",
  "valor": 200,
  "descricao": "Corridas do dia"
}
```

Se algum campo estiver faltando, a API responde `400` com `{ "erro": "Todos os campos são obrigatórios!" }`.

**Consultar o resumo**

```http
GET /resumo
```

```json
{
  "totalGanhos": 200,
  "totalGastos": 0,
  "totalInvestido": 0,
  "saldoAtual": 200
}
```

O saldo é calculado como `ganhos - gastos - investimentos`.

## Estrutura do projeto

```
rota-de-fuga/
├── server.js        # servidor, banco de dados e rotas da API
├── package.json
└── public/          # interface web simples servida pelo Express
```

## Observações

- O banco (`rota_de_fuga.db`) fica fora do repositório via `.gitignore`, porque guarda dados financeiros pessoais.
- O servidor também entrega, na rota `/`, uma interface web simples que consome essa API.

## Autor

**Theo Renan**
