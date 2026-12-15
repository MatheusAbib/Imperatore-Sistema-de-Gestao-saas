const Ingrediente = require('../models/Ingrediente');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function getEstabelecimentoId(usuarioId) {
    const usuario = await Usuario.buscarPorId(usuarioId);
    return usuario.estabelecimento_id;
}

async function criarIngrediente(req, res) {
    const { nome, unidade, custo_medio, fator_conversao, unidade_uso } = req.body;
    const categoria = String(req.body.categoria ?? '').trim().slice(0,100);
    const armazenamento = String(req.body.armazenamento ?? '').trim().slice(0,500);
    const estoque_minimo = req.body.estoque_minimo == null || req.body.estoque_minimo === '' ? null : Number(req.body.estoque_minimo);
    if (!String(nome || '').trim() || !unidade || custo_medio == null || custo_medio === '' || !Number.isFinite(Number(custo_medio)) || Number(custo_medio)<0 || !Number.isFinite(Number(fator_conversao)) || Number(fator_conversao)<=0 || (estoque_minimo!==null && (!Number.isFinite(estoque_minimo)||estoque_minimo<0))) return res.status(400).json({mensagem:'Confira os dados do ingrediente'});
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    if (!nome || !unidade) {
        return res.status(400).json({ mensagem: 'Nome e unidade sao obrigatorios' });
    }

    const id = await Ingrediente.criar({ 
        nome, 
        unidade, 
        custo_medio: custo_medio || 0, 
        estabelecimento_id,
        fator_conversao: fator_conversao || 1,
        unidade_uso: unidade_uso || unidade, categoria, estoque_minimo, armazenamento
    });
    const ingrediente = await Ingrediente.buscarPorId(id, estabelecimento_id);

    await logAction(req.usuarioId, estabelecimento_id, 'Ingredientes', 'Criou', `Criou ingrediente "${nome}" (${unidade})`, req.ip);

    res.status(201).json(ingrediente);
}

async function listarIngredientes(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const ingredientes = await Ingrediente.listarPorEstabelecimento(estabelecimento_id, req.query.arquivados === '1');
    
    for (const ing of ingredientes) {
        ing.custo_uso = parseFloat(ing.custo_medio) / (parseFloat(ing.fator_conversao) || 1);
    }
    
    res.json(ingredientes);
}

async function buscarIngrediente(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const ingrediente = await Ingrediente.buscarPorId(id, estabelecimento_id);
    if (!ingrediente) {
        return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
    }

    ingrediente.custo_uso = parseFloat(ingrediente.custo_medio) / (parseFloat(ingrediente.fator_conversao) || 1);

    res.json(ingrediente);
}

async function atualizarIngrediente(req, res) {
    const { id } = req.params;
    const { nome, unidade, custo_medio, fator_conversao, unidade_uso } = req.body;
    const categoria = String(req.body.categoria ?? '').trim().slice(0,100);
    const armazenamento = String(req.body.armazenamento ?? '').trim().slice(0,500);
    const estoque_minimo = req.body.estoque_minimo == null || req.body.estoque_minimo === '' ? null : Number(req.body.estoque_minimo);
    if (!String(nome || '').trim() || !unidade || custo_medio == null || custo_medio === '' || !Number.isFinite(Number(custo_medio)) || Number(custo_medio)<0 || !Number.isFinite(Number(fator_conversao)) || Number(fator_conversao)<=0 || (estoque_minimo!==null && (!Number.isFinite(estoque_minimo)||estoque_minimo<0))) return res.status(400).json({mensagem:'Confira os dados do ingrediente'});
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const ingrediente = await Ingrediente.buscarPorId(id, estabelecimento_id);
    if (!ingrediente) {
        return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
    }

    if (ingrediente.arquivado_em) {
        return res.status(409).json({
            mensagem: 'Insumos arquivados não podem ser editados'
        });
    }

    await Ingrediente.atualizar(id, estabelecimento_id, { 
        nome, 
        unidade, 
        custo_medio, 
        fator_conversao: fator_conversao || 1,
        unidade_uso: unidade_uso || unidade, categoria, estoque_minimo, armazenamento
    });

    await logAction(req.usuarioId, estabelecimento_id, 'Ingredientes', 'Editou', `Editou ingrediente "${nome}" (ID: ${id})`, req.ip);

    res.json({ mensagem: 'Ingrediente atualizado' });
}

async function deletarIngrediente(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const ingrediente = await Ingrediente.buscarPorId(id, estabelecimento_id);
    if (!ingrediente) {
        return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
    }

    const nome = ingrediente.nome;
    await Ingrediente.deletar(id, estabelecimento_id);

    await logAction(req.usuarioId, estabelecimento_id, 'Ingredientes', 'Deletou', `Deletou ingrediente "${nome}" (ID: ${id})`, req.ip);

    res.json({ mensagem: 'Ingrediente deletado' });
}

module.exports = {
    criarIngrediente,
    listarIngredientes,
    buscarIngrediente,
    atualizarIngrediente,
    deletarIngrediente
};
