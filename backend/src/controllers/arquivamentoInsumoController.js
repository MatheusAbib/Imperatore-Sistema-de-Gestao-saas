const db = require('../config/database');
const Usuario = require('../models/Usuario');
const { logAction } = require('../utils/logHelper');

function operacaoInsumo(acao) {
    return async (req, res, next) => {
        let conexao;

        try {
            const usuario = await Usuario.buscarPorId(req.usuarioId);
            const estabelecimento = usuario?.estabelecimento_id;
            const id = Number(req.params.id);

            if (!estabelecimento) {
                return res.status(403).json({ mensagem: 'Acesso não permitido' });
            }

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ mensagem: 'Insumo inválido' });
            }

            conexao = await db.getConnection();
            await conexao.beginTransaction();

            const [insumos] = await conexao.execute(
                'SELECT * FROM ingredientes WHERE id = ? AND estabelecimento_id = ? FOR UPDATE',
                [id, estabelecimento]
            );

            const insumo = insumos[0];

            if (!insumo) {
                await conexao.rollback();
                return res.status(404).json({ mensagem: 'Insumo não encontrado' });
            }

            const bloquear = async mensagem => {
                await conexao.rollback();
                return res.status(409).json({ mensagem });
            };

            if (acao === 'arquivar') {
                if (insumo.arquivado_em) {
                    return await bloquear('O insumo já está arquivado');
                }

                const [lotes] = await conexao.execute(
                    'SELECT id FROM lotes WHERE ingrediente_id = ? AND estabelecimento_id = ? AND quantidade > 0 LIMIT 1 FOR UPDATE',
                    [id, estabelecimento]
                );

                if (lotes.length) {
                    return await bloquear('O insumo possui saldo em estoque. Registre a saída antes de arquivá-lo.');
                }

                const [produtos] = await conexao.execute(
                    `SELECT p.id FROM produto_ingredientes pi
                     JOIN produtos p ON p.id = pi.produto_id
                     WHERE pi.ingrediente_id = ?
                     AND p.estabelecimento_id = ?
                     AND p.arquivado_em IS NULL
                     LIMIT 1 FOR UPDATE`,
                    [id, estabelecimento]
                );

                if (produtos.length) {
                    return await bloquear('O insumo está vinculado a um produto ativo.');
                }

                await conexao.execute(
                    'UPDATE ingredientes SET arquivado_em = NOW() WHERE id = ? AND estabelecimento_id = ?',
                    [id, estabelecimento]
                );
            }

            if (acao === 'restaurar') {
                if (!insumo.arquivado_em) {
                    return await bloquear('O insumo não está arquivado');
                }

                await conexao.execute(
                    'UPDATE ingredientes SET arquivado_em = NULL WHERE id = ? AND estabelecimento_id = ?',
                    [id, estabelecimento]
                );
            }

            if (acao === 'excluir') {
                if (!insumo.arquivado_em) {
                    return await bloquear('Arquive o insumo antes de excluí-lo definitivamente.');
                }

                const [vinculos] = await conexao.execute(
                    'SELECT produto_id FROM produto_ingredientes WHERE ingrediente_id = ? LIMIT 1 FOR UPDATE',
                    [id]
                );

                if (vinculos.length) {
                    return await bloquear('O insumo possui vínculos com produtos.');
                }

                const [historico] = await conexao.execute(
                    'SELECT id FROM lotes WHERE ingrediente_id = ? LIMIT 1 FOR UPDATE',
                    [id]
                );

                if (historico.length) {
                    return await bloquear('O insumo possui histórico de estoque e não pode ser excluído definitivamente.');
                }

                await conexao.execute(
                    'DELETE FROM ingredientes WHERE id = ? AND estabelecimento_id = ?',
                    [id, estabelecimento]
                );
            }

            await conexao.commit();

            const mensagens = {
                arquivar: 'Insumo arquivado com sucesso',
                restaurar: 'Insumo restaurado com sucesso',
                excluir: 'Insumo excluído definitivamente'
            };

            const acoes = {
                arquivar: 'Arquivou',
                restaurar: 'Restaurou',
                excluir: 'Excluiu definitivamente'
            };

            try {
                await logAction(
                    req.usuarioId,
                    estabelecimento,
                    'Ingredientes',
                    acoes[acao],
                    `${acoes[acao]} insumo "${insumo.nome}" (ID: ${id})`,
                    req.ip
                );
            } catch (erro) {
                console.error('Erro ao registrar log:', erro.message);
            }

            return res.json({ mensagem: mensagens[acao] });
        } catch (erro) {
            if (conexao) await conexao.rollback();
            next(erro);
        } finally {
            if (conexao) conexao.release();
        }
    };
}

module.exports = {
    arquivarInsumo: operacaoInsumo('arquivar'),
    restaurarInsumo: operacaoInsumo('restaurar'),
    excluirInsumoDefinitivamente: operacaoInsumo('excluir')
};