const db = require('../config/database');
const Produto = require('../models/Produto');

async function getAnaliseVendas(req, res) {
    try {
        const usuario_id = req.usuarioId;
        
        const [usuario] = await db.execute(
            'SELECT estabelecimento_id FROM usuarios WHERE id = ?',
            [usuario_id]
        );
        
        const estabelecimento_id = usuario[0]?.estabelecimento_id;
        
        if (!estabelecimento_id) {
            return res.status(400).json({ mensagem: 'Usuário sem estabelecimento associado' });
        }

        const { inicio, fim, categoria, produto } = req.query;
        const valida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
        if ((inicio && !valida(inicio)) || (fim && !valida(fim)) || (inicio && fim && inicio > fim) || (produto && !/^[1-9]\d*$/.test(produto)) || (categoria && typeof categoria !== 'string')) return res.status(400).json({ mensagem: 'Filtros inválidos' });
        const filtros = [], args = [estabelecimento_id];
        if (inicio) { filtros.push('c.updated_at >= ?'); args.push(inicio); }
        if (fim) { filtros.push('c.updated_at < DATE_ADD(?, INTERVAL 1 DAY)'); args.push(fim); }
        if (categoria) { filtros.push('pr.categoria = ?'); args.push(categoria); }
        if (produto) { filtros.push('pr.id = ?'); args.push(produto); }
        const [pedidos] = await db.execute(
            `SELECT 
                p.id as pedido_id, c.id AS comanda_id, DATE_FORMAT(c.updated_at, '%Y-%m-%d') AS dia, pr.categoria,
                p.produto_id,
                pr.nome as produto_nome,
                pr.preco_venda as preco_atual,
                p.preco_unitario as preco_vendido,
                p.quantidade as quantidade,
                p.status
             FROM pedidos p
             JOIN produtos pr ON p.produto_id = pr.id
             JOIN comandas c ON c.id = p.comanda_id
             WHERE pr.estabelecimento_id = ? AND c.estabelecimento_id = pr.estabelecimento_id AND c.status = 'fechada'
             ${filtros.length ? " AND " + filtros.join(" AND ") : ""}
              ORDER BY p.created_at DESC`,
            args
        );

        const produtosMap = new Map();

        pedidos.forEach(item => {
            const produtoId = item.produto_id;
            if (!produtosMap.has(produtoId)) {
                produtosMap.set(produtoId, {
                    produto_id: produtoId,
                    produto_nome: item.produto_nome,
                    preco_atual: parseFloat(item.preco_atual) || 0,
                    quantidade_total: 0,
                    faturamento_total: 0
                });
            }

            const produto = produtosMap.get(produtoId);
            const qtd = parseFloat(item.quantidade) || 0;
            const precoVendido = parseFloat(item.preco_vendido) || 0;
            
            produto.quantidade_total += qtd;
            produto.faturamento_total += qtd * precoVendido;
        });

        const produtosComCusto = await Promise.all(Array.from(produtosMap.values()).map(async (item) => {
            const custo = await Produto.calcularCusto(item.produto_id, estabelecimento_id);
            const preco = parseFloat(item.preco_atual);
            const quantidade = parseFloat(item.quantidade_total);
            const faturamento_total = parseFloat(item.faturamento_total);
            const lucro_total = faturamento_total - (custo * quantidade);
            const margem = faturamento_total > 0 ? (lucro_total / faturamento_total) * 100 : 0;
            
            return {
                produto_id: item.produto_id,
                produto_nome: item.produto_nome,
                preco_atual: preco,
                total_vendido: quantidade,
                faturamento_total: faturamento_total,
                custo: custo,
                lucro_total: lucro_total,
                margem: margem
            };
        }));

        const produtosOrdenados = produtosComCusto.sort((a, b) => b.total_vendido - a.total_vendido);

        const faturamento_geral = produtosOrdenados.reduce((sum, p) => sum + p.faturamento_total, 0);
        const lucro_geral = produtosOrdenados.reduce((sum, p) => sum + p.lucro_total, 0);
        const margem_geral = faturamento_geral > 0 ? (lucro_geral / faturamento_geral) * 100 : 0;

        const dias = new Map(), categorias = new Map(), comandas = new Set();
        const custos = new Map(produtosOrdenados.map(p => [p.produto_id, Number(p.custo)]));
        for (const p of pedidos) {
            const receita = Number(p.quantidade) * Number(p.preco_vendido);
            const dia = dias.get(p.dia) || { dia:p.dia, faturamento:0, custo:0 };
            dia.faturamento += receita; dia.custo += Number(p.quantidade) * (custos.get(p.produto_id) || 0); dias.set(p.dia,dia);
            const nome = p.categoria || 'Sem categoria'; categorias.set(nome,(categorias.get(nome)||0)+receita); comandas.add(p.comanda_id);
        }
        const [[operacao]] = await db.execute("SELECT COUNT(*) AS abertas FROM comandas WHERE estabelecimento_id=? AND status='aberta'",[estabelecimento_id]);
        res.json({
            evolucao: [...dias.values()].sort((a,b)=>a.dia.localeCompare(b.dia)), categorias:[...categorias].map(([nome,faturamento])=>({nome,faturamento})),
            produtos: produtosOrdenados,
            resumo: {
                total_produtos: produtosOrdenados.length, comandas: comandas.size, abertas: operacao.abertas, ticket: comandas.size ? faturamento_geral/comandas.size : 0,
                faturamento_geral: faturamento_geral,
                lucro_geral: lucro_geral,
                margem_geral: margem_geral
            }
        });
    } catch (error) {
        console.error('Erro ao buscar análise de vendas:', error);
        res.status(500).json({ mensagem: 'Erro ao buscar análise de vendas', erro: error.message });
    }
}

module.exports = { getAnaliseVendas };