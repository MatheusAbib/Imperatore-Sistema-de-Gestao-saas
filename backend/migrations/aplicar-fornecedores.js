const db = require('../src/config/database');
async function main() {
 await db.query(`CREATE TABLE IF NOT EXISTS fornecedores (id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, estabelecimento_id INT NOT NULL, nome VARCHAR(150) NOT NULL, documento VARCHAR(30), telefone VARCHAR(30), email VARCHAR(150), observacoes VARCHAR(500), arquivado_em DATETIME NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, KEY (estabelecimento_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
 const [cols] = await db.query("SHOW COLUMNS FROM lotes LIKE 'fornecedor_id'");
 if (!cols.length) await db.query('ALTER TABLE lotes ADD fornecedor_id INT NULL, ADD INDEX (fornecedor_id)');
 console.log('Migracao de fornecedores concluida');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>db.end());
