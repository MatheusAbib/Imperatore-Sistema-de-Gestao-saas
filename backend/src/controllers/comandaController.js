const db = require('../config/database');
const Comanda = require('../models/Comanda');
const Pedido = require('../models/Pedido');
const Produto = require('../models/Produto');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

async function getEstabelecimentoId(usuarioId) {
    console.log('getEstabelecimentoId - usuarioId:', usuarioId);
    if (!usuarioId) {
        console.error('usuarioId é undefined ou null');
        throw new Error('Usuário não autenticado');
    }
    console.log('Buscando usuário no banco...');
    const usuario = await Usuario.buscarPorId(usuarioId);
    console.log('Usuário encontrado:', usuario ? 'Sim' : 'Não');
    if (!usuario) {
        throw new Error('Usuário não encontrado');
    }
    console.log('estabelecimento_id:', usuario.estabelecimento_id);
    return usuario.estabelecimento_id;
}

async function registrarNotificacao(estabelecimento_id, mensagem, pedido_id = null) {
    const db = require('../config/database');
    await db.execute(
        'INSERT INTO notificacoes (estabelecimento_id, mensagem, pedido_id, lida) VALUES (?, ?, ?, 0)',
        [estabelecimento_id, mensagem, pedido_id]
    );
}

async function criarNotificacao(req, res) {
    try {
        const { mensagem, pedido_id, alerta } = req.body;
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const db = require('../config/database');
        
        if (!mensagem) {
            return res.status(400).json({ mensagem: 'Mensagem é obrigatória' });
        }
        
        if (alerta === true) {
            if (req.usuario?.perfil !== 'cozinha' || !pedido_id) return res.status(403).json({ mensagem: 'Alerta não permitido' });
            const connection = await db.getConnection();
            try {
                await connection.beginTransaction();
                const [rows] = await connection.execute("SELECT p.id FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE p.id=? AND c.estabelecimento_id=? AND c.status='aberta' AND p.status='pronto' FOR UPDATE", [pedido_id, estabelecimento_id]);
                if (!rows.length) { await connection.rollback(); return res.status(409).json({ mensagem: 'Pedido não está pronto para retirada' }); }
                await connection.execute('UPDATE pedidos SET alerta_ativo=1 WHERE id=?', [pedido_id]);
                await connection.execute('INSERT INTO notificacoes (estabelecimento_id, mensagem, pedido_id, lida) VALUES (?, ?, ?, 0)', [estabelecimento_id, mensagem, pedido_id]);
                await connection.commit();
                return res.status(201).json({ mensagem: 'Alerta enviado com sucesso' });
            } catch (error) { await connection.rollback(); throw error; }
            finally { connection.release(); }
        }
        await db.execute(
            'INSERT INTO notificacoes (estabelecimento_id, mensagem, pedido_id, lida) VALUES (?, ?, ?, 0)',
            [estabelecimento_id, mensagem, pedido_id || null]
        );
        
        await logAction(req.usuarioId, estabelecimento_id, 'Notificacoes', 'Criou', `Criou notificação: ${mensagem}`, req.ip);
        
        res.status(201).json({ mensagem: 'Notificação enviada com sucesso' });
    } catch (error) {
        console.error('Erro ao criar notificação:', error);
        res.status(500).json({ mensagem: 'Erro ao criar notificação' });
    }
}

async function criarComanda(req, res) {
    const { numero_mesa, nome_cliente } = req.body;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);

    if (!numero_mesa) {
        return res.status(400).json({ mensagem: 'Numero da mesa é obrigatorio' });
    }

    const id = await Comanda.criar({ numero_mesa, nome_cliente, estabelecimento_id, aberto_por: req.usuarioId, aberto_por_nome: req.usuario.nome });
    const comanda = await Comanda.buscarPorId(id, estabelecimento_id);

    await registrarNotificacao(estabelecimento_id, `Comanda da Mesa ${numero_mesa} foi aberta${nome_cliente ? ` para ${nome_cliente}` : ''}`);
    await logAction(req.usuarioId, estabelecimento_id, 'Comandas', 'Criou', `Criou comanda da Mesa ${numero_mesa}${nome_cliente ? ` para ${nome_cliente}` : ''}`, req.ip);

    res.status(201).json(comanda);
}

