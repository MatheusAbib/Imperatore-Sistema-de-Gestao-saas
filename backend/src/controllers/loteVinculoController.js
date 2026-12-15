const db = require('../config/database');
const Lote = require('../models/Lote');
const Ingrediente = require('../models/Ingrediente');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function estabelecimentoDoUsuario(usuarioId) {
    const usuario = await Usuario.buscarPorId(usuarioId);
    return usuario.estabelecimento_id;
}

async function listarDisponiveis(req, res) {
    try {
        const estabelecimento_id = await estabelecimentoDoUsuario(req.usuarioId);
        const ingrediente_id = req.query.ingrediente_id ? Number(req.query.ingrediente_id) : null;
        if (ingrediente_id !== null) {
            const ingrediente = await Ingrediente.buscarPorId(ingrediente_id, estabelecimento_id);
            if (!ingrediente || ingrediente.arquivado_em) return res.status(404).json({ mensagem: 'Insumo ativo não encontrado' });
        }
        const lotes = await Lote.listarDisponiveisParaVinculo(estabelecimento_id, ingrediente_id);
        return res.json(lotes);
    } catch (error) {
        console.error('Erro ao listar lotes disponíveis:', error);
        return res.status(500).json({ mensagem: 'Não foi possível listar os lotes disponíveis' });
    }
}

async function vincular(req, res) {
    try {
        const estabelecimento_id = await estabelecimentoDoUsuario(req.usuarioId);
        const ingrediente_id = Number(req.body.ingrediente_id);
        if (!Number.isSafeInteger(ingrediente_id) || ingrediente_id <= 0) return res.status(400).json({ mensagem: 'Informe um insumo válido' });
        await Lote.vincular(req.params.id, ingrediente_id, estabelecimento_id, req.usuarioId);
        try {
            await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Vinculou', `Vinculou o lote ${req.params.id} ao insumo ${ingrediente_id}`, req.ip);
        } catch (error) {
            console.error(error);
        }
        return res.json({ mensagem: 'Lote vinculado ao insumo' });
    } catch (error) {
        return res.status(error.status || 500).json({ mensagem: error.status ? error.message : 'Não foi possível vincular o lote' });
    }
}

async function desvincular(req, res) {
    try {
        const estabelecimento_id = await estabelecimentoDoUsuario(req.usuarioId);
        const lote = await Lote.buscarPorId(req.params.id, estabelecimento_id);
        if (!lote) return res.status(404).json({ mensagem: 'Lote não encontrado' });
        await Lote.desvincular(req.params.id, estabelecimento_id, req.usuarioId);
        try {
            await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Desvinculou', `Desvinculou o lote ${req.params.id} do insumo ${lote.ingrediente_nome || lote.ingrediente_id}`, req.ip);
        } catch (error) {
            console.error(error);
        }
        return res.json({ mensagem: 'Lote desvinculado. O saldo e o histórico foram preservados.' });
    } catch (error) {
        return res.status(error.status || 500).json({ mensagem: error.status ? error.message : 'Não foi possível desvincular o lote' });
    }
}

module.exports = { listarDisponiveis, vincular, desvincular };
