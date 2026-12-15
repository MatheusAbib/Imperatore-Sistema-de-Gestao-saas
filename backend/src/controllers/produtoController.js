const Produto = require('../models/Produto');
const Ingrediente = require('../models/Ingrediente');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function getEstabelecimentoId(usuarioId) {
    const usuario = await Usuario.buscarPorId(usuarioId);
    return usuario.estabelecimento_id;
}

function validarCusto(valor) {
    if (valor == null || String(valor).trim() === '' || !['number', 'string'].includes(typeof valor)) return undefined;
    const numero = Number(valor);
    return Number.isFinite(numero) && numero >= 0 && numero <= 9999999999.9999 ? numero : undefined;
}

async function criarProduto(req, res) {
    const { nome, preco_venda, categoria } = req.body;
    const descricao = String(req.body.descricao ?? '').trim().slice(0,1000);
    const codigo_interno = String(req.body.codigo_interno ?? '').trim().slice(0,80);
    const disponivel_venda = req.body.disponivel_venda === 0 || req.body.disponivel_venda === false ? 0 : 1;
    if (typeof nome !== 'string' || !nome.trim() || typeof categoria !== 'string' || !categoria.trim() || !Number.isFinite(Number(preco_venda)) || Number(preco_venda)<=0) return res.status(400).json({mensagem:'Informe nome, categoria e preço positivo'});
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    if (!nome || !Number.isFinite(Number(preco_venda)) || Number(preco_venda) <= 0) {
        return res.status(400).json({ mensagem: 'Nome e preco de venda sao obrigatorios' });
    }

    const tipo_produto = req.body.tipo_produto || 'preparado';
    if (!['preparado','revenda','sem_estoque'].includes(tipo_produto)) return res.status(400).json({mensagem:'Tipo de produto inválido'});
    const custo_manual = tipo_produto === 'sem_estoque' ? validarCusto(req.body.custo_manual) : null;
    if (tipo_produto === 'sem_estoque' && custo_manual === undefined) return res.status(400).json({mensagem: 'Informe um custo manual válido'});
    const custo_revenda = Number(req.body.custo_revenda);
    if (tipo_produto === 'revenda' && !req.body.insumo_id && (req.body.custo_revenda === '' || req.body.custo_revenda == null || !Number.isFinite(custo_revenda) || custo_revenda < 0)) return res.status(400).json({mensagem:'Informe o custo de aquisição'});
    let id;
    try { id = await Produto.criar({ nome, preco_venda, categoria, estabelecimento_id, descricao, codigo_interno, disponivel_venda, tipo_produto, custo_manual, custo_revenda, insumo_id:req.body.insumo_id, quantidade_revenda:req.body.quantidade_revenda }); }
    catch(e) { if(e.status===400) return res.status(400).json({mensagem:e.message}); throw e; }
    const produto = await Produto.buscarPorId(id, estabelecimento_id);

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Criou', `Criou produto "${nome}"`, req.ip);

    res.status(201).json(produto);
}

async function listarProdutos(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const produtos = await Produto.listarPorEstabelecimento(estabelecimento_id, req.query.arquivados === '1' && ['dono', 'gerente'].includes(req.usuario.perfil));

    for (const produto of produtos) {
        produto.custo = produto.custo == null ? null : Number(produto.custo);
        produto.margem = produto.custo !== null && produto.preco_venda > 0 
            ? ((produto.preco_venda - produto.custo) / produto.preco_venda * 100).toFixed(2) : null;
    }

    res.json(produtos);
}

async function buscarProduto(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    produto.custo = await Produto.calcularCusto(produto.id, estabelecimento_id);
    produto.margem = produto.custo !== null && produto.preco_venda > 0
        ? ((produto.preco_venda - produto.custo) / produto.preco_venda * 100).toFixed(2) : null;

    res.json(produto);
}