async function listarComandas(req, res) {
    try {
        console.log('=== listarComandas ===');
        console.log('1. req.usuarioId:', req.usuarioId);
        
        console.log('2. Chamando getEstabelecimentoId...');
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        console.log('3. estabelecimento_id:', estabelecimento_id);
        
        console.log('4. Chamando Comanda.listarPorEstabelecimento...');
        const comandas = await Comanda.listarPorEstabelecimento(estabelecimento_id);
        console.log('5. comandas encontradas:', comandas.length);
        
        console.log('6. Enviando resposta...');
        res.json(comandas);
    } catch (error) {
        console.error('ERRO em listarComandas:', error.message);
        console.error('Stack:', error.stack);
        res.status(500).json({ 
            mensagem: 'Erro ao listar comandas', 
            erro: error.message 
        });
    }
}

async function listarComandasFinalizadas(req, res) {
    try {
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const db = require('../config/database');
        
        const [rows] = await db.execute(
            `SELECT c.*, 
                    COUNT(p.id) as total_itens,
                    COALESCE(SUM(p.quantidade * p.preco_unitario), 0) as valor_total
             FROM comandas c
             LEFT JOIN pedidos p ON c.id = p.comanda_id
             WHERE c.estabelecimento_id = ? 
               AND c.status = 'fechada'
             GROUP BY c.id
             ORDER BY c.updated_at DESC`,
            [estabelecimento_id]
        );
        
        res.json(rows);
    } catch (error) {
        console.error('Erro ao listar comandas finalizadas:', error);
        res.status(500).json({ mensagem: 'Erro ao listar comandas finalizadas' });
    }
}

async function listarItensComanda(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    
    const comanda = await Comanda.buscarPorId(id, estabelecimento_id);
    if (!comanda) {
        return res.status(404).json({ mensagem: 'Comanda nao encontrada' });
    }
    
    const itens = await Pedido.listarPorComanda(id, estabelecimento_id);
    res.json(itens);
}

