const express = require('express');
const autenticar = require('../middlewares/auth');
const {
    restaurarProduto,
    criarProduto,
    listarProdutos,
    buscarProduto,
    atualizarProduto,
    deletarProduto,
    adicionarIngrediente,
    listarIngredientesDoProduto,
    removerIngredienteDoProduto
} = require('../controllers/produtoController');

const router = express.Router();

router.use(autenticar, autenticar.permitir('dono', 'gerente', 'atendente', 'cozinha'));
router.use((req,res,next) => req.method === 'GET' ? next() : autenticar.permitir('dono','gerente')(req,res,next));

router.post('/:id/duplicar',require('../controllers/duplicarProduto'));
router.post('/', criarProduto);
router.get('/', listarProdutos);
router.get('/:id', buscarProduto);
router.put('/:id', atualizarProduto);
router.delete('/:id/definitivo', require('../controllers/excluirProdutoDefinitivamente'));
router.delete('/:id', deletarProduto);
router.patch('/:id/restaurar', restaurarProduto);
router.post('/:id/ingredientes', adicionarIngrediente);
router.get('/:id/ingredientes', listarIngredientesDoProduto);
router.delete('/:id/ingredientes/:ingredienteId', removerIngredienteDoProduto);

module.exports = router;
