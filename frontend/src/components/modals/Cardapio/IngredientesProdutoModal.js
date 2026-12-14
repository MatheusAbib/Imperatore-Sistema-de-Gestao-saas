import { Skeleton } from '../../ui/Skeleton';
import React from 'react';
import { Badge, Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX } from 'react-icons/fi';

export default function IngredientesProdutoModal({ carregandoIngredientes, fecharModal, ingredientes, produtoSelecionado }) {
    return (
        <Modal className="modal" onClose={fecharModal} >
                        <ModalHeader className="modal-header">
                            <h3>{produtoSelecionado?.nome}</h3>
                            <ModalClose className="modal-close" onClick={fecharModal}>
                                <FiX size={24} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            {produtoSelecionado?.categoria && (
                                <Badge className="badge" style={{ display: 'inline-block', marginBottom: 12 }}>
                                    {produtoSelecionado.categoria}
                                </Badge>
                            )}
                            <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--green-hover)', marginBottom: 16 }}>
                                Preço: R$ {parseFloat(produtoSelecionado?.preco_venda || 0).toFixed(2)}
                            </p>
                            
                            <div style={{ marginTop: 20 }}>
                                <h4 style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid var(--border-color)' }}>
                                    Ingredientes
                                </h4>
                                {carregandoIngredientes ? (
                                    <div className="skeleton-container">
                                        <Skeleton height={30}/>
                                        <Skeleton height={30}/>
                                        <Skeleton height={30}/>
                                    </div>
                                ) : ingredientes.length > 0 ? (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {ingredientes.map(ing => (
                                            <li key={ing.id} style={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'center', 
                                                padding: '10px 0', 
                                                borderBottom: '1px solid var(--border-color)'
                                            }}>
                                                <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{ing.nome}</span>
                                                <span style={{ 
                                                    color: 'var(--text-muted)', 
                                                    fontSize: 14, 
                                                    background: 'var(--bg-hover)', 
                                                    padding: '2px 10px', 
                                                    borderRadius: 12 
                                                }}>
                                                    {ing.quantidade} {ing.unidade_uso || ing.unidade}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted">Este produto não possui ingredientes cadastrados.</p>
                                )}
                            </div>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={fecharModal}>
                                Fechar
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}
