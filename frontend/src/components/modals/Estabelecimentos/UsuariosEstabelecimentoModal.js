import React, { useState, useEffect } from 'react';
import NovaSenha, { senhaValida } from '../../ui/NovaSenha';
import { Badge, Button, Card, DataTable, FormField, IconButton, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiPlus, FiTrash2, FiEdit2, FiX, FiUser } from 'react-icons/fi';

export default function UsuariosEstabelecimentoModal({ alterarSenha, editandoUsuarioId, emailUsuario, getPerfilCor, handleDeleteUsuario, handleSubmitUsuario, loading, modalUsuarios, mostrarFormUsuario, nomeUsuario, perfilUsuario, perfis, senhaUsuario, setAlterarSenha, setEditandoUsuarioId, setEmailUsuario, setModalUsuarios, setMostrarFormUsuario, setNomeUsuario, setPerfilUsuario, setSenhaUsuario, usuarios }) {
    const [confirmacao, setConfirmacao] = useState('');
    useEffect(() => { setConfirmacao(''); }, [editandoUsuarioId, mostrarFormUsuario, alterarSenha]);
    const invalida = (!editandoUsuarioId || alterarSenha) && !senhaValida(senhaUsuario, confirmacao);
    return (
        <Modal className="modal modal-large" onClose={() => { setModalUsuarios(null); setMostrarFormUsuario(false); }} >
                        <ModalHeader className="modal-header">
                            <h3>Usuários - {modalUsuarios.nome}</h3>
                            <ModalClose className="modal-close" onClick={() => { setModalUsuarios(null); setMostrarFormUsuario(false); }}>
                                    <FiX size={20} />
                                </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            {mostrarFormUsuario && (
                                <Card className="card" style={{ marginBottom: 16 }}>
                                    <h4>{editandoUsuarioId ? 'Editar Usuário' : 'Novo Usuário'}</h4>
                                    <ModalForm onSubmit={e => { e.preventDefault(); if (!invalida) handleSubmitUsuario(e); }}>
                                        <FormField className="form-group">
                                            <label>Nome</label>
                                            <input type="text" value={nomeUsuario} onChange={(e) => setNomeUsuario(e.target.value)} required placeholder="Nome do usuário" />
                                        </FormField>
                                        <FormField className="form-group">
                                            <label>Email</label>
                                            <input type="email" value={emailUsuario} onChange={(e) => setEmailUsuario(e.target.value)} required placeholder="email@exemplo.com" />
                                        </FormField>
                                        {!editandoUsuarioId ? (
                                            <FormField className="form-group">
                                                
                                                <NovaSenha id="estab-senha" senha={senhaUsuario} setSenha={setSenhaUsuario} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={loading}/>
                                            </FormField>
                                        ) : (
                                            <FormField className="form-group">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={alterarSenha}
                                                        onChange={(e) => {
                                                            setAlterarSenha(e.target.checked);
                                                            if (!e.target.checked) setSenhaUsuario('');
                                                        }}
                                                        style={{ width: 'auto' }}
                                                    />
                                                    <label style={{ margin: 0 }}>Alterar senha</label>
                                                </div>
                                                {alterarSenha && (
                                                    <NovaSenha id="estab-senha" senha={senhaUsuario} setSenha={setSenhaUsuario} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={loading}/>
                                                )}
                                            </FormField>
                                        )}
                                        <FormField className="form-group">
                                            <label>Perfil</label>
                                            <select value={perfilUsuario} onChange={(e) => setPerfilUsuario(e.target.value)}>
                                                {perfis.map(p => (
                                                    <option key={p.valor} value={p.valor}>{p.label}</option>
                                                ))}
                                            </select>
                                        </FormField>
                                        <div className="imp-form-actions">
                                            <Button type="button" className="btn btn-secondary" onClick={() => { setMostrarFormUsuario(false); setEditandoUsuarioId(null); setNomeUsuario(''); setEmailUsuario(''); setSenhaUsuario(''); setPerfilUsuario('atendente'); setAlterarSenha(false); }}>
                                                Cancelar
                                            </Button>
                                            <Button type="submit" className="btn btn-success" disabled={loading || !nomeUsuario.trim() || !emailUsuario.trim() || invalida}>
                                                {loading ? 'Salvando...' : (editandoUsuarioId ? 'Atualizar' : 'Cadastrar')}
                                            </Button>
                                </div>
                                    </ModalForm>
                                </Card>
                            )}

                            <DataTable className="table-responsive">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Nome</th>
                                            <th>Email</th>
                                            <th>Perfil</th>
                                            <th className="text-center">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {usuarios.map((user) => (
                                            <tr key={user.id}>
                                                <td><FiUser size={16} style={{ marginRight: 8 }} />{user.nome}</td>
                                                <td>{user.email}</td>
                                                <td><Badge className="badge" style={{ backgroundColor: getPerfilCor(user.perfil), color: 'white' }}>{user.perfil}</Badge></td>
                                                <td>
                                                    <div className="acoes">
                                                        <IconButton className="btn-icon btn-edit" onClick={() => { setEditandoUsuarioId(user.id); setNomeUsuario(user.nome); setEmailUsuario(user.email); setPerfilUsuario(user.perfil); setMostrarFormUsuario(true); setAlterarSenha(false); setSenhaUsuario(''); }} title="Editar">
                                                            <FiEdit2 size={16} />
                                                        </IconButton>
                                                        <IconButton className="btn-icon btn-delete" onClick={() => handleDeleteUsuario(user.id)} title="Excluir">
                                                            <FiTrash2 size={16} />
                                                        </IconButton>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {usuarios.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="text-center text-muted">
                                                    <FiUser size={32} />
                                                    <p>Nenhum usuário neste estabelecimento</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </DataTable>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={() => { setModalUsuarios(null); setMostrarFormUsuario(false); }}>Fechar</Button>
                            <Button className="btn btn-primary" disabled={loading || mostrarFormUsuario} onClick={() => { setMostrarFormUsuario(true); setEditandoUsuarioId(null); setNomeUsuario(''); setEmailUsuario(''); setSenhaUsuario(''); setPerfilUsuario('atendente'); setAlterarSenha(false); }}>
                                    <FiPlus size={16} /> Novo usuário
                                </Button>
                        </ModalFooter>
                    </Modal>
    );
}
