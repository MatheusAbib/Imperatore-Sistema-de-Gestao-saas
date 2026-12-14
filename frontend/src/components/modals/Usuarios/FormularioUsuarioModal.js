import React, { useState } from 'react';
import NovaSenha, { senhaValida } from '../../ui/NovaSenha';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function FormularioUsuarioModal({ email, fecharModal, handleSubmit, loading, nome, perfil, perfis, senha, setEmail, setNome, setPerfil, setSenha }) {
    const [confirmacao, setConfirmacao] = useState('');
    return (
        <Modal className="modal" onClose={fecharModal} >
                        <ModalHeader className="modal-header">
                            <h3>Novo Usuário</h3>
                            <ModalClose className="modal-close" onClick={fecharModal}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={e => { e.preventDefault(); if (!(!senhaValida(senha, confirmacao))) handleSubmit(e); }}>
                                <FormField className="form-group">
                                    <label>Nome</label>
                                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite o nome completo" required />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Email</label>
                                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Digite o e-mail" required />
                                </FormField>
                                <NovaSenha id="usuario-senha" senha={senha} setSenha={setSenha} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={loading}/>
                                <FormField className="form-group">
                                    <label>Perfil</label>
                                    <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
                                        {perfis.map(p => (
                                            <option key={p.valor} value={p.valor}>{p.label}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={fecharModal}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !nome.trim() || !email.trim() || !senhaValida(senha, confirmacao)}>
                                        {loading ? 'Cadastrando...' : 'Cadastrar'}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
