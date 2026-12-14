require('dotenv').config();
const db = require('../src/config/database');
async function main() {
    const [[col]] = await db.query("SHOW COLUMNS FROM estabelecimentos LIKE 'id'");
    if (!col || !/^(?:int|bigint|smallint)(?:\(\d+\))?(?: unsigned)?$/i.test(col.Type)) throw new Error('Tipo de ID não suportado');
    await db.query(`CREATE TABLE IF NOT EXISTS estabelecimento_proprietarios (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, estabelecimento_id ${col.Type} NOT NULL, nome VARCHAR(255) NULL, cpf VARCHAR(32) NULL, UNIQUE KEY uq_est_cpf (estabelecimento_id,cpf), CONSTRAINT fk_est_proprietarios FOREIGN KEY (estabelecimento_id) REFERENCES estabelecimentos(id) ON DELETE CASCADE) ENGINE=InnoDB`);
    await db.query("INSERT INTO estabelecimento_proprietarios (estabelecimento_id,nome,cpf) SELECT e.id,e.nome_dono,NULLIF(REPLACE(REPLACE(REPLACE(TRIM(e.cpf_dono),'.',''),'-',''),' ',''),'') FROM estabelecimentos e WHERE (NULLIF(TRIM(e.nome_dono),'') IS NOT NULL OR NULLIF(TRIM(e.cpf_dono),'') IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM estabelecimento_proprietarios p WHERE p.estabelecimento_id=e.id)");
    console.log('Migração concluída');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>db.end());

