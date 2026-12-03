const API = ''

let todasTransacoes = []

const ICONES = {
    calendario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 10h18M8 2v4M16 2v4"/></svg>',
    ganho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M5 11l7-7 7 7"/></svg>',
    gasto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M5 13l7 7 7-7"/></svg>',
    investimento: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="10" y="9" width="4" height="11" rx="1"/><rect x="17" y="4" width="4" height="16" rx="1"/></svg>',
    editar: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.3V21h3.7L17.8 9.9l-3.7-3.7L3 17.3zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7L20.7 7z"/></svg>',
    excluir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg>'
}

const ROTULOS = { ganho: 'Ganho', gasto: 'Gasto', investimento: 'Investimento' }

function dinheiro(valor) {
    return `R$ ${Number(valor).toFixed(2)}`
}

function escapar(texto) {
    const div = document.createElement('div')
    div.textContent = texto ?? ''
    return div.innerHTML
}

async function carregarResumo() {
    try {
        const resposta = await fetch(`${API}/resumo`)
        const dados = await resposta.json()

        document.getElementById('saldo').innerText = dinheiro(dados.saldoAtual)
        document.getElementById('ganhos').innerText = dinheiro(dados.totalGanhos)
        document.getElementById('gastos').innerText = dinheiro(dados.totalGastos)
        document.getElementById('investimentos').innerText = dinheiro(dados.totalInvestido)
    } catch (erro) {
        console.log('Erro ao carregar resumo:', erro)
    }
}

function desenharTabela() {
    const filtro = document.getElementById('filtro').value
    const tabela = document.getElementById('tabela')

    const lista = filtro === 'todos'
        ? todasTransacoes
        : todasTransacoes.filter(t => t.tipo === filtro)

    if (lista.length === 0) {
        tabela.innerHTML = `<tr><td colspan="5" class="vazio">Nenhuma transação encontrada.</td></tr>`
        return
    }

    tabela.innerHTML = lista.map(t => {
        const tipo = ROTULOS[t.tipo] ? t.tipo : 'ganho'
        const rotulo = ROTULOS[t.tipo] || escapar(t.tipo)

        return `
        <tr>
            <td><span class="data">${ICONES.calendario}${escapar(t.data)}</span></td>
            <td><span class="badge ${tipo}">${ICONES[tipo]}${rotulo}</span></td>
            <td>${dinheiro(t.valor)}</td>
            <td>${escapar(t.descricao)}</td>
            <td class="acoes">
                <button class="btnEditar" onclick="editar(${t.id})">${ICONES.editar}Editar</button>
                <button class="btnExcluir" onclick="excluir(${t.id})">${ICONES.excluir}Excluir</button>
            </td>
        </tr>`
    }).join('')
}

async function carregarTransacoes() {
    try {
        const resposta = await fetch(`${API}/transacoes`)
        todasTransacoes = await resposta.json()
        desenharTabela()
    } catch (erro) {
        console.log('Erro ao carregar transações:', erro)
    }
}

document.getElementById('filtro').addEventListener('change', desenharTabela)

document.getElementById('formTransacao').addEventListener('submit', async (e) => {
    e.preventDefault()

    const transacao = {
        data: document.getElementById('data').value,
        tipo: document.getElementById('tipo').value,
        valor: Number(document.getElementById('valor').value),
        descricao: document.getElementById('descricao').value
    }

    await fetch(`${API}/transacoes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transacao)
    })

    e.target.reset()
    carregarResumo()
    carregarTransacoes()
})

async function excluir(id) {
    if (!confirm('Deseja excluir?')) return

    await fetch(`${API}/transacoes/${id}`, { method: 'DELETE' })

    carregarResumo()
    carregarTransacoes()
}

async function editar(id) {
    const data = prompt('Nova data:')
    if (data === null) return

    const tipo = prompt('Tipo (ganho/gasto/investimento):')
    if (tipo === null) return

    const valor = prompt('Valor:')
    if (valor === null) return

    const descricao = prompt('Descrição:')
    if (descricao === null) return

    await fetch(`${API}/transacoes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, tipo, valor: Number(valor), descricao })
    })

    carregarResumo()
    carregarTransacoes()
}

carregarResumo()
carregarTransacoes()

setInterval(() => {
    carregarResumo()
    carregarTransacoes()
}, 5000)