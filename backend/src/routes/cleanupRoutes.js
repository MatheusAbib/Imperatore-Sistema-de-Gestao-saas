const express = require('express');

const router = express.Router();

router.delete('/cleanup/comandas', (req,res) => res.status(410).json({ mensagem: 'Limpeza automática desativada' }));

module.exports = router;
