require('dotenv').config();
const db=require('../src/config/database');
const campos={produtos:{descricao:'VARCHAR(1000) NULL',codigo_interno:'VARCHAR(80) NULL',disponivel_venda:'TINYINT(1) NOT NULL DEFAULT 1'},ingredientes:{categoria:'VARCHAR(100) NULL',estoque_minimo:'DECIMAL(15,4) NULL',armazenamento:'VARCHAR(500) NULL'},lotes:{custo_unitario:'DECIMAL(15,6) NULL',data_recebimento:'DATE NULL',fornecedor:'VARCHAR(150) NULL',observacoes:'VARCHAR(500) NULL'}};
async function main(){
 const [[info]]=await db.query('SELECT DATABASE() AS nome');
 if(info.nome!=='imperatore'||!['localhost','127.0.0.1','::1'].includes(process.env.DB_HOST))throw new Error('Execute somente no banco local imperatore');
 for(const [t,cols] of Object.entries(campos))for(const [c,tipo] of Object.entries(cols)){const [rows]=await db.query(`SHOW COLUMNS FROM ${t} LIKE ?`,[c]);if(!rows.length)await db.query(`ALTER TABLE ${t} ADD COLUMN ${c} ${tipo}`);}
 await db.query('UPDATE lotes l JOIN ingredientes i ON i.id=l.ingrediente_id AND i.estabelecimento_id=l.estabelecimento_id SET l.custo_unitario=i.custo_medio WHERE l.custo_unitario IS NULL');
 console.log('Migração concluída');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.end());
