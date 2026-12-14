import React from 'react';
import { FiX, FiCopy } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Button, Modal, ModalHeader, ModalClose, ModalBody, ModalFooter } from '../../ui';
export default function DetalhesAtividadeModal({ log, perfil, modulo, onClose }) {
    const data = new Date(log.created_at);
    const campos = [['Usuário',log.usuario_nome],['Perfil',perfil],['Data',data.toLocaleDateString('pt-BR')],['Horário',data.toLocaleTimeString('pt-BR')],['Estabelecimento',log.estabelecimento_nome],['Módulo',modulo],['Ação',log.acao],['Registro',log.id]];
    const copiar = async () => { try { await navigator.clipboard.writeText([...campos.map(([k,v]) => `${k}: ${v ?? '—'}`), `Descrição: ${log.descricao || '—'}`].join('\n')); toast.success('Detalhes copiados'); } catch { toast.error('Não foi possível copiar os detalhes'); } };
    return <Modal className="modal modal-large" onClose={onClose}><ModalHeader><h3>Detalhes da atividade</h3><ModalClose onClick={onClose}><FiX size={20}/></ModalClose></ModalHeader><ModalBody><div className="ativ-details">{campos.map(([k,v]) => <div key={k}><small>{k}</small><strong>{v ?? '—'}</strong></div>)}</div><div className="ativ-description"><h4>Descrição</h4><p>{log.descricao || 'Sem descrição registrada.'}</p></div></ModalBody><ModalFooter><Button className="btn btn-secondary" onClick={copiar}><FiCopy/> Copiar detalhes</Button><Button className="btn btn-primary" onClick={onClose}>Fechar</Button></ModalFooter></Modal>;
}
