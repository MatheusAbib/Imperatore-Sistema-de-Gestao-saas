const express = require('express');
const autenticar = require('../middlewares/auth');
const {
    criarIngrediente,
    listarIngredientes,
    buscarIngrediente,
    atualizarIngrediente,
    deletarIngrediente
} = require('../controllers/ingredienteController');

const {
    arquivarInsumo,
    restaurarInsumo,
    excluirInsumoDefinitivamente
} = require('../controllers/arquivamentoInsumoController');

const router = express.Router();

router.use(autenticar, autenticar.permitir('dono', 'gerente'));

router.post('/', criarIngrediente);
router.get('/', listarIngredientes);
router.get('/:id', buscarIngrediente);
router.get('/:id/produtos', async (req,res,next) => {
    try {
        const db = require('../config/database');
        const [rows] = await db.execute(`SELECT p.id,p.nome,p.categoria,pi.quantidade,COALESCE(i.unidade_uso,i.unidade) AS unidade FROM produto_ingredientes pi JOIN produtos p ON p.id=pi.produto_id JOIN ingredientes i ON i.id=pi.ingrediente_id WHERE i.id=? AND i.estabelecimento_id=? AND p.estabelecimento_id=? ORDER BY p.nome`, [req.params.id,req.usuario.estabelecimento_id,req.usuario.estabelecimento_id]);
        res.json(rows);
    } catch(error) { next(error); }
});
router.put('/:id', atualizarIngrediente);
router.patch('/:id/restaurar', restaurarInsumo);
router.delete('/:id/definitivo', excluirInsumoDefinitivamente);
router.delete('/:id', arquivarInsumo);

module.exports = router;
