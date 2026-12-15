const Lote = require('../models/Lote');
const Ingrediente = require('../models/Ingrediente');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function getEstabelecimentoId(usuarioId) {
    const usuario = await Usuario.buscarPorId(usuarioId);
    return usuario.estabelecimento_id;
}

function validar(data) {
    const erro = mensagem => { throw Object.assign(new Error(mensagem), {status:400}); };
    const dataValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
    if (!dataValida(data.data_validade) || (data.data_compra && !dataValida(data.data_compra)) || (data.data_recebimento && !dataValida(data.data_recebimento))) erro('Confira as datas do lote');
    if (typeof data.lote !== 'string' || !data.lote.trim() || data.lote.length > 100) erro('Informe o identificador do lote (até 100 caracteres)');
    if (data.custo_unitario === '' || data.custo_unitario == null || !Number.isFinite(Number(data.custo_unitario)) || Number(data.custo_unitario)<0) erro('Informe um custo válido');
    if (data.fornecedor_id && (!Number.isSafeInteger(Number(data.fornecedor_id)) || Number(data.fornecedor_id)<1)) erro('Fornecedor inválido');
    return {lote:data.lote.trim(), data_validade:data.data_validade, data_compra:data.data_compra||null, data_recebimento:data.data_recebimento||null, custo_unitario:Number(data.custo_unitario), fornecedor_id:data.fornecedor_id?Number(data.fornecedor_id):null, fornecedor:String(data.fornecedor||'').trim().slice(0,150), observacoes:String(data.observacoes||'').trim().slice(0,500)};
}

