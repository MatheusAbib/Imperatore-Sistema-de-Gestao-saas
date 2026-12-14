import { SkeletonCard, SkeletonTable, SkeletonGroup } from '../../ui/Skeleton';
import React from 'react';
import { Button, DataTable, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX, FiCalendar, FiCheckCircle, FiShoppingBag, FiDollarSign } from 'react-icons/fi';

const moeda = valor => Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const quantidade = valor => Number(valor || 0).toLocaleString('pt-BR', { maximumFractionDigits: 3 });

export default function DetalhesComandaModal({ carregandoDetalhes, detalhes, fecharModal, formatarData }) {
    const comanda = detalhes?.comanda;
    const itens = detalhes?.itens || [];
    return (
        <Modal className="modal modal-large" onClose={fecharModal}>
            <ModalHeader className="modal-header">
                <h3>Detalhes da comanda</h3>
                <ModalClose className="modal-close" onClick={fecharModal}><FiX size={20} /></ModalClose>
            </ModalHeader>
            <ModalBody className="modal-body">
                {carregandoDetalhes ? (
                    <div className="imp-sk-stack" role="status" aria-label="Carregando detalhes"><SkeletonCard kind="detail"/><SkeletonGroup count={2}/><SkeletonTable columns={4} rows={4}/></div>
                ) : comanda ? (
                    <div className="dc-detalhes">
                        <section className="dc-resumo">
                            <div className="dc-identificacao">
                                <div><h4>Mesa {comanda.numero_mesa}</h4><p>{comanda.nome_cliente || 'Cliente não informado'}</p></div>
                                <span className="dc-status"><FiCheckCircle /> Finalizada</span>
                            </div>
                            <div className="dc-data"><FiCalendar /> {formatarData(comanda.updated_at)}</div><small className="op-meta">Aberta por {comanda.aberto_por_nome || 'Não registrado'} · Fechada por {comanda.fechado_por_nome || 'Não registrado'}</small>
                        </section>
                        <div className="dc-indicadores">
                            <div className="dc-indicador"><div><span>Total de itens</span><FiShoppingBag /></div><strong>{quantidade(comanda.total_itens)}</strong></div>
                            <div className="dc-indicador dc-valor"><div><span>Valor total</span><FiDollarSign /></div><strong>{moeda(comanda.valor_total ?? comanda.total)}</strong></div>
                        </div>
                        <section className="dc-itens">
                            <h4>Itens da comanda</h4>
                            <DataTable className="table-responsive">
                                <table>
                                    <thead><tr><th>Produto</th><th>Qtd.</th><th>Unitário</th><th>Subtotal</th></tr></thead>
                                    <tbody>
                                        {itens.map(item => (
                                            <tr key={item.id}>
                                                <td><strong>{item.produto_nome}</strong><small>Adicionado por {item.criado_por_nome || 'Não registrado'}</small><small>Preparo: {item.preparo_por_nome || 'Não registrado'} · Pronto: {item.pronto_por_nome || 'Não registrado'} · Entrega: {item.entregue_por_nome || 'Não registrado'}</small>{item.categoria && <small>{item.categoria}</small>}{item.observacao && <small className="dc-observacao">Obs.: {item.observacao}</small>}</td>
                                                <td>{quantidade(item.quantidade)}</td>
                                                <td>{moeda(item.preco_unitario)}</td>
                                                <td><strong>{moeda(item.quantidade * item.preco_unitario)}</strong></td>
                                            </tr>
                                        ))}
                                        {!itens.length && <tr><td colSpan={4} className="text-center text-muted">Nenhum item encontrado</td></tr>}
                                    </tbody>
                                </table>
                            </DataTable>
                        </section>
                    </div>
                ) : <p>Não foi possível carregar os detalhes.</p>}
            </ModalBody>
            <ModalFooter className="modal-footer"><Button className="btn btn-secondary" onClick={fecharModal}>Fechar</Button></ModalFooter>
        </Modal>
    );
}
