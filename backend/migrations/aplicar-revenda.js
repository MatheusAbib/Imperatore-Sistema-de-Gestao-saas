require('dotenv').config();
const db = require('../src/config/database');
async function main() {
 const [[info]] = await db.query('SELECT DATABASE() AS nome');
 if (info.nome !== 'imperatore' || !['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST)) throw new Error('Execute somente no banco local imperatore');
 const [cols] = await db.query("SHOW COLUMNS FROM produtos LIKE 'tipo_produto'");
 if (!cols.length) await db.query("ALTER TABLE produtos ADD COLUMN tipo_produto VARCHAR(16) NOT NULL DEFAULT 'preparado'");
 console.log('Migração concluída');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.end());
