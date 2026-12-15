require('dotenv').config();
const db = require('../src/config/database');

async function main() {
    const [[info]] = await db.query('SELECT DATABASE() AS nome');

    if (info.nome !== 'imperatore' || !['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)) {
        throw new Error('Execute somente no banco local imperatore');
    }

    const [colunas] = await db.query("SHOW COLUMNS FROM produtos LIKE 'arquivado_em'");

    if (!colunas.length) {
        await db.query('ALTER TABLE produtos ADD COLUMN arquivado_em DATETIME NULL DEFAULT NULL');
    }

    console.log('Migração de arquivamento concluída');
}

main()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.end());