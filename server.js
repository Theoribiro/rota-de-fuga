// ROTA DE FUGA - SISTEMA FINANCEIRO

// Ferramentas
const express = require('express')
const cors = require('cors')
const sqlite3 = require('sqlite3').verbose()

// Server
const app = express()

// CORS
app.use(cors())

// JSON
app.use(express.json())

// Ler o frontend
app.use(express.static('public'))


// BANCO DE DADOS

const db = new sqlite3.Database('./rota_de_fuga.db', (erro) => {
  if (erro) {
    console.log('Erro ao conectar:', erro.message)
  } else {
    console.log('Banco conectado!')
  }
})


// TABELA

db.run(`
  CREATE TABLE IF NOT EXISTS transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT,
    tipo TEXT,
    valor REAL,
    descricao TEXT
  )
`)


// ROTAS

// Página inicial
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html')
})


// LISTAR TRANSAÇÕES

app.get('/transacoes', (req, res) => {
  db.all(
    `SELECT * FROM transacoes ORDER BY id DESC`,
    (erro, linhas) => {
      if (erro) {
        return res.status(500).json({ erro: erro.message })
      }

      res.json(linhas)
    }
  )
})


// CADASTRAR TRANSAÇÃO

app.post('/transacoes', (req, res) => {
  const { data, tipo, valor, descricao } = req.body

  if (!data || !tipo || !valor || !descricao) {
    return res.status(400).json({
      erro: 'Todos os campos são obrigatórios!'
    })
  }

  db.run(
    `
    INSERT INTO transacoes
    (data, tipo, valor, descricao)
    VALUES (?, ?, ?, ?)
    `,
    [data, tipo, valor, descricao],
    function (erro) {
      if (erro) {
        return res.status(500).json({
          erro: erro.message
        })
      }

      res.status(201).json({
        mensagem: 'Transação cadastrada!',
        id: this.lastID,
        data,
        tipo,
        valor,
        descricao
      })
    }
  )
})


// EDITAR TRANSAÇÃO

app.put('/transacoes/:id', (req, res) => {
  const id = req.params.id
  const { data, tipo, valor, descricao } = req.body

  db.run(
    `
    UPDATE transacoes
    SET data = ?, tipo = ?, valor = ?, descricao = ?
    WHERE id = ?
    `,
    [data, tipo, valor, descricao, id],
    function (erro) {
      if (erro) {
        return res.status(500).json({
          erro: erro.message
        })
      }

      res.json({
        mensagem: 'Registro atualizado!',
        linhasAfetadas: this.changes
      })
    }
  )
})


// DELETAR TRANSAÇÃO

app.delete('/transacoes/:id', (req, res) => {
  const id = req.params.id

  db.run(
    `DELETE FROM transacoes WHERE id = ?`,
    [id],
    function (erro) {
      if (erro) {
        return res.status(500).json({
          erro: erro.message
        })
      }

      res.json({
        mensagem: 'Registro deletado!',
        linhasAfetadas: this.changes
      })
    }
  )
})


// RESUMO FINANCEIRO

app.get('/resumo', (req, res) => {
  db.get(
    `
    SELECT
      IFNULL(SUM(CASE WHEN tipo = 'ganho' THEN valor END), 0) AS ganhos,
      IFNULL(SUM(CASE WHEN tipo = 'gasto' THEN valor END), 0) AS gastos,
      IFNULL(SUM(CASE WHEN tipo = 'investimento' THEN valor END), 0) AS investimentos
    FROM transacoes
    `,
    (erro, resultado) => {
      if (erro) {
        return res.status(500).json({
          erro: erro.message
        })
      }

      const saldoAtual =
        resultado.ganhos -
        resultado.gastos -
        resultado.investimentos

      res.json({
        totalGanhos: resultado.ganhos,
        totalGastos: resultado.gastos,
        totalInvestido: resultado.investimentos,
        saldoAtual
      })
    }
  )
})


// INICIAR SERVIDOR

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000')
})


// FECHAR BANCO COM SEGURANÇA

process.on('SIGINT', () => {
  db.close(() => {
    console.log('Banco fechado com segurança!')
    process.exit(0)
  })
})