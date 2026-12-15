const db = require('../config/database');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

module.exports = async function excluirProdutoDefinitivamente(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensagem: 'Produto inválido' });
    }

    let connection;
    let produto;
    let estabelecimento_id;

    try {
        const usuario = await Usuario.buscarPorId(req.usuarioId);
        estabelecimento_id = usuario?.estabelecimento_id;

        if (!estabelecimento_id) {
            return res.status(403).json({ mensagem: 'Estabelecimento não identificado' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [produtos] = await connection.execute(
            'SELECT id, nome, arquivado_em FROM produtos WHERE id = ? AND estabelecimento_id = ? FOR UPDATE',
            [id, estabelecimento_id]
        );

        produto = produtos[0];

        if (!produto) {
            await connection.rollback();
            return res.status(404).json({ mensagem: 'Produto não encontrado' });
        }

        if (!produto.arquivado_em) {
            await connection.rollback();
            return res.status(409).json({ mensagem: 'Arquive o produto antes de excluí-lo definitivamente' });
        }

        const [pedidos] = await connection.execute(
            'SELECT id FROM pedidos WHERE produto_id = ? LIMIT 1 FOR UPDATE',
            [id]
        );

        const [historico] = await connection.execute(
            'SELECT id FROM preco_historico WHERE produto_id = ? LIMIT 1 FOR UPDATE',
            [id]
        );

        if (pedidos.length || historico.length) {
            await connection.rollback();
            return res.status(409).json({
                mensagem: 'Este produto possui histórico de pedidos ou preços e deve permanecer arquivado.'
            });
        }

        await connection.execute(
            'DELETE FROM produto_ingredientes WHERE produto_id = ?',
            [id]
        );

        await connection.execute(
            'DELETE FROM produtos WHERE id = ? AND estabelecimento_id = ? AND arquivado_em IS NOT NULL',
            [id, estabelecimento_id]
        );

        await connection.commit();
    } catch (error) {
        if (connection) await connection.rollback();
        console.error(error);
        return res.status(500).json({ mensagem: 'Não foi possível excluir o produto' });
    } finally {
        if (connection) connection.release();
    }

    try {
        await logAction(req.usuarioId, estabelecimento_id, 'Produtos', 'Excluiu definitivamente', `Excluiu produto "${produto.nome}" (ID: ${id})`, req.ip);
    } catch (error) {
        console.error(error);
    }

    return res.json({ mensagem: 'Produto excluído definitivamente' });
};