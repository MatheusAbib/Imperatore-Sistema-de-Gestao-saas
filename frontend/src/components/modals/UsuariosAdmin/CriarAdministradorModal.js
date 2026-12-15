import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { Button, FormField, Modal, ModalBody, ModalHeader, ModalClose } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import NovaSenha, { senhaValida } from '../../ui/NovaSenha';
import { adminService } from '../../../services/dominios';
import { toast } from 'react-toastify';

export default function CriarAdministradorModal({ onClose, onCriado }) {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [loading, setLoading] = useState(false);

    const valido = nome.trim() && email.trim() && senhaValida(senha, confirmacao);

    const salvar = async e => {
        e.preventDefault();
        if (!valido || loading) return;
        setLoading(true);
        try {
            await adminService.post('/admin/usuarios', {
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                senha,
                perfil: 'admin',
                estabelecimento_id: null
            });
            toast.success('Administrador cadastrado com sucesso');
            onCriado();
        } catch (error) {
            toast.error(error.response?.data?.mensagem || 'Não foi possível cadastrar o administrador');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal className="modal" onClose={() => !loading && onClose()}>
            <ModalHeader className="modal-header">
                <h3>Novo administrador</h3>
                <ModalClose className="modal-close" onClick={() => !loading && onClose()}>
                    <FiX size={20}/>
                </ModalClose>
            </ModalHeader>
            <ModalBody className="modal-body">
                <ModalForm onSubmit={salvar}>
                    <FormField className="form-group">
                        <label>Nome completo</label>
                        <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Digite o nome completo" disabled={loading} required/>
                    </FormField>
                    <FormField className="form-group">
                        <label>E-mail</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Digite o e-mail" disabled={loading} required/>
                    </FormField>
                    <FormField className="form-group">
                        <label>Perfil</label>
                        <input value="Administrador" disabled/>
                    </FormField>
                    <NovaSenha id="novo-admin-senha" senha={senha} setSenha={setSenha} confirmacao={confirmacao} setConfirmacao={setConfirmacao} disabled={loading}/>
                    <div className="imp-form-actions">
                        <Button type="button" className="btn btn-secondary" disabled={loading} onClick={onClose}>Cancelar</Button>
                        <Button type="submit" className="btn btn-success" disabled={loading || !valido}>{loading ? 'Cadastrando...' : 'Cadastrar'}</Button>
                    </div>
                </ModalForm>
            </ModalBody>
        </Modal>
    );
}