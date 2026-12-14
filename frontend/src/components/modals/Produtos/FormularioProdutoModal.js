import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function FormularioProdutoModal({ categoria, categoriasExistentes, editandoId, fecharModalEdicao, handleSubmit, loading, nome, precoVenda, setCategoria, setNome, setPrecoVenda }) {
    return (
        <Modal className="modal" onClose={fecharModalEdicao} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Produto' : 'Novo Produto'}</h3>
                            <ModalClose className="modal-close" onClick={fecharModalEdicao}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={handleSubmit}>
                                <FormField className="form-group">
                                    <label>Nome</label>
                                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required placeholder="Ex: Risoto de Camarão" />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Preço de Venda (R$)</label>
                                    <input type="number" step="0.01" value={precoVenda} onChange={(e) => setPrecoVenda(e.target.value)} required placeholder="Ex: 20.00" />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Categoria</label>
                                    <input
                                        type="text"
                                        list="categoriasList"
                                        value={categoria}
                                        onChange={(e) => setCategoria(e.target.value)}
                                        placeholder="Digite ou selecione uma categoria"
                                    />
                                    <datalist id="categoriasList">
                                        {categoriasExistentes.map((cat, index) => (
                                            <option key={index} value={cat} />
                                        ))}
                                    </datalist>
                                </FormField>
                                <div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={fecharModalEdicao}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !nome.trim() || precoVenda === "" || Number(precoVenda) < 0}>
                                        {loading ? 'Salvando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
