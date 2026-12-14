import React, { useState } from 'react';
import NovaSenha, { senhaValida } from '../../ui/NovaSenha';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function EditarUsuarioAdminModal({ alterarSenha, email, handleSubmitEdicao, loading, nome, perfil, perfis, senha, setAlterarSenha, setEmail, setModalEdicao, setNome, setPerfil, setSenha }) {
    const [confirmacao, setConfirmacao] = useState('');
    return (
        <Modal className="modal" onClose={() => setModalEdicao(null)} >
                        <ModalHeader className="modal-header">
                            <h3>Editar Usuário</h3>
                            <ModalClose className="modal-close" onClick={() => setModalEdicao(null)}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={e => { e.preventDefault(); if (!(alterarSenha && !senhaValida(senha, confirmacao))) handleSubmitEdicao(e); }}>
                                <FormField className="form-group">
                                    <label>Nome</label>
                                    <input type="text" value={nome} placeholder="Digite o nome completo" onChange={(e) => setNome(e.target.value)} required />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Email</label>
                                    <input type="email" value={email} placeholder="Digite o e-mail" onChange={(e) => setEmail(e.target.value)} required />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Perfil</label>
                                    <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
                                        {perfis.map(p => (
                                            <option key={p.valor} value={p.valor}>{p.label}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField className="form-group">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                        <input
                                            type="checkbox"
                                            checked={alterarSenha}
                                            onChange={(e) => {
                                                setAlterarSenha(e.target.checked);
                                                if (!e.target.checked) { setSenha(''); setConfirmacao(''); }
                                            }}
                                            style={{ width: 'auto' }}
                                        />
                                        <label style={{ margin: 0 }}>Alterar senha</label>
                                    </div>
                                    {alterarSenha && (
                                        <NovaSenha id="usuario-senha" senha={senha} setSenha={setSenha} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={loading}/>
                                    )}
                                </FormField>
                                <div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={() => setModalEdicao(null)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !nome.trim() || !email.trim() || (alterarSenha && !senhaValida(senha, confirmacao))}>
                                        {loading ? 'Salvando...' : 'Atualizar'}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
