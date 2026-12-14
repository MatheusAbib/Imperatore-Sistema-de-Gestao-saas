const db = require('../config/database');

async function monitoramento(req, res) {
    res.set('Cache-Control', 'no-store');
    try {
        await db.query('SELECT 1');
    } catch (error) {
        return res.status(503).json({ banco: false, mensagem: 'Banco de dados indisponível' });
    }
    try {
        const [operacao] = await db.query(`SELECT e.id,e.nome,e.status,
            (SELECT COUNT(*) FROM comandas c WHERE c.estabelecimento_id=e.id AND c.status='aberta') AS abertas,
            (SELECT COUNT(*) FROM comandas c WHERE c.estabelecimento_id=e.id AND c.status='aberta' AND c.created_at <= DATE_SUB(NOW(), INTERVAL 2 HOUR)) AS antigas,
            (SELECT COUNT(*) FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE c.estabelecimento_id=e.id AND c.status='aberta' AND p.status IN ('pendente','preparo','pronto')) AS andamento,
            (SELECT COUNT(*) FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE c.estabelecimento_id=e.id AND c.status='aberta' AND p.status='pronto' AND p.updated_at <= DATE_SUB(NOW(), INTERVAL 5 MINUTE)) AS atrasados,
            (SELECT MAX(GREATEST(c.created_at,c.updated_at)) FROM comandas c WHERE c.estabelecimento_id=e.id) AS ultima_atividade
            FROM estabelecimentos e ORDER BY e.nome`);
        res.json({ banco: true, operacao, atualizado: new Date().toISOString() });
    } catch (error) {
        res.status(500).json({ banco: true, mensagem: 'Não foi possível consultar a operação' });
    }
}
module.exports = { monitoramento };
