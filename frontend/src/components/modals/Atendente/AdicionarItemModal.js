import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiPlus, FiX } from 'react-icons/fi';

export default function AdicionarItemModal({ confirmarAdicionarItem, fecharModal, loadingAcao, observacao, produtoSelecionado, quantidade, setObservacao, setQuantidade }) {
    return (
        <Modal className="modal" onClose={fecharModal} >
                        <ModalHeader className="modal-header">
                            <h3>
                                {produtoSelecionado.nome}
                            </h3>
                            <ModalClose className="modal-close" onClick={fecharModal}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <p className="produto-preco-modal">
                                Preço: R$ {parseFloat(produtoSelecionado.preco_venda).toFixed(2)}
                            </p>
                            
                            <FormField className="form-group">
                                <label>Quantidade</label>
                                <input
                                    type="number"
                                    step="1"
                                    value={quantidade} placeholder="Informe a quantidade"
                                    onChange={(e) => setQuantidade(e.target.value)}
                                    min="1"
                                    autoFocus
                                />
                            </FormField>

                            <FormField className="form-group">
                                <label>Observação (opcional)</label>
                                <textarea
                                    value={observacao}
                                    onChange={(e) => setObservacao(e.target.value)}
                                    placeholder="Ex: sem cebola, bem passado..."
                                    rows={2}
                                />
                            </FormField>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={fecharModal}>Cancelar</Button>
                            <Button className="btn btn-success" onClick={confirmarAdicionarItem} disabled={loadingAcao || !Number.isInteger(Number(quantidade)) || !(Number(quantidade) > 0)}>
                                <FiPlus size={16} />
                                Adicionar
                            </Button>
                        </ModalFooter>
                    </Modal>
    );
}
