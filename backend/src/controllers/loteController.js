const Lote = require('../models/Lote');
const Ingrediente = require('../models/Ingrediente');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function getEstabelecimentoId(usuarioId) {
    const usuario = await Usuario.buscarPorId(usuarioId);
    return usuario.estabelecimento_id;
}

async function registrarLote(req, res) {
    try {
        const { ingrediente_id, quantidade, data_validade, data_compra, lote } = req.body;
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const usuario_id = req.usuarioId;

        if (!ingrediente_id || !Number.isFinite(Number(quantidade)) || Number(quantidade) <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(data_validade || '')) {
            return res.status(400).json({ mensagem: 'Ingrediente, quantidade e data de validade sao obrigatorios' });
        }

        const ingrediente = await Ingrediente.buscarPorId(ingrediente_id, estabelecimento_id);
        if (!ingrediente) {
            return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
        }

        const id = await Lote.criar({ 
            ingrediente_id: parseInt(ingrediente_id), 
            quantidade: parseFloat(quantidade), 
            data_validade, 
            data_compra: data_compra || null,
            lote: lote || null, 
            estabelecimento_id,
            usuario_id
        });

        await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Registrou', `Registrou lote de ${quantidade}x ${ingrediente.nome} (Validade: ${data_validade})`, req.ip);

        return res.status(201).json({ mensagem: 'Lote registrado com sucesso', id });
    } catch (error) {
        console.error('Erro ao registrar lote:', error);
        return res.status(500).json({ mensagem: 'Erro interno ao registrar lote' });
    }
}

async function listarLotes(req, res) {
    try {
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const lotes = await Lote.listarPorEstabelecimento(estabelecimento_id);
        return res.json(lotes);
    } catch (error) {
        console.error('Erro ao listar lotes:', error);
        return res.status(500).json({ mensagem: 'Erro ao listar lotes' });
    }
}

async function listarLotesPorIngrediente(req, res) {
    try {
        const { id } = req.params;
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        
        const ingrediente = await Ingrediente.buscarPorId(id, estabelecimento_id);
        if (!ingrediente) {
            return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
        }
        
        const lotes = await Lote.listarPorIngrediente(id, estabelecimento_id);
        return res.json(lotes);
    } catch (error) {
        console.error('Erro ao listar lotes por ingrediente:', error);
        return res.status(500).json({ mensagem: 'Erro ao listar lotes' });
    }
}

async function deletarLote(req, res) {
    try {
        const { id } = req.params;
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

        const loteInfo = await Lote.buscarPorId(id, estabelecimento_id);
        const result = await Lote.deletar(id, estabelecimento_id);
        if (result === 0) {
            return res.status(404).json({ mensagem: 'Lote nao encontrado' });
        }

        await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Deletou', `Deletou lote ID: ${id} (${loteInfo?.quantidade || ''}x ${loteInfo?.ingrediente_nome || ''})`, req.ip);

        return res.json({ mensagem: 'Lote deletado com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar lote:', error);
        return res.status(500).json({ mensagem: 'Erro ao deletar lote' });
    }
}

module.exports = { registrarLote, listarLotes, listarLotesPorIngrediente, deletarLote };