async function registrarLote(req,res) {
    try {
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const entradas = Array.isArray(req.body.lotes) ? req.body.lotes : [req.body];
        if (!entradas.length || entradas.length>50) return res.status(400).json({mensagem:'Informe de 1 a 50 lotes'});
        const dados = [];
        for (const entrada of entradas) {
            if (!entrada || !Number.isFinite(Number(entrada.quantidade)) || Number(entrada.quantidade)<=0) throw Object.assign(new Error('Quantidade inválida'),{status:400});

            const ingrediente_id = entrada.ingrediente_id === '' || entrada.ingrediente_id == null
                ? null
                : Number(entrada.ingrediente_id);

            if (ingrediente_id !== null && (!Number.isSafeInteger(ingrediente_id) || ingrediente_id < 1)) {
                throw Object.assign(new Error('Insumo inválido'),{status:400});
            }

            const ingrediente = ingrediente_id !== null
                ? await Ingrediente.buscarPorId(ingrediente_id, estabelecimento_id)
                : null;

            if (ingrediente_id !== null && !ingrediente) {
                throw Object.assign(new Error('Insumo não encontrado'),{status:404});
            }

            const custo = entrada.custo_unitario ?? ingrediente?.custo_medio;

            dados.push({
                ...validar({...entrada,custo_unitario:custo}),
                ingrediente_id,
                quantidade:Number(entrada.quantidade),
                estabelecimento_id,
                usuario_id:req.usuarioId
            });
        }
        dados.sort((a,b)=>(a.ingrediente_id || 0)-(b.ingrediente_id || 0));
        const ids = await Lote.criarMultiplos(dados);
        try { await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Registrou', `Registrou ${ids.length} lote(s): ${ids.join(', ')}`, req.ip); } catch (e) { console.error(e); }
        return res.status(201).json({mensagem:'Recebimento registrado',id:ids[0],ids});
    } catch(error) { console.error(error); return res.status(error.status||500).json({mensagem:error.status?error.message:'Não foi possível registrar o recebimento'}); }
}

async function editarLote(req,res) {
    let c;
    try {
        const estabelecimento = await getEstabelecimentoId(req.usuarioId);
        const dados = validar(req.body);
        c = await require('../config/database').getConnection();
        await c.beginTransaction();
        const [rows] = await c.execute('SELECT * FROM lotes WHERE id=? AND estabelecimento_id=? FOR UPDATE',[req.params.id,estabelecimento]);
        if (!rows.length) throw Object.assign(new Error('Lote não encontrado'),{status:404});
        const anterior = rows[0];
        const informouVinculo = Object.prototype.hasOwnProperty.call(req.body,'ingrediente_id');
        const valorVinculo = informouVinculo ? req.body.ingrediente_id : anterior.ingrediente_id;
        const novoInsumo = valorVinculo === '' || valorVinculo == null ? null : Number(valorVinculo);
        const alterouVinculo = String(novoInsumo) !== String(anterior.ingrediente_id);

        if (novoInsumo !== null) {
            if (!Number.isSafeInteger(novoInsumo) || novoInsumo <= 0) {
                throw Object.assign(new Error('Insumo inválido'),{status:400});
            }

            const [insumos] = await c.execute(
                'SELECT id, arquivado_em FROM ingredientes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
                [novoInsumo,estabelecimento]
            );

            if (!insumos.length || (alterouVinculo && insumos[0].arquivado_em)) {
                throw Object.assign(new Error('Insumo indisponível'),{status:400});
            }
        }
        if (dados.fornecedor_id) {
            const [f] = await c.execute('SELECT nome, arquivado_em FROM fornecedores WHERE id=? AND estabelecimento_id=? FOR UPDATE',[dados.fornecedor_id,estabelecimento]);
            if (!f.length || (f[0].arquivado_em && Number(anterior.fornecedor_id)!==dados.fornecedor_id)) throw Object.assign(new Error('Fornecedor indisponível'),{status:400});
            dados.fornecedor = f[0].nome;
        }
        await c.execute('UPDATE lotes SET ingrediente_id=?,lote=?,data_validade=?,data_compra=?,data_recebimento=?,custo_unitario=?,fornecedor_id=?,fornecedor=?,observacoes=? WHERE id=? AND estabelecimento_id=?',[novoInsumo,dados.lote,dados.data_validade,dados.data_compra,dados.data_recebimento,dados.custo_unitario,dados.fornecedor_id,dados.fornecedor,dados.observacoes,req.params.id,estabelecimento]);
        const insumosAfetados = [...new Set([anterior.ingrediente_id,novoInsumo].filter(id=>id!=null).map(Number))].sort((a,b)=>a-b);

        for (const id of insumosAfetados) {
            await Lote.atualizarCustoMedio(c,id,estabelecimento);
        }

        if (alterouVinculo) {
            await c.execute(
                'INSERT INTO movimentos_estoque (lote_id,tipo,quantidade,motivo,usuario_id) VALUES (?,?,?,?,?)',
                [
                    req.params.id,
                    'ajuste',
                    0,
                    `Vínculo: ${anterior.ingrediente_id ?? 'independente'} → ${novoInsumo ?? 'independente'}`,
                    req.usuarioId
                ]
            );
        }
        await c.commit();
        try { await logAction(req.usuarioId,estabelecimento,'Lotes','Editou',`Corrigiu dados do lote ${req.params.id}: ${anterior.lote} → ${dados.lote}`,req.ip); } catch(e) { console.error(e); }
        return res.json({mensagem:'Lote atualizado'});
    } catch(error) { if(c) await c.rollback(); return res.status(error.status||500).json({mensagem:error.status?error.message:'Não foi possível editar o lote'}); } finally { if(c)c.release(); }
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
        const result = await Lote.deletar(id, estabelecimento_id, req.usuarioId);
        if (result === 0) {
            return res.status(404).json({ mensagem: 'Lote nao encontrado' });
        }

        await logAction(req.usuarioId, estabelecimento_id, 'Lotes', 'Deletou', `Deletou lote ID: ${id} (${loteInfo?.quantidade || ''}x ${loteInfo?.ingrediente_nome || ''})`, req.ip);

        return res.json({ mensagem: 'Lote descartado com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar lote:', error);
        return res.status(500).json({ mensagem: 'Erro ao deletar lote' });
    }
}

module.exports = { editarLote, registrarLote, listarLotes, listarLotesPorIngrediente, deletarLote };
