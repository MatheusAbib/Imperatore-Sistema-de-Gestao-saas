require('dotenv').config();
const db = require('../src/config/database');
async function main() {
    const [[info]] = await db.query('SELECT DATABASE() AS nome');
    if (info.nome !== 'imperatore' || !['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST || 'localhost')) throw new Error('Execute somente no banco local imperatore');
    const [tipos] = await db.query("SHOW COLUMNS FROM produtos LIKE 'tipo_produto'");
    if (!tipos.length || !/^varchar\((1[6-9]|[2-9][0-9]|[0-9]{3,})\)$/i.test(tipos[0].Type)) throw new Error('Tipo de produto incompatível. Verifique a estrutura antes de continuar.');
    const [cols] = await db.query("SHOW COLUMNS FROM produtos LIKE 'custo_manual'");
    if (!cols.length) await db.query('ALTER TABLE produtos ADD COLUMN custo_manual DECIMAL(14,4) NULL DEFAULT NULL');
    console.log('Migração concluída.');
}
main().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => db.end());