async function adicionarItem(req, res) {
    const { comanda_id } = req.body;
    const itens = req.body.itens === undefined ? [req.body] : req.body.itens;
    const usuario_id = req.usuarioId;
    if (!Number.isSafeInteger(Number(comanda_id)) || Number(comanda_id) < 1 || !Array.isArray(itens) || !itens.length || itens.length > 100 || itens.some(i => !i || !Number.isSafeInteger(Number(i.produto_id)) || Number(i.produto_id) < 1 || !Number.isSafeInteger(Number(i.quantidade)) || Number(i.quantidade) < 1 || (i.observacao != null && typeof i.observacao !== 'string'))) return res.status(400).json({ mensagem: 'Pedidos inválidos' });
    const estabelecimento_id = await getEstabelecimentoId(usuario_id);
    const connection = await db.getConnection();
    const pedidos = [];
    let mesa;
    try {
        await connection.beginTransaction();
        const [comandas] = await connection.execute("SELECT * FROM comandas WHERE id=? AND estabelecimento_id=? AND status='aberta' FOR UPDATE", [comanda_id, estabelecimento_id]);
        if (!comandas.length) { await connection.rollback(); return res.status(404).json({ mensagem: 'Comanda aberta não encontrada' }); }
        mesa = comandas[0].numero_mesa;
        const catalogo = new Map();
        for (const id of [...new Set(itens.map(i => Number(i.produto_id)))].sort((a,b) => a-b)) {
            const [produtos] = await connection.execute('SELECT * FROM produtos WHERE id=? AND estabelecimento_id=? AND arquivado_em IS NULL FOR UPDATE', [id, estabelecimento_id]);
            const produto = produtos[0];
            if (!produto || Number(produto.disponivel_venda) === 0) { await connection.rollback(); return res.status(409).json({ mensagem: 'Produto indisponível para venda' }); }
            if (produto.tipo_produto === 'revenda') {
                const [vinculos] = await connection.execute('SELECT pi.ingrediente_id FROM produto_ingredientes pi JOIN ingredientes i ON i.id=pi.ingrediente_id WHERE pi.produto_id=? AND i.estabelecimento_id=? AND i.arquivado_em IS NULL', [id, estabelecimento_id]);
                if (vinculos.length !== 1) { await connection.rollback(); return res.status(409).json({ mensagem: 'Produto de revenda sem vínculo válido de estoque' }); }
            }
            catalogo.set(id, produto);
        }
        for (const item of itens) {
            const produto = catalogo.get(Number(item.produto_id));
            const [result] = await connection.execute('INSERT INTO pedidos (comanda_id,produto_id,quantidade,preco_unitario,criado_por,observacao,criado_por_nome) VALUES (?,?,?,?,?,?,?)', [comanda_id, produto.id, Number(item.quantidade), produto.preco_venda, usuario_id, item.observacao || null, req.usuario.nome]);
            await connection.execute('INSERT INTO status_pedido (pedido_id,status,criado_por,criado_por_nome) VALUES (?,?,?,?)', [result.insertId,'pendente',usuario_id,req.usuario.nome]);
            pedidos.push({ id: result.insertId, nome: produto.nome, quantidade: item.quantidade });
        }
        await connection.execute('UPDATE comandas SET total=(SELECT COALESCE(SUM(quantidade*preco_unitario),0) FROM pedidos WHERE comanda_id=?),updated_at=NOW() WHERE id=?', [comanda_id,comanda_id]);
        await connection.commit();
    } catch (error) { await connection.rollback(); console.error(error); return res.status(500).json({ mensagem: 'Erro ao adicionar pedidos' }); } finally { connection.release(); }
    for (const pedido of pedidos) {
        await registrarNotificacao(estabelecimento_id, `Pedido de ${pedido.nome} (${pedido.quantidade}x) adicionado à Mesa ${mesa}`).catch(console.error);
        await logAction(usuario_id, estabelecimento_id, 'Comandas', 'Adicionou Item', `Adicionou pedido ${pedido.id}`, req.ip).catch(console.error);
    }
    res.status(201).json({ mensagem: 'Pedidos adicionados com sucesso', pedido_id: pedidos[0].id, pedido_ids: pedidos.map(p => p.id) });
}

async function removerItem(req, res) {
    const { id } = req.params;
    const usuario_id = req.usuarioId;
    const estabelecimento_id = await getEstabelecimentoId(usuario_id);

    const db = require('../config/database');
    
    const [rows] = await db.execute(
        `SELECT p.comanda_id 
         FROM pedidos p 
         JOIN comandas c ON p.comanda_id = c.id 
         WHERE p.id = ? AND c.estabelecimento_id = ?`,
        [id, estabelecimento_id]
    );
    
    if (rows.length === 0) {
        return res.status(404).json({ mensagem: 'Item nao encontrado' });
    }
    
    const comanda_id = rows[0].comanda_id;
    
    await db.execute('DELETE FROM pedidos WHERE id = ?', [id]);
    
    const itens = await Pedido.listarPorComanda(comanda_id, estabelecimento_id);
    let total = 0;
    for (const item of itens) {
        total += item.quantidade * item.preco_unitario;
    }
    await Comanda.atualizarTotal(comanda_id, total);

    await logAction(req.usuarioId, estabelecimento_id, 'Comandas', 'Removeu Item', `Removeu item da comanda ${comanda_id}`, req.ip);

    res.json({ mensagem: 'Item removido com sucesso' });
}

async function listarPedidosCozinha(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const pedidos = await Pedido.listarPorCozinha(estabelecimento_id);
    res.json(pedidos);
}

