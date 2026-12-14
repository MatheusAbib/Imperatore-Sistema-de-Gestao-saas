const express = require('express');
const autenticar = require('../middlewares/auth');
const {
    criarComanda,
    listarComandas,
    listarItensComanda,
    adicionarItem,
    removerItem,
    listarPedidosCozinha,
    atualizarStatusGrupo,
    atualizarStatusPedido,
    fecharComanda,
    listarStatusPedidos,
    listarNotificacoes,
    marcarNotificacaoLida,
    marcarTodasNotificacoesLidas,
    criarNotificacao,
    listarDetalhesComandaFinalizada,
    listarComandasFinalizadas
} = require('../controllers/comandaController');

const router = express.Router();



router.post('/comandas', autenticar, autenticar.permitir('atendente'), criarComanda);
router.get('/comandas', autenticar, autenticar.permitir('atendente'), listarComandas);
router.get('/comandas/finalizadas', autenticar, autenticar.permitir('atendente'), listarComandasFinalizadas);
router.get('/comandas/:id/itens', autenticar, autenticar.permitir('atendente'), listarItensComanda);
router.get('/comandas/:id/pedidos/status', autenticar, autenticar.permitir('atendente'), listarStatusPedidos);
router.post('/comandas/itens', autenticar, autenticar.permitir('atendente'), adicionarItem);
router.delete('/comandas/itens/:id', autenticar, autenticar.permitir('atendente'), removerItem);
router.get('/pedidos/cozinha', autenticar, autenticar.permitir('cozinha'), listarPedidosCozinha);
router.get('/notificacoes', autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'), listarNotificacoes);
router.get('/pedidos/notificacoes', autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'), listarNotificacoes);
router.post('/notificacoes', autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'), criarNotificacao);
router.put('/pedidos/grupo/status', autenticar, autenticar.permitir('cozinha'), atualizarStatusGrupo);
router.put('/pedidos/:id/status', autenticar, autenticar.permitir('atendente', 'cozinha'), atualizarStatusPedido);
router.put('/comandas/:id/fechar', autenticar, autenticar.permitir('atendente'), fecharComanda);
router.put('/notificacoes/:id/lida', autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'), marcarNotificacaoLida);
router.put('/notificacoes/lidas', autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'), marcarTodasNotificacoesLidas);
router.get('/comandas/finalizadas/:id/detalhes', autenticar, autenticar.permitir('atendente'), listarDetalhesComandaFinalizada);

module.exports = router;
