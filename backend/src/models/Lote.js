const db = require('../config/database');

class Lote {
    static async criar(loteData) {
        return (await this.criarMultiplos([loteData]))[0];
    }

    static async criarMultiplos(lotes) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const ids = [];
            for (const lote of lotes) ids.push(await this.inserir(connection, lote));
            await connection.commit();
            return ids;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async inserir(connection, loteData) {
        const { ingrediente_id, quantidade, data_validade, data_compra, lote, estabelecimento_id, usuario_id, custo_unitario, data_recebimento, fornecedor, fornecedor_id, observacoes } = loteData;
        if (ingrediente_id !== null && ingrediente_id !== undefined) {
            const [insumos] = await connection.execute(
                'SELECT id, arquivado_em FROM ingredientes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
                [ingrediente_id, estabelecimento_id]
            );

            if (!insumos.length || insumos[0].arquivado_em) {
                const erro = new Error('Não é possível registrar lotes para um insumo arquivado ou inexistente');
                erro.status = 409;
                erro.statusCode = 409;
                throw erro;
            }
        }

        let nomeFornecedor = fornecedor;
        if (fornecedor_id != null) {
            const [f] = await connection.execute(
                'SELECT nome FROM fornecedores WHERE id=? AND estabelecimento_id=? AND arquivado_em IS NULL FOR UPDATE',
                [fornecedor_id, estabelecimento_id]
            );
            if (!f.length) throw Object.assign(new Error('Fornecedor ativo não encontrado'), { status: 400 });
            nomeFornecedor = f[0].nome;
        }

        const [result] = await connection.execute(
            'INSERT INTO lotes (ingrediente_id, quantidade, data_validade, data_compra, lote, estabelecimento_id, custo_unitario, data_recebimento, fornecedor, observacoes, fornecedor_id) VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?,CURRENT_DATE), ?, ?, ?)',
            [ingrediente_id, quantidade, data_validade, data_compra || null, lote || null, estabelecimento_id, custo_unitario, data_recebimento, nomeFornecedor, observacoes, fornecedor_id ?? null]
        );

        await connection.execute(
            'INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)',
            [result.insertId, 'entrada', quantidade, 'Registro inicial', usuario_id]
        );

        await this.atualizarCustoMedio(connection, ingrediente_id, estabelecimento_id);
        return result.insertId;
    }

    static async atualizarCustoMedio(connection, ingrediente_id, estabelecimento_id) {
        if (!ingrediente_id) return;
        await connection.execute(
            'UPDATE ingredientes SET custo_medio=COALESCE((SELECT SUM(quantidade*custo_unitario)/NULLIF(SUM(quantidade),0) FROM lotes WHERE ingrediente_id=? AND estabelecimento_id=? AND quantidade>0 AND custo_unitario IS NOT NULL), custo_medio) WHERE id=? AND estabelecimento_id=?',
            [ingrediente_id, estabelecimento_id, ingrediente_id, estabelecimento_id]
        );
    }

