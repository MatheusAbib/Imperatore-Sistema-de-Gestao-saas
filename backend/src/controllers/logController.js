const Log = require('../models/Log');
const db = require('../config/database');

async function registrarLog(usuario_id, estabelecimento_id, modulo, acao, descricao, ip = null) {
    try {
        await Log.criar({
            usuario_id,
            estabelecimento_id,
            modulo,
            acao,
            descricao,
            ip
        });
    } catch (error) {
        console.error('Erro ao registrar log:', error);
    }
}

async function listarLogs(req, res) {
    try {
        const usuario_id = req.usuarioId;
        const usuario = await db.execute('SELECT perfil, estabelecimento_id FROM usuarios WHERE id = ?', [usuario_id]);
        const perfil = usuario[0][0].perfil;
        const estabelecimento_id_usuario = usuario[0][0].estabelecimento_id;

        const { modulo, estabelecimento_id, usuario_id: filtro_usuario, data_inicio, data_fim, busca, acao, perfil: filtro_perfil, pagina = 1, limite = 20 } = req.query;
        
        let sql = `
            SELECT l.*, u.nome as usuario_nome, u.perfil, e.nome as estabelecimento_nome
            FROM logs l
            JOIN usuarios u ON l.usuario_id = u.id
            LEFT JOIN estabelecimentos e ON l.estabelecimento_id = e.id
            WHERE 1=1
        `;
        const params = [];

        if (perfil === 'admin') {
            if (estabelecimento_id) {
                sql += ' AND l.estabelecimento_id = ?';
                params.push(parseInt(estabelecimento_id));
            }
        } else if (perfil === 'dono' || perfil === 'gerente') {
            sql += ' AND l.estabelecimento_id = ?';
            params.push(estabelecimento_id_usuario);
        } else {
            return res.status(403).json({ mensagem: 'Acesso negado' });
        }

        if (filtro_usuario) {
            sql += ' AND l.usuario_id = ?';
            params.push(parseInt(filtro_usuario));
        }

        if (modulo) {
            sql += ' AND l.modulo = ?';
            params.push(modulo);
        }

        if (filtro_perfil) {
            sql += ' AND u.perfil = ?';
            params.push(filtro_perfil);
        }
        if (acao) {
            sql += ' AND l.acao = ?';
            params.push(acao);
        }
        if (busca && typeof busca === 'string') {
            sql += ' AND (LOCATE(LOWER(?), LOWER(COALESCE(l.descricao, ""))) > 0 OR LOCATE(LOWER(?), LOWER(u.nome)) > 0 OR LOCATE(LOWER(?), LOWER(l.acao)) > 0)';
            params.push(busca.trim(), busca.trim(), busca.trim());
        }
        if (data_inicio) {
            sql += ' AND DATE(l.created_at) >= ?';
            params.push(data_inicio);
        }

        if (data_fim) {
            sql += ' AND DATE(l.created_at) <= ?';
            params.push(data_fim);
        }

        let countSql = sql.replace(
            'SELECT l.*, u.nome as usuario_nome, u.perfil, e.nome as estabelecimento_nome',
            'SELECT COUNT(*) as total'
        );
        const [countResult] = await db.execute(countSql, params);
        const total = countResult[0].total;

        const limitValue = Math.max(1, Math.min(100, parseInt(limite) || 20));
        const offsetValue = Math.max(0, parseInt((pagina - 1) * limitValue) || 0);
        sql += ` ORDER BY l.created_at DESC, l.id DESC LIMIT ${limitValue} OFFSET ${offsetValue}`;

        const [rows] = await db.execute(sql, params);

        res.json({
            logs: rows,
            total,
            pagina: parseInt(pagina),
            totalPaginas: Math.ceil(total / limitValue)
        });
    } catch (error) {
        console.error('Erro ao listar logs:', error);
        res.status(500).json({ mensagem: 'Erro ao listar logs', error: error.message });
    }
}

function dataValida(valor) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
    const data = new Date(`${valor}T00:00:00Z`);
    return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor && valor >= '1000-01-01' && valor < '9999-12-31';
}

async function limparLogsAntigos(req, res) {
    try {
        const usuario = req.usuario;
        if (!usuario || !['admin', 'dono', 'gerente'].includes(usuario.perfil) || (usuario.perfil !== 'admin' && !usuario.estabelecimento_id)) {
            return res.status(403).json({ mensagem: 'Acesso negado' });
        }
        const { modo, data_inicio, data_fim, confirmacao } = req.query;
        const condicoes = [];
        const params = [];
        if (modo === 'periodo') {
            if (!dataValida(data_inicio) || !dataValida(data_fim) || data_inicio > data_fim) return res.status(400).json({ mensagem: 'Período inválido' });
            condicoes.push('created_at >= ?', 'created_at < DATE_ADD(?, INTERVAL 1 DAY)');
            params.push(data_inicio, data_fim);
        } else if (modo === 'antigos') {
            if (!dataValida(data_inicio)) return res.status(400).json({ mensagem: 'Data inválida' });
            condicoes.push('created_at < ?');
            params.push(data_inicio);
        } else if (modo === 'todos') {
            if (confirmacao !== 'EXCLUIR') return res.status(400).json({ mensagem: 'Confirmação obrigatória' });
        } else {
            return res.status(400).json({ mensagem: 'Modalidade de exclusão inválida' });
        }
        if (usuario.perfil !== 'admin') {
            condicoes.push('estabelecimento_id = ?');
            params.push(usuario.estabelecimento_id);
        }
        const [resultado] = await db.execute('DELETE FROM logs' + (condicoes.length ? ' WHERE ' + condicoes.join(' AND ') : ''), params);
        const removidos = resultado.affectedRows;
        res.json({ removidos, mensagem: removidos ? `${removidos} registro(s) removido(s)` : 'Nenhum registro encontrado para exclusão' });
    } catch (error) {
        console.error('Erro ao limpar logs:', error);
        res.status(500).json({ mensagem: 'Erro ao limpar logs' });
    }
}

module.exports = {
    registrarLog,
    listarLogs,
    limparLogsAntigos
};
