require('dotenv').config();

const mysql = require('mysql2/promise');

async function executar() {
    const host = process.env.DB_HOST || 'localhost';
    const database = process.env.DB_NAME;

    if (!['localhost', '127.0.0.1', '::1'].includes(host) || database !== 'imperatore') {
        throw new Error('Migração permitida somente no banco local imperatore.');
    }

    const conexao = await mysql.createConnection({
        host,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database
    });

    try {
        const [colunas] = await conexao.query(
            'SHOW COLUMNS FROM ingredientes LIKE ?',
            ['arquivado_em']
        );

        if (!colunas.length) {
            await conexao.query(
                'ALTER TABLE ingredientes ADD COLUMN arquivado_em DATETIME DEFAULT NULL'
            );
        }

        console.log('Migração de insumos concluída.');
    } finally {
        await conexao.end();
    }
}

executar().catch(erro => {
    console.error(erro.message);
    process.exitCode = 1;
});