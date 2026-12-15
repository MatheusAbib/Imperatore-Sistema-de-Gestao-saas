const db = require('../config/database');

class Produto {
    static async criar(produto) {
        const { nome, preco_venda, categoria, estabelecimento_id, descricao, codigo_interno, disponivel_venda } = produto;
        const connection = await db.getConnection();
        try {
        await connection.beginTransaction();
        const [result] = await connection.execute(
            'INSERT INTO produtos (nome, preco_venda, categoria, estabelecimento_id, descricao, codigo_interno, disponivel_venda, tipo_produto, custo_manual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [nome, preco_venda, categoria, estabelecimento_id, descricao, codigo_interno, disponivel_venda, produto.tipo_produto, produto.custo_manual ?? null]
        );
        if (produto.tipo_produto === 'revenda') {
            let ingredienteId = produto.insumo_id;
            let quantidade = 1;
            if (ingredienteId) {
                const [rows] = await connection.execute('SELECT id, fator_conversao FROM ingredientes WHERE id=? AND estabelecimento_id=? FOR UPDATE',[ingredienteId,estabelecimento_id]);
                if (!rows.length) throw Object.assign(new Error('Insumo não encontrado'),{status:400});
                quantidade = Number(produto.quantidade_revenda);
                if (!Number.isFinite(quantidade) || quantidade <= 0) throw Object.assign(new Error('Informe a quantidade por venda'),{status:400});
            } else {
                const [insumo] = await connection.execute('INSERT INTO ingredientes (nome, unidade, unidade_uso, fator_conversao, custo_medio, estabelecimento_id, categoria) VALUES (?,?,?,?,?,?,?)',[nome,'un','un',1,produto.custo_revenda,estabelecimento_id,categoria]);
                ingredienteId = insumo.insertId;
            }
            await connection.execute('INSERT INTO produto_ingredientes (produto_id, ingrediente_id, quantidade) VALUES (?,?,?)',[result.insertId,ingredienteId,quantidade]);
        }
        await connection.commit();
        return result.insertId;
        } catch(e) { await connection.rollback(); throw e; } finally { connection.release(); }
    }

    static async listarPorEstabelecimento(estabelecimento_id, incluirArquivados = false) {
        const [rows] = await db.execute(
            `SELECT p.*, CASE WHEN p.tipo_produto = 'sem_estoque' THEN p.custo_manual ELSE (SELECT CASE WHEN COUNT(*) = 0 OR SUM(CASE WHEN i.custo_medio IS NULL OR i.custo_medio < 0 OR i.fator_conversao IS NULL OR i.fator_conversao <= 0 OR pi.quantidade IS NULL OR pi.quantidade <= 0 THEN 1 ELSE 0 END) > 0 THEN NULL ELSE SUM(pi.quantidade * i.custo_medio / NULLIF(i.fator_conversao,0)) END FROM produto_ingredientes pi JOIN ingredientes i ON i.id = pi.ingrediente_id WHERE pi.produto_id = p.id AND i.estabelecimento_id = p.estabelecimento_id) END AS custo FROM produtos p WHERE p.estabelecimento_id = ? AND (? = 1 OR p.arquivado_em IS NULL) ORDER BY p.nome`,
            [estabelecimento_id, incluirArquivados ? 1 : 0]
        );
        return rows;
    }

    static async buscarPorId(id, estabelecimento_id) {
        const [rows] = await db.execute(
            'SELECT * FROM produtos WHERE id = ? AND estabelecimento_id = ?',
            [id, estabelecimento_id]
        );
        return rows[0];
    }

    static async atualizar(id, estabelecimento_id, dados) {
        const { nome, preco_venda, categoria, descricao, codigo_interno, disponivel_venda } = dados;
        const [result] = await db.execute(
            'UPDATE produtos SET nome = ?, preco_venda = ?, categoria = ?, descricao = ?, codigo_interno = ?, disponivel_venda = ?, custo_manual = ? WHERE id = ? AND estabelecimento_id = ? AND arquivado_em IS NULL',
            [nome, preco_venda, categoria, descricao, codigo_interno, disponivel_venda, dados.custo_manual ?? null, id, estabelecimento_id]
        );
        return result.affectedRows;
    }

static async deletar(id, estabelecimento_id) {
    const [result] = await db.execute(
        'UPDATE produtos SET arquivado_em = NOW(), disponivel_venda = 0 WHERE id = ? AND estabelecimento_id = ? AND arquivado_em IS NULL',
        [id, estabelecimento_id]
    );
    return result.affectedRows;
}

static async restaurar(id, estabelecimento_id) {
    const [result] = await db.execute(
        'UPDATE produtos SET arquivado_em = NULL, disponivel_venda = 0 WHERE id = ? AND estabelecimento_id = ? AND arquivado_em IS NOT NULL',
        [id, estabelecimento_id]
    );
    return result.affectedRows;
}
static async calcularCusto(produto_id, estabelecimento_id) {
    const produto = await Produto.buscarPorId(produto_id, estabelecimento_id);
    if (!produto) return null;
    if (produto.tipo_produto === 'sem_estoque') return produto.custo_manual == null ? null : Number(produto.custo_manual);
    const [rows] = await db.execute(
        `SELECT CASE WHEN COUNT(*) = 0 OR SUM(CASE WHEN i.custo_medio IS NULL OR i.custo_medio < 0 OR i.fator_conversao IS NULL OR i.fator_conversao <= 0 OR pi.quantidade IS NULL OR pi.quantidade <= 0 THEN 1 ELSE 0 END) > 0 THEN NULL ELSE SUM(pi.quantidade * i.custo_medio / NULLIF(i.fator_conversao,0)) END AS custo_total
         FROM produto_ingredientes pi
         JOIN ingredientes i ON pi.ingrediente_id = i.id
         WHERE pi.produto_id = ? AND i.estabelecimento_id = ?`,
        [produto_id, estabelecimento_id]
    );
    return rows[0]?.custo_total == null ? null : Number(rows[0].custo_total);
}
}

module.exports = Produto;
