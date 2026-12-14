const db = require('../src/config/database');
const fs = require('fs');
const path = require('path');
(async () => {
    const [rows] = await db.query('SELECT DATABASE() AS banco');
    if (rows[0].banco !== 'imperatore' || !['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST)) throw new Error('Execute somente no banco local imperatore');
    const sql = fs.readFileSync(path.join(__dirname, '20261214-responsaveis.sql'), 'utf8');
    for (const comando of sql.split(';').map(s => s.trim()).filter(Boolean)) await db.query(comando);
    console.log('Migração concluída');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.end());
