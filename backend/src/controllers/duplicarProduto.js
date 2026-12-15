const db=require('../config/database');
module.exports=async(req,res,next)=>{
 const c=await db.getConnection();
 try{
 await c.beginTransaction();
 const tenant=req.usuario.estabelecimento_id;
 const [rows]=await c.execute('SELECT * FROM produtos WHERE id=? AND estabelecimento_id=? AND arquivado_em IS NULL FOR UPDATE',[req.params.id,tenant]);
 if(!rows.length){await c.rollback();return res.status(404).json({mensagem:'Produto não encontrado'});}
 const p=rows[0];
 const [result]=await c.execute('INSERT INTO produtos (nome,preco_venda,categoria,estabelecimento_id,descricao,codigo_interno,disponivel_venda,tipo_produto,custo_manual) VALUES (?,?,?,?,?,?,?,?,?)',[String(p.nome).slice(0,85)+' (cópia)',p.preco_venda,p.categoria,tenant,p.descricao||'', '',0,p.tipo_produto,p.custo_manual ?? null]);
 await c.execute('INSERT INTO produto_ingredientes (produto_id,ingrediente_id,quantidade) SELECT ?,pi.ingrediente_id,pi.quantidade FROM produto_ingredientes pi JOIN ingredientes i ON i.id=pi.ingrediente_id WHERE pi.produto_id=? AND i.estabelecimento_id=?',[result.insertId,p.id,tenant]);
 await c.commit();res.status(201).json({id:result.insertId});
 }catch(e){await c.rollback();next(e);}finally{c.release();}
};