async function atualizarProduto(req, res) {
    const { id } = req.params;
    const { nome, preco_venda, categoria } = req.body;
    const descricao = String(req.body.descricao ?? '').trim().slice(0,1000);
    const codigo_interno = String(req.body.codigo_interno ?? '').trim().slice(0,80);
    const disponivel_venda = req.body.disponivel_venda === 0 || req.body.disponivel_venda === false ? 0 : 1;
    if (typeof nome !== 'string' || !nome.trim() || typeof categoria !== 'string' || !categoria.trim() || !Number.isFinite(Number(preco_venda)) || Number(preco_venda)<=0) return res.status(400).json({mensagem:'Informe nome, categoria e preço positivo'});
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    if (produto.arquivado_em) return res.status(409).json({ mensagem: 'Restaure o produto antes de editar' });
    const custo_manual = produto.tipo_produto === 'sem_estoque' ? validarCusto(req.body.custo_manual ?? produto.custo_manual) : null;
    if (produto.tipo_produto === 'sem_estoque' && custo_manual === undefined) return res.status(400).json({mensagem: 'Informe um custo manual válido'});
    await Produto.atualizar(id, estabelecimento_id, { nome, preco_venda, categoria, descricao, codigo_interno, disponivel_venda, custo_manual });

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Editou', `Editou produto "${nome}" (ID: ${id})`, req.ip);

    res.json({ mensagem: 'Produto atualizado' });
}

async function deletarProduto(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    const nome = produto.nome;
    if (!(await Produto.deletar(id, estabelecimento_id))) return res.status(409).json({ mensagem: 'Produto já arquivado' });

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Arquivou', `Arquivou produto "${nome}" (ID: ${id})`, req.ip);

    res.json({ mensagem: 'Produto arquivado' });
}

async function alterarVinculoRevenda(req, res, remover) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const id = req.params.id;
    const connection = await require('../config/database').getConnection();
    try {
        await connection.beginTransaction();
        const [produtos] = await connection.execute('SELECT * FROM produtos WHERE id=? AND estabelecimento_id=? AND arquivado_em IS NULL FOR UPDATE', [id, estabelecimento_id]);
        if (!produtos.length || produtos[0].tipo_produto !== 'revenda') { await connection.rollback(); return res.status(409).json({mensagem:'Produto de revenda indisponível para alteração'}); }
        const [pedidos] = await connection.execute("SELECT p.id FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE p.produto_id=? AND c.estabelecimento_id=? AND c.status='aberta' LIMIT 1", [id, estabelecimento_id]);
        if (pedidos.length) { await connection.rollback(); return res.status(409).json({mensagem:'Existem comandas abertas com este produto. Finalize-as antes de alterar o vínculo.'}); }
        if (remover) {
            await connection.execute('DELETE FROM produto_ingredientes WHERE produto_id=? AND ingrediente_id=?', [id, req.params.ingredienteId]);
            await connection.execute('UPDATE produtos SET disponivel_venda=0 WHERE id=? AND estabelecimento_id=?', [id, estabelecimento_id]);
        } else {
            const { ingrediente_id, quantidade } = req.body;
            const [itens] = await connection.execute('SELECT id FROM ingredientes WHERE id=? AND estabelecimento_id=? AND arquivado_em IS NULL FOR UPDATE', [ingrediente_id, estabelecimento_id]);
            if (!itens.length || !Number.isFinite(Number(quantidade)) || Number(quantidade)<=0) { await connection.rollback(); return res.status(400).json({mensagem:'Item de estoque ou quantidade inválida'}); }
            await connection.execute('DELETE FROM produto_ingredientes WHERE produto_id=?', [id]);
            await connection.execute('INSERT INTO produto_ingredientes (produto_id,ingrediente_id,quantidade) VALUES (?,?,?)', [id, ingrediente_id, quantidade]);
        }
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error(error);
        return res.status(500).json({mensagem:'Erro ao alterar vínculo'});
    } finally { connection.release(); }
    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', remover ? 'Desvinculou estoque' : 'Alterou vínculo de estoque', `Produto ID ${id}`, req.ip);
    return res.status(remover ? 200 : 201).json({mensagem: remover ? 'Estoque desvinculado' : 'Estoque vinculado'});
}
async function adicionarIngrediente(req, res) {
    const { id } = req.params;
    const { ingrediente_id, quantidade } = req.body;
    if (!Number.isFinite(Number(quantidade)) || Number(quantidade) <= 0) return res.status(400).json({ mensagem: 'Quantidade inválida' });
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    if (produto.arquivado_em) return res.status(409).json({ mensagem: 'Restaure o produto antes de alterar a ficha técnica' });
    if (produto.tipo_produto === 'sem_estoque') return res.status(409).json({mensagem: 'Produto sem controle de estoque não possui ficha técnica'});
    
    if (produto.tipo_produto === 'revenda') return alterarVinculoRevenda(req, res, false);
    const ingrediente = await Ingrediente.buscarPorId(ingrediente_id, estabelecimento_id);
    if (ingrediente?.arquivado_em) return res.status(409).json({mensagem: 'Não é possível vincular um insumo arquivado'});
    if (!ingrediente) {
        return res.status(404).json({ mensagem: 'Ingrediente nao encontrado' });
    }

    const db = require('../config/database');
    await db.execute(
        'INSERT INTO produto_ingredientes (produto_id, ingrediente_id, quantidade) VALUES (?, ?, ?)',
        [id, ingrediente_id, quantidade]
    );

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Adicionou Ingrediente', `Adicionou ${quantidade}x ${ingrediente.nome} ao produto "${produto.nome}"`, req.ip);

    res.status(201).json({ mensagem: 'Ingrediente adicionado ao produto' });
}

