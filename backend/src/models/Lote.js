const db = require('../config/database');

class Lote {
    static async criar(loteData) {
        const { ingrediente_id, quantidade, data_validade, data_compra, lote, estabelecimento_id, usuario_id } = loteData;
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [result] = await connection.execute('INSERT INTO lotes (ingrediente_id, quantidade, data_validade, data_compra, lote, estabelecimento_id) VALUES (?, ?, ?, ?, ?, ?)', [ingrediente_id, quantidade, data_validade, data_compra || null, lote || null, estabelecimento_id]);
            await connection.execute('INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)', [result.insertId, 'entrada', quantidade, 'Registro inicial', usuario_id]);
            await connection.commit();
            return result.insertId;
        } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    }

    static async buscarPorId(id, estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT l.*, i.nome as ingrediente_nome, i.unidade 
             FROM lotes l 
             JOIN ingredientes i ON l.ingrediente_id = i.id 
             WHERE l.id = ? AND l.estabelecimento_id = ?`,
            [id, estabelecimento_id]
        );
        return rows[0];
    }

    static async listarPorEstabelecimento(estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT l.*, i.nome as ingrediente_nome, i.unidade 
             FROM lotes l 
             JOIN ingredientes i ON l.ingrediente_id = i.id 
             WHERE l.estabelecimento_id = ? AND l.quantidade > 0
             ORDER BY l.data_validade ASC`,
            [estabelecimento_id]
        );
        return rows;
    }

    static async listarPorIngrediente(ingrediente_id, estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT * FROM lotes 
             WHERE ingrediente_id = ? AND estabelecimento_id = ? AND quantidade > 0
             ORDER BY data_validade ASC`,
            [ingrediente_id, estabelecimento_id]
        );
        return rows;
    }

    static async baixarEstoque(ingrediente_id, quantidade, usuario_id, estabelecimento_id) {
        if (!Number.isFinite(Number(quantidade)) || Number(quantidade) <= 0) throw new Error('Quantidade inválida');
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [lotes] = await connection.execute('SELECT * FROM lotes WHERE ingrediente_id = ? AND estabelecimento_id = ? AND quantidade > 0 AND data_validade >= CURRENT_DATE ORDER BY data_validade, id FOR UPDATE', [ingrediente_id, estabelecimento_id]);
            if (lotes.reduce((s,l) => s + Number(l.quantidade), 0) + 1e-9 < Number(quantidade)) throw new Error('Estoque insuficiente');
            let restante = Number(quantidade);
            for (const lote of lotes) {
                if (restante <= 1e-9) break;
                const baixa = Math.min(Number(lote.quantidade), restante);
                await connection.execute('UPDATE lotes SET quantidade = quantidade - ? WHERE id = ? AND estabelecimento_id = ?', [baixa, lote.id, estabelecimento_id]);
                await connection.execute('INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)', [lote.id, 'saida', baixa, 'Consumo', usuario_id]);
                restante -= baixa;
            }
            await connection.commit();
        } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    }
    static async deletar(id, estabelecimento_id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [rows] = await connection.execute('SELECT id FROM lotes WHERE id = ? AND estabelecimento_id = ? FOR UPDATE', [id, estabelecimento_id]);
            if (!rows.length) { await connection.rollback(); return 0; }
            await connection.execute('DELETE FROM movimentos_estoque WHERE lote_id = ?', [id]);
            const [result] = await connection.execute('DELETE FROM lotes WHERE id = ? AND estabelecimento_id = ?', [id, estabelecimento_id]);
            await connection.commit();
            return result.affectedRows;
        } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
    }
}
module.exports = Lote;
