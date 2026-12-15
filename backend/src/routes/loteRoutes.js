const express = require('express');
const autenticar = require('../middlewares/auth');
const {
    editarLote,
    registrarLote,
    listarLotes,
    listarLotesPorIngrediente,
    deletarLote
} = require('../controllers/loteController');
const {
    listarDisponiveis,
    vincular,
    desvincular
} = require('../controllers/loteVinculoController');

const router = express.Router();

router.use(autenticar, autenticar.permitir('dono', 'gerente'));

const { historico, perda } = require('../controllers/operacoesEstoque');

router.get('/movimentacoes', historico);
router.get('/disponiveis-vinculo', listarDisponiveis);
router.post('/:id/vincular', vincular);
router.post('/:id/desvincular', desvincular);
router.post('/:id/perda', perda);
router.post('/', registrarLote);
router.put('/:id', editarLote);
router.get('/', listarLotes);
router.get('/ingrediente/:id', listarLotesPorIngrediente);
router.delete('/:id', deletarLote);

module.exports = router;