async function listarIngredientesDoProduto(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    const db = require('../config/database');
    const [rows] = await db.execute(
        `SELECT i.id, i.nome, i.unidade, i.custo_medio, i.fator_conversao, i.unidade_uso, pi.quantidade 
         FROM produto_ingredientes pi 
         JOIN ingredientes i ON pi.ingrediente_id = i.id 
         WHERE pi.produto_id = ? AND i.estabelecimento_id = ?`,
        [id, estabelecimento_id]
    );

    res.json(rows);
}

async function removerIngredienteDoProduto(req, res) {
    const { id, ingredienteId } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    const produto = await Produto.buscarPorId(id, estabelecimento_id);
    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto nao encontrado' });
    }

    if (produto.arquivado_em) return res.status(409).json({ mensagem: 'Restaure o produto antes de alterar a ficha técnica' });
    
    if (produto.tipo_produto === 'revenda') return alterarVinculoRevenda(req, res, true);
    const db = require('../config/database');
    await db.execute(
        'DELETE FROM produto_ingredientes WHERE produto_id = ? AND ingrediente_id = ?',
        [id, ingredienteId]
    );

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Removeu Ingrediente', `Removeu ingrediente ID ${ingredienteId} do produto "${produto.nome}"`, req.ip);

    res.json({ mensagem: 'Ingrediente removido com sucesso' });
}

async function restaurarProduto(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const produto = await Produto.buscarPorId(req.params.id, estabelecimento_id);

    if (!produto) {
        return res.status(404).json({ mensagem: 'Produto não encontrado' });
    }

    const restaurado = await Produto.restaurar(produto.id, estabelecimento_id);

    if (!restaurado) {
        return res.status(409).json({ mensagem: 'O produto não está arquivado' });
    }

    await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Restaurou', `Restaurou produto "${produto.nome}"`, req.ip);

    res.json({ mensagem: 'Produto restaurado. Revise sua disponibilidade para venda.' });
}

module.exports = {
    restaurarProduto,
    criarProduto,
    listarProdutos,
    buscarProduto,
    atualizarProduto,
    deletarProduto,
    adicionarIngrediente,
    listarIngredientesDoProduto,
    removerIngredienteDoProduto
};
