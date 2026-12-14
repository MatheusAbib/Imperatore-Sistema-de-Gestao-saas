const db = require('../config/database');

class Comanda {
    static async criar(comanda) {
        const { numero_mesa, nome_cliente, estabelecimento_id, aberto_por = null, aberto_por_nome = null } = comanda;
        const [result] = await db.execute(
            'INSERT INTO comandas (numero_mesa, nome_cliente, estabelecimento_id, aberto_por, aberto_por_nome, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
            [numero_mesa, nome_cliente, estabelecimento_id, aberto_por, aberto_por_nome]
        );
        return result.insertId;
    }

static async listarPorEstabelecimento(estabelecimento_id) {
    const [rows] = await db.execute(
        `SELECT c.*, (SELECT COALESCE(SUM(p.quantidade),0) FROM pedidos p WHERE p.comanda_id=c.id) AS itens, (SELECT COUNT(*) FROM pedidos p WHERE p.comanda_id=c.id AND p.status='pronto') AS prontos, (SELECT COUNT(*) FROM pedidos p WHERE p.comanda_id=c.id AND p.status='preparo') AS preparo, (SELECT COUNT(*) FROM pedidos p WHERE p.comanda_id=c.id AND (p.status IS NULL OR p.status<>'entregue')) AS pendentes_entrega, (SELECT COUNT(*) FROM pedidos p WHERE p.comanda_id=c.id AND p.alerta_ativo=1 AND p.status<>'entregue') AS alertas FROM comandas c WHERE c.estabelecimento_id = ? AND c.status = ? ORDER BY c.numero_mesa`,
        [estabelecimento_id, 'aberta']
    );
    return rows;
}

    static async buscarPorId(id, estabelecimento_id) {
        const [rows] = await db.execute(
            'SELECT * FROM comandas WHERE id = ? AND estabelecimento_id = ?',
            [id, estabelecimento_id]
        );
        return rows[0];
    }

    static async atualizarTotal(id, total) {
        await db.execute(
            'UPDATE comandas SET total = ?, updated_at = NOW() WHERE id = ?',
            [total, id]
        );
    }

static async fecharComanda(id) {
    await db.execute(
        "UPDATE comandas SET status = 'fechada', updated_at = NOW() WHERE id = ?",
        [id]
    );
}
}

module.exports = Comanda;
