const db = require('../src/config/database');
async function aplicar() {
    const [cols] = await db.query("SHOW COLUMNS FROM usuarios LIKE 'sessao_versao'");
    if (!cols.length) await db.query('ALTER TABLE usuarios ADD COLUMN sessao_versao INT UNSIGNED NOT NULL DEFAULT 0');
    await db.query(`CREATE TABLE IF NOT EXISTS recuperacao_senha (token_hash CHAR(64) PRIMARY KEY, usuario_id INT NOT NULL, senha_snapshot VARCHAR(255) NOT NULL, email_snapshot VARCHAR(255) NOT NULL, expira DATETIME NOT NULL, INDEX (usuario_id)) ENGINE=InnoDB`);
    await db.query(`CREATE TABLE IF NOT EXISTS recuperacao_limites (chave CHAR(64) PRIMARY KEY, janela BIGINT NOT NULL, total INT NOT NULL) ENGINE=InnoDB`);
    console.log('Migração concluída');
}
aplicar().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => db.end());