    static async buscarPorId(id, estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT l.*, i.nome AS ingrediente_nome, i.unidade
             FROM lotes l
             LEFT JOIN ingredientes i ON i.id = l.ingrediente_id AND i.estabelecimento_id = l.estabelecimento_id
             WHERE l.id = ? AND l.estabelecimento_id = ?`,
            [id, estabelecimento_id]
        );
        return rows[0];
    }

    static async listarPorEstabelecimento(estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT l.*, i.nome AS ingrediente_nome, i.unidade
             FROM lotes l
             LEFT JOIN ingredientes i ON i.id = l.ingrediente_id AND i.estabelecimento_id = l.estabelecimento_id
             WHERE l.estabelecimento_id = ? AND l.quantidade > 0
             ORDER BY l.data_validade ASC, l.id ASC`,
            [estabelecimento_id]
        );
        return rows;
    }

    static async listarPorIngrediente(ingrediente_id, estabelecimento_id) {
        const [rows] = await db.execute(
            `SELECT l.*, i.nome AS ingrediente_nome, i.unidade
             FROM lotes l
             LEFT JOIN ingredientes i ON i.id = l.ingrediente_id AND i.estabelecimento_id = l.estabelecimento_id
             WHERE l.ingrediente_id = ? AND l.estabelecimento_id = ? AND l.quantidade > 0
             ORDER BY l.data_validade ASC, l.id ASC`,
            [ingrediente_id, estabelecimento_id]
        );
        return rows;
    }

    static async listarDisponiveisParaVinculo(estabelecimento_id, ingrediente_id = null) {
        const params = [estabelecimento_id];
        let filtro = 'l.ingrediente_id IS NULL';
        if (ingrediente_id !== null) {
            filtro = '(l.ingrediente_id IS NULL OR l.ingrediente_id = ?)';
            params.push(ingrediente_id);
        }
        const [rows] = await db.execute(
            `SELECT l.*, i.nome AS ingrediente_nome, i.unidade
             FROM lotes l
             LEFT JOIN ingredientes i ON i.id = l.ingrediente_id AND i.estabelecimento_id = l.estabelecimento_id
             WHERE l.estabelecimento_id = ? AND l.quantidade > 0 AND ${filtro}
             ORDER BY l.data_validade ASC, l.id ASC`,
            params
        );
        return rows;
    }

    static async vincular(id, ingrediente_id, estabelecimento_id, usuario_id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [lotes] = await connection.execute(
                'SELECT id, ingrediente_id, quantidade FROM lotes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
                [id, estabelecimento_id]
            );
            if (!lotes.length) throw Object.assign(new Error('Lote não encontrado'), { status: 404 });
            if (lotes[0].ingrediente_id !== null) throw Object.assign(new Error('Este lote já está vinculado a um insumo'), { status: 409 });

            const [insumos] = await connection.execute(
                'SELECT id, arquivado_em FROM ingredientes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
                [ingrediente_id, estabelecimento_id]
            );
            if (!insumos.length || insumos[0].arquivado_em) throw Object.assign(new Error('Insumo ativo não encontrado'), { status: 404 });

            await connection.execute(
                'UPDATE lotes SET ingrediente_id=? WHERE id=? AND estabelecimento_id=? AND ingrediente_id IS NULL',
                [ingrediente_id, id, estabelecimento_id]
            );
            await this.atualizarCustoMedio(connection, ingrediente_id, estabelecimento_id);
            await connection.execute(
                'INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)',
                [id, 'ajuste', 0, `Lote vinculado ao insumo ID ${ingrediente_id}`, usuario_id]
            );
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async desvincular(id, estabelecimento_id, usuario_id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [lotes] = await connection.execute(
                'SELECT id, ingrediente_id FROM lotes WHERE id=? AND estabelecimento_id=? FOR UPDATE',
                [id, estabelecimento_id]
            );
            if (!lotes.length) throw Object.assign(new Error('Lote não encontrado'), { status: 404 });
            if (lotes[0].ingrediente_id === null) throw Object.assign(new Error('Este lote já está desvinculado'), { status: 409 });

            const ingrediente_id = lotes[0].ingrediente_id;
            await connection.execute(
                'UPDATE lotes SET ingrediente_id=NULL WHERE id=? AND estabelecimento_id=?',
                [id, estabelecimento_id]
            );
            await this.atualizarCustoMedio(connection, ingrediente_id, estabelecimento_id);
            await connection.execute(
                'INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)',
                [id, 'ajuste', 0, `Lote desvinculado do insumo ID ${ingrediente_id}`, usuario_id]
            );
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async baixarEstoque(ingrediente_id, quantidade, usuario_id, estabelecimento_id) {
        if (!Number.isFinite(Number(quantidade)) || Number(quantidade) <= 0) throw new Error('Quantidade inválida');
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [lotes] = await connection.execute(
                'SELECT * FROM lotes WHERE ingrediente_id = ? AND estabelecimento_id = ? AND quantidade > 0 AND data_validade >= CURRENT_DATE ORDER BY data_validade, id FOR UPDATE',
                [ingrediente_id, estabelecimento_id]
            );
            if (lotes.reduce((s, l) => s + Number(l.quantidade), 0) + 1e-9 < Number(quantidade)) throw new Error('Estoque insuficiente');
            let restante = Number(quantidade);
            for (const lote of lotes) {
                if (restante <= 1e-9) break;
                const baixa = Math.min(Number(lote.quantidade), restante);
                await connection.execute('UPDATE lotes SET quantidade = quantidade - ? WHERE id = ? AND estabelecimento_id = ?', [baixa, lote.id, estabelecimento_id]);
                await connection.execute(
                    'INSERT INTO movimentos_estoque (lote_id, tipo, quantidade, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)',
                    [lote.id, 'saida', baixa, 'Consumo', usuario_id]
                );
                restante -= baixa;
            }
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async deletar(id, estabelecimento_id, usuario_id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [rows] = await connection.execute(
                'SELECT id, quantidade FROM lotes WHERE id = ? AND estabelecimento_id = ? AND quantidade > 0 FOR UPDATE',
                [id, estabelecimento_id]
            );
            if (!rows.length) {
                await connection.rollback();
                return 0;
            }
            await connection.execute(
                'INSERT INTO movimentos_estoque (lote_id,tipo,quantidade,motivo,usuario_id) VALUES (?,?,?,?,?)',
                [id, 'saida', rows[0].quantidade, 'Descarte integral', usuario_id]
            );
            const [result] = await connection.execute(
                'UPDATE lotes SET quantidade=0 WHERE id = ? AND estabelecimento_id = ?',
                [id, estabelecimento_id]
            );
            await connection.commit();
            return result.affectedRows;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = Lote;
