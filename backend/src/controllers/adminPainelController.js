const db = require('../config/database');

async function painel(req, res, next) {
    const { inicio, fim, estabelecimento } = req.query;
    const dataValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
    if ((inicio && !dataValida(inicio)) || (fim && !dataValida(fim)) || (inicio && fim && inicio > fim) || (estabelecimento && !/^[1-9]\d*$/.test(estabelecimento))) return res.status(400).json({ mensagem: 'Filtros inválidos' });
    const scope = (col, date) => {
        const clauses = [], args = [];
        if (estabelecimento) { clauses.push(col + ' = ?'); args.push(estabelecimento); }
        if (date && inicio) { clauses.push(date + ' >= ?'); args.push(inicio); }
        if (date && fim) { clauses.push(date + ' < DATE_ADD(?, INTERVAL 1 DAY)'); args.push(fim); }
        return [clauses.length ? ' WHERE ' + clauses.join(' AND ') : '', args];
    };
    const query = async (sql, col, date, suffix = '') => { const [where, args] = scope(col, date); const [rows] = await db.execute(sql + where + suffix, args); return rows; };
    try {
        const start = Date.now();
        await db.query('SELECT 1');
        const latencia = Date.now() - start;
        const [estabs, usuarios, produtos, ingredientes, lotes, comandas, pedidos, evolucao, novos, operacao] = await Promise.all([
            query('SELECT id,nome,plano,status,created_at FROM estabelecimentos','id'),
            query('SELECT perfil AS name, COUNT(*) AS value FROM usuarios','estabelecimento_id',null,' GROUP BY perfil'),
            query('SELECT COUNT(*) AS total FROM produtos','estabelecimento_id'),
            query('SELECT COUNT(*) AS total FROM ingredientes','estabelecimento_id'),
            query('SELECT COUNT(*) AS total FROM lotes','estabelecimento_id'),
            query('SELECT COUNT(*) AS total FROM comandas','estabelecimento_id','created_at'),
            query('SELECT COUNT(*) AS total FROM pedidos p JOIN comandas c ON c.id=p.comanda_id','c.estabelecimento_id','p.created_at'),
            query("SELECT DATE_FORMAT(created_at,'%Y-%m-%d') AS dia, COUNT(*) AS total FROM comandas",'estabelecimento_id','created_at',' GROUP BY dia ORDER BY dia'),
            query('SELECT COUNT(*) AS total FROM usuarios','estabelecimento_id','created_at'),
            query("SELECT e.id,e.nome,e.status,e.plano,(SELECT COUNT(*) FROM usuarios u WHERE u.estabelecimento_id=e.id) AS usuarios,(SELECT COUNT(*) FROM produtos p WHERE p.estabelecimento_id=e.id) AS produtos,(SELECT COUNT(*) FROM ingredientes i WHERE i.estabelecimento_id=e.id) AS ingredientes,(SELECT COUNT(*) FROM lotes l WHERE l.estabelecimento_id=e.id) AS lotes,(SELECT COUNT(*) FROM comandas c WHERE c.estabelecimento_id=e.id AND c.status='aberta') AS abertas,(SELECT COUNT(*) FROM comandas c WHERE c.estabelecimento_id=e.id AND c.status='fechada') AS fechadas,(SELECT COUNT(*) FROM pedidos p JOIN comandas c ON c.id=p.comanda_id WHERE c.estabelecimento_id=e.id AND c.status='aberta' AND p.status IN ('pendente','preparo')) AS andamento,(SELECT MAX(GREATEST(created_at,updated_at)) FROM comandas c WHERE c.estabelecimento_id=e.id) AS ultima_atividade FROM estabelecimentos e",'e.id',null,' ORDER BY e.nome')
        ]);
        const ranking = await query('SELECT e.id,e.nome,COUNT(c.id) AS total FROM comandas c JOIN estabelecimentos e ON e.id=c.estabelecimento_id','c.estabelecimento_id','c.created_at',' GROUP BY e.id,e.nome ORDER BY total DESC LIMIT 10');
        const planos = Object.entries(estabs.reduce((a,e)=>(a[e.plano]=(a[e.plano]||0)+1,a),{})).map(([name,value])=>({name,value}));
        res.json({estabs,usuarios,planos,evolucao,ranking,operacao,latencia,stats:{estabelecimentos:estabs.length,usuarios:usuarios.reduce((a,u)=>a+Number(u.value),0),produtos:produtos[0].total,ingredientes:ingredientes[0].total,lotes:lotes[0].total,comandas:comandas[0].total,pedidos:pedidos[0].total,novos:novos[0].total}});
    } catch (error) { next(error); }
}
module.exports = { painel };
