ALTER TABLE comandas ADD COLUMN aberto_por INT NULL, ADD COLUMN aberto_por_nome VARCHAR(100) NULL, ADD COLUMN fechado_por INT NULL, ADD COLUMN fechado_por_nome VARCHAR(100) NULL;
ALTER TABLE pedidos ADD COLUMN criado_por_nome VARCHAR(100) NULL;
ALTER TABLE status_pedido ADD COLUMN criado_por_nome VARCHAR(100) NULL;
UPDATE pedidos p JOIN usuarios u ON u.id=p.criado_por SET p.criado_por_nome=u.nome WHERE p.criado_por_nome IS NULL;
UPDATE status_pedido s JOIN usuarios u ON u.id=s.criado_por SET s.criado_por_nome=u.nome WHERE s.criado_por_nome IS NULL;
ALTER TABLE pedidos DROP FOREIGN KEY pedidos_ibfk_3, MODIFY criado_por INT NULL, ADD CONSTRAINT pedidos_ibfk_3 FOREIGN KEY (criado_por) REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE status_pedido DROP FOREIGN KEY status_pedido_ibfk_2, MODIFY criado_por INT NULL, ADD CONSTRAINT status_pedido_ibfk_2 FOREIGN KEY (criado_por) REFERENCES usuarios(id) ON DELETE SET NULL;
