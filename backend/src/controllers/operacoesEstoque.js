const db = require('../config/database');

const historico = async (req, res, next) => {
    try {
        const [rows] = await db.execute(
            `SELECT m.*, l.lote, l.ingrediente_id, i.nome AS insumo,
                    COALESCE(i.unidade, '—') AS unidade, u.nome AS responsavel,
                    CASE WHEN l.ingrediente_id IS NULL THEN 1 ELSE 0 END AS lote_desvinculado
             FROM movimentos_estoque m
             JOIN lotes l ON l.id = m.lote_id
             LEFT JOIN ingredientes i ON i.id = l.ingrediente_id AND i.estabelecimento_id = l.estabelecimento_id
             LEFT JOIN usuarios u ON u.id = m.usuario_id
             WHERE l.estabelecimento_id = ?
             ORDER BY m.id DESC
             LIMIT 500`,
            [req.usuario.estabelecimento_id]
        );
        return res.json(rows);
    } catch (error) {
        return next(error);
    }
};

const perda = async (req, res, next) => {
    const quantidade = Number(req.body.quantidade);
    const motivo = String(req.body.motivo || '').trim();
    if (!Number.isFinite(quantidade) || quantidade <= 0 || !motivo || motivo.length > 150) {
        return res.status(400).json({ mensagem: 'Informe quantidade positiva e motivo de até 150 caracteres' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const [rows] = await connection.execute(
            'SELECT quantidade FROM lotes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
            [req.params.id, req.usuario.estabelecimento_id]
        );
        if (!rows.length || Number(rows[0].quantidade) < quantidade) {
            await connection.rollback();
            return res.status(400).json({ mensagem: 'Saldo insuficiente ou lote inexistente' });
        }
        await connection.execute(
            'UPDATE lotes SET quantidade=quantidade-? WHERE id=? AND estabelecimento_id=?',
            [quantidade, req.params.id, req.usuario.estabelecimento_id]
        );
        await connection.execute(
            'INSERT INTO movimentos_estoque (lote_id,tipo,quantidade,motivo,usuario_id) VALUES (?,?,?,?,?)',
            [req.params.id, 'saida', quantidade, motivo, req.usuarioId]
        );
        await connection.commit();
        return res.json({ mensagem: 'Perda registrada' });
    } catch (error) {
        await connection.rollback();
        return next(error);
    } finally {
        connection.release();
    }
};

module.exports = { historico, perda };