async function atualizarStatusGrupo(req, res) {
    const { ids, status } = req.body;
    if (req.usuario.perfil !== 'cozinha' || !['preparo', 'pronto'].includes(status)) return res.status(403).json({ mensagem: 'Status não autorizado' });
    if (!Array.isArray(ids) || !ids.length || ids.length > 500 || ids.some(id => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length) return res.status(400).json({ mensagem: 'Pedidos inválidos' });
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const connection = await db.getConnection();
    let rows;
    try {
        await connection.beginTransaction();
        const marcas = ids.map(() => '?').join(',');
        [rows] = await connection.execute(`SELECT p.id,p.comanda_id,p.produto_id,p.status,p.observacao,p.quantidade,pr.nome AS produto_nome,c.numero_mesa,(SELECT sp.criado_por FROM status_pedido sp WHERE sp.pedido_id=p.id ORDER BY sp.id DESC LIMIT 1) AS responsavel,(SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id ORDER BY sp.id DESC LIMIT 1) AS responsavel_nome FROM pedidos p JOIN comandas c ON c.id=p.comanda_id JOIN produtos pr ON pr.id=p.produto_id WHERE p.id IN (${marcas}) AND c.estabelecimento_id=? AND pr.estabelecimento_id=? AND c.status='aberta' ORDER BY p.id FOR UPDATE`, [...ids, estabelecimento_id, estabelecimento_id]);
        const anterior = status === 'preparo' ? 'pendente' : 'preparo';
        const primeiro = rows[0];
        if (rows.length !== ids.length || rows.some(p => p.status !== anterior || p.comanda_id !== primeiro.comanda_id || p.produto_id !== primeiro.produto_id || (p.observacao || '') !== (primeiro.observacao || '') || (anterior === 'preparo' && rows.length > 1 && (p.responsavel == null || p.responsavel !== primeiro.responsavel || p.responsavel_nome !== primeiro.responsavel_nome)))) {
            await connection.rollback();
            return res.status(409).json({ mensagem: 'O grupo mudou. Confira os pedidos atualizados e tente novamente.' });
        }
        for (const p of rows) {
            await connection.execute('INSERT INTO status_pedido (pedido_id,status,criado_por,criado_por_nome) VALUES (?,?,?,?)', [p.id,status,req.usuarioId,req.usuario.nome]);
            await connection.execute('UPDATE pedidos SET status=?,updated_at=NOW() WHERE id=?', [status,p.id]);
        }
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error(error);
        return res.status(500).json({ mensagem: 'Erro ao atualizar grupo de pedidos' });
    } finally { connection.release(); }
    const primeiro = rows[0];
    const total = rows.reduce((s,p) => s + Number(p.quantidade),0);
    await registrarNotificacao(estabelecimento_id, `Pedido de ${primeiro.produto_nome} (${total}x) ${status === 'preparo' ? 'entrou em preparo' : 'está pronto'} - Mesa ${primeiro.numero_mesa}`, primeiro.id).catch(console.error);
    for (const p of rows) await logAction(req.usuarioId, estabelecimento_id, 'Pedidos', 'Mudou Status', `Pedido ${p.id} - ${p.produto_nome} (${p.quantidade}x) - Status: ${status} (Mesa ${p.numero_mesa})`, req.ip).catch(console.error);
    res.json({ mensagem: 'Pedidos atualizados com sucesso' });
}

async function atualizarStatusPedido(req, res) {
    const { id } = req.params;
    const { status } = req.body;
    const usuario_id = req.usuarioId;
    const estabelecimento_id = await getEstabelecimentoId(usuario_id);

    if (!['preparo','pronto','entregue'].includes(status) || (req.usuario.perfil === 'atendente' && status !== 'entregue') || (req.usuario.perfil === 'cozinha' && status === 'entregue')) return res.status(403).json({ mensagem: 'Status não autorizado' });
    const connection = await require('../config/database').getConnection();
    try {
        await connection.beginTransaction();
        const [rows] = await connection.execute("SELECT p.id,p.status FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE p.id=? AND c.estabelecimento_id=? AND c.status='aberta' FOR UPDATE", [id,estabelecimento_id]);
        if (!rows.length) { await connection.rollback(); return res.status(404).json({ mensagem: 'Pedido não encontrado' }); }
        if ({ pendente: 'preparo', preparo: 'pronto', pronto: 'entregue' }[rows[0].status] !== status) { await connection.rollback(); return res.status(409).json({ mensagem: 'O pedido já foi atualizado por outro funcionário ou a transição é inválida.' }); }
        await connection.execute('INSERT INTO status_pedido (pedido_id,status,criado_por,criado_por_nome) VALUES (?,?,?,?)',[id,status,usuario_id,req.usuario.nome]);
        await connection.execute("UPDATE pedidos SET status=?,alerta_ativo=IF(?='entregue',0,alerta_ativo),updated_at=NOW() WHERE id=?",[status,status,id]);
        await connection.commit();
    } catch(error) { await connection.rollback(); console.error(error); return res.status(500).json({ mensagem: 'Erro ao atualizar status' }); } finally { connection.release(); }

    const db = require('../config/database');
    const [pedidoInfo] = await db.execute(
        `SELECT p.quantidade, pr.nome as produto_nome, c.numero_mesa
         FROM pedidos p 
         JOIN produtos pr ON p.produto_id = pr.id 
         JOIN comandas c ON p.comanda_id = c.id 
         WHERE p.id = ? AND c.estabelecimento_id = ?`,
        [id, estabelecimento_id]
    );

    if (pedidoInfo.length > 0) {
        const p = pedidoInfo[0];
        let mensagem = '';
        switch (status) {
            case 'preparo':
                mensagem = `Pedido de ${p.produto_nome} (${p.quantidade}x) entrou em preparo - Mesa ${p.numero_mesa}`;
                break;
            case 'pronto':
                mensagem = `Pedido de ${p.produto_nome} (${p.quantidade}x) está pronto - Mesa ${p.numero_mesa}`;
                break;
            case 'entregue':
                mensagem = `Pedido de ${p.produto_nome} (${p.quantidade}x) foi entregue - Mesa ${p.numero_mesa}`;
                break;
            default:
                mensagem = `Status do pedido ${p.produto_nome} atualizado para ${status}`;
        }
        await registrarNotificacao(estabelecimento_id, mensagem, id);
        await logAction(req.usuarioId, estabelecimento_id, 'Pedidos', 'Mudou Status', `Pedido ${id} - ${p.produto_nome} (${p.quantidade}x) - Status: ${status} (Mesa ${p.numero_mesa})`, req.ip);
    }

    res.json({ mensagem: 'Status atualizado com sucesso' });
}

async function fecharComanda(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const connection = await db.getConnection();
    let comanda;
    try {
        await connection.beginTransaction();
        const [rows] = await connection.execute('SELECT * FROM comandas WHERE id=? AND estabelecimento_id=? FOR UPDATE', [id, estabelecimento_id]);
        comanda = rows[0];
        if (!comanda || comanda.status !== 'aberta') {
            await connection.rollback();
            return res.status(comanda ? 409 : 404).json({ mensagem: comanda ? 'Comanda já fechada' : 'Comanda não encontrada' });
        }
        const [pendentes] = await connection.execute("SELECT id FROM pedidos WHERE comanda_id=? AND (status IS NULL OR status<>'entregue') FOR UPDATE", [id]);
        if (pendentes.length) {
            await connection.rollback();
            return res.status(409).json({ mensagem: 'Existem pedidos aguardando entrega.' });
        }
        await connection.execute("UPDATE comandas SET status='fechada',fechado_por=?,fechado_por_nome=?,updated_at=NOW() WHERE id=? AND estabelecimento_id=?", [req.usuarioId, req.usuario.nome, id, estabelecimento_id]);
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error(error);
        return res.status(500).json({ mensagem: 'Erro ao fechar comanda' });
    } finally {
        connection.release();
    }
    const { total, numero_mesa } = comanda;
    await registrarNotificacao(estabelecimento_id, `Comanda da Mesa ${numero_mesa} foi fechada - Total: R$ ${parseFloat(total).toFixed(2)}`).catch(console.error);
    await logAction(req.usuarioId, estabelecimento_id, 'Comandas', 'Fechou', `Fechou comanda da Mesa ${numero_mesa} - Total: R$ ${parseFloat(total).toFixed(2)}`, req.ip);
    res.json({ mensagem: 'Comanda fechada com sucesso' });
}

async function listarNotificacoes(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const db = require('../config/database');
    
    const [rows] = await db.execute(
        `SELECT * FROM notificacoes 
         WHERE estabelecimento_id = ? 
         ORDER BY created_at DESC 
         LIMIT 50`,
        [estabelecimento_id]
    );
    
    res.json(rows);
}

async function marcarNotificacaoLida(req, res) {
    const { id } = req.params;
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const db = require('../config/database');
    
    await db.execute(
        'UPDATE notificacoes SET lida = 1 WHERE id = ? AND estabelecimento_id = ?',
        [id, estabelecimento_id]
    );
    
    await logAction(req.usuarioId, estabelecimento_id, 'Notificacoes', 'Marcou Lida', `Marcou notificação ${id} como lida`, req.ip);
    
    res.json({ mensagem: 'Notificação marcada como lida' });
}

async function marcarTodasNotificacoesLidas(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const db = require('../config/database');
    
    await db.execute(
        'UPDATE notificacoes SET lida = 1 WHERE estabelecimento_id = ?',
        [estabelecimento_id]
    );
    
    await logAction(req.usuarioId, estabelecimento_id, 'Notificacoes', 'Marcou Todas Lidas', 'Marcou todas as notificações como lidas', req.ip);
    
    res.json({ mensagem: 'Todas notificações marcadas como lidas' });
}

async function listarStatusPedidos(req, res) {
    const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
    const [rows] = await db.execute("SELECT p.id, p.status, p.criado_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='preparo' ORDER BY sp.id DESC LIMIT 1) AS preparo_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='pronto' ORDER BY sp.id DESC LIMIT 1) AS pronto_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='entregue' ORDER BY sp.id DESC LIMIT 1) AS entregue_por_nome, CASE WHEN p.status <> 'entregue' THEN p.alerta_ativo ELSE 0 END AS alerta_ativo FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE p.comanda_id=? AND c.estabelecimento_id=?", [req.params.id, estabelecimento_id]);
    res.json(rows);
}

async function listarDetalhesComandaFinalizada(req, res) {
    try {
        const { id } = req.params;
        const estabelecimento_id = await getEstabelecimentoId(req.usuarioId);
        const db = require('../config/database');

        const [comanda] = await db.execute(
            `SELECT c.*, 
                    COUNT(p.id) as total_itens,
                    COALESCE(SUM(p.quantidade * p.preco_unitario), 0) as valor_total
             FROM comandas c
             LEFT JOIN pedidos p ON c.id = p.comanda_id
             WHERE c.id = ? AND c.estabelecimento_id = ? AND c.status = 'fechada'
             GROUP BY c.id`,
            [id, estabelecimento_id]
        );

        if (comanda.length === 0) {
            return res.status(404).json({ mensagem: 'Comanda não encontrada' });
        }

        const [itens] = await db.execute(
            `SELECT p.id, p.quantidade, p.preco_unitario, p.observacao, p.criado_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='preparo' ORDER BY sp.id DESC LIMIT 1) AS preparo_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='pronto' ORDER BY sp.id DESC LIMIT 1) AS pronto_por_nome, (SELECT sp.criado_por_nome FROM status_pedido sp WHERE sp.pedido_id=p.id AND sp.status='entregue' ORDER BY sp.id DESC LIMIT 1) AS entregue_por_nome,
                    pr.nome as produto_nome, pr.categoria
             FROM pedidos p
             JOIN produtos pr ON p.produto_id = pr.id
             WHERE p.comanda_id = ?`,
            [id]
        );

        res.json({
            comanda: comanda[0],
            itens: itens
        });
    } catch (error) {
        console.error('Erro ao buscar detalhes da comanda:', error);
        res.status(500).json({ mensagem: 'Erro ao buscar detalhes da comanda' });
    }
}

module.exports = {
    criarComanda,
    listarComandas,
    listarComandasFinalizadas,
    listarItensComanda,
    adicionarItem,
    removerItem,
    listarPedidosCozinha,
    atualizarStatusGrupo,
    atualizarStatusPedido,
    fecharComanda,
    listarNotificacoes,
    marcarNotificacaoLida,
    marcarTodasNotificacoesLidas,
    listarStatusPedidos,
    criarNotificacao,
    listarDetalhesComandaFinalizada
};
