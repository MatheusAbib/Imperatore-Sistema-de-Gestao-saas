import React from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX, FiTrash2 } from 'react-icons/fi';

export default function AdicionarItensModal({ itens, setItens, loading, fechar, confirmar }) {
    const moeda = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const editar = (chave, campo, valor) => setItens(prev => prev.map(p => p.chave === chave ? { ...p, [campo]: valor } : p));
    const total = itens.reduce((s,p) => s + Number(p.preco_venda) * (Number(p.quantidade) || 0), 0);
    return <Modal className="modal modal-large" onClose={() => !loading && fechar()}>
        <ModalHeader className="modal-header"><h3>Revisar pedidos</h3><ModalClose className="modal-close" disabled={loading} onClick={fechar}><FiX size={20}/></ModalClose></ModalHeader>
        <ModalBody className="modal-body"><div className="ca-revisao">{itens.map(p => <section key={p.chave} className="ca-revisao-item">
            <div className="ca-titulo"><strong>{p.nome}</strong><span>{moeda(p.preco_venda)}</span></div>
            <div className="ca-revisao-campos"><div className="form-group"><label htmlFor={`q-${p.chave}`}>Quantidade</label><input id={`q-${p.chave}`} type="number" min="1" step="1" value={p.quantidade} disabled={loading} onChange={e => editar(p.chave,'quantidade',e.target.value)}/></div><div className="form-group"><label htmlFor={`o-${p.chave}`}>Observação (opcional)</label><input id={`o-${p.chave}`} value={p.observacao} disabled={loading} placeholder="Ex.: sem cebola" onChange={e => editar(p.chave,'observacao',e.target.value)}/></div></div>
            <div className="ca-titulo" style={{ justifyContent: "flex-end" }}><Button className="btn btn-danger" disabled={loading} onClick={() => setItens(prev => prev.filter(i => i.chave !== p.chave))}><FiTrash2 size={14}/> Remover</Button></div>
        </section>)}<div className="comanda-total-footer ca-titulo"><span>Total dos pedidos</span><strong>{moeda(total)}</strong></div></div></ModalBody>
        <ModalFooter className="modal-footer"><Button className="btn btn-secondary" disabled={loading} onClick={fechar}>Voltar</Button><Button className="btn btn-success" disabled={loading || !itens.length || itens.length > 100 || itens.some(p => !Number.isSafeInteger(Number(p.quantidade)) || Number(p.quantidade) < 1)} onClick={confirmar}>{loading ? 'Adicionando...' : 'Adicionar pedidos'}</Button></ModalFooter>
    </Modal>;
}
