const db = require('../config/database');

class Produto {
    static async criar(produto) {
        const { nome, preco_venda, categoria, estabelecimento_id } = produto;
        const [result] = await db.execute(
            'INSERT INTO produtos (nome, preco_venda, categoria, estabelecimento_id) VALUES (?, ?, ?, ?)',
            [nome, preco_venda, categoria, estabelecimento_id]
        );
        return result.insertId;
    }

    static async listarPorEstabelecimento(estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT p.*, COALESCE((SELECT SUM(pi.quantidade * i.custo_medio / NULLIF(i.fator_conversao,0)) FROM produto_ingredientes pi JOIN ingredientes i ON i.id = pi.ingrediente_id WHERE pi.produto_id = p.id AND i.estabelecimento_id = p.estabelecimento_id),0) AS custo FROM produtos p WHERE p.estabelecimento_id = ? ORDER BY p.nome`,
            [estabelecimento_id]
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
        const { nome, preco_venda, categoria } = dados;
        const [result] = await db.execute(
            'UPDATE produtos SET nome = ?, preco_venda = ?, categoria = ? WHERE id = ? AND estabelecimento_id = ?',
            [nome, preco_venda, categoria, id, estabelecimento_id]
        );
        return result.affectedRows;
    }

static async deletar(id, estabelecimento_id) {
    const db = require('../config/database');
    
    try {
        await db.execute(
            'DELETE FROM produto_ingredientes WHERE produto_id = ?',
            [id]
        );
    } catch (error) {
        console.log('Erro ao deletar relacionamentos:', error.message);
    }
    
    const [result] = await db.execute(
        'DELETE FROM produtos WHERE id = ? AND estabelecimento_id = ?',
        [id, estabelecimento_id]
    );
    return result.affectedRows;
}

static async calcularCusto(produto_id, estabelecimento_id) {
    const [rows] = await db.execute(
        `SELECT SUM(pi.quantidade * (i.custo_medio / i.fator_conversao)) as custo_total
         FROM produto_ingredientes pi
         JOIN ingredientes i ON pi.ingrediente_id = i.id
         WHERE pi.produto_id = ? AND i.estabelecimento_id = ?`,
        [produto_id, estabelecimento_id]
    );
    return rows[0].custo_total || 0;
}
}

module.exports = Produto;

