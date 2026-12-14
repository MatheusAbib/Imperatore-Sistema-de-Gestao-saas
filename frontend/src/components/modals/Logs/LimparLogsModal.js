import React, { useState } from 'react';
import { Button, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX, FiTrash2, FiAlertTriangle } from 'react-icons/fi';

export default function LimparLogsModal({ handleLimparLogs, setModalLimpar, isAdmin }) {
    const agora = new Date();
    const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
    const [modo, setModo] = useState('periodo');
    const [inicio, setInicio] = useState(hoje);
    const [fim, setFim] = useState(hoje);
    const [confirmacao, setConfirmacao] = useState('');
    const valido = modo === 'periodo' ? inicio && fim && inicio <= fim && fim <= hoje : modo === 'antigos' ? inicio && inicio <= hoje : confirmacao === 'EXCLUIR';
    const fechar = () => setModalLimpar(false);
    const limpar = () => {
        if (!valido) return;
        return handleLimparLogs(modo === 'periodo' ? { modo, data_inicio: inicio, data_fim: fim } : modo === 'antigos' ? { modo, data_inicio: inicio } : { modo, confirmacao });
    };
    return (
        <Modal className="modal" onClose={fechar}>
            <ModalHeader><h3>Limpar registros</h3><ModalClose onClick={fechar}><FiX size={20}/></ModalClose></ModalHeader>
            <ModalBody>
                <p className="ativ-clean-scope">{isAdmin ? 'A exclusão considera todos os estabelecimentos.' : 'A exclusão considera apenas seu estabelecimento.'} Os filtros da tabela não limitam esta operação.</p>
                <fieldset className="ativ-clean-options"><legend>Quais registros deseja remover?</legend>
                    {[['periodo', 'Registros de um período específico'], ['antigos', 'Registros anteriores a uma data'], ['todos', 'Todos os registros']].map(([valor, texto]) => <label key={valor} className="ativ-clean-option"><input type="radio" name="modo-limpeza" checked={modo === valor} onChange={() => { setModo(valor); setConfirmacao(''); }}/><span>{texto}</span></label>)}
                </fieldset>
                {modo !== 'todos' ? <div className="ativ-clean-dates"><label className="ativ-filter">{modo === 'periodo' ? 'Data inicial' : 'Anterior a'}<input type="date" value={inicio} max={hoje} onChange={e => setInicio(e.target.value)}/></label>{modo === 'periodo' && <label className="ativ-filter">Data final<input type="date" value={fim} min={inicio || undefined} max={hoje} onChange={e => setFim(e.target.value)}/></label>}</div> : <label className="ativ-filter">Digite EXCLUIR para confirmar<input value={confirmacao} onChange={e => setConfirmacao(e.target.value)} autoComplete="off" placeholder="EXCLUIR"/></label>}
                <div className="ativ-clean-warning"><FiAlertTriangle size={18}/><span>Os registros excluídos não poderão ser recuperados.</span></div>
            </ModalBody>
            <ModalFooter><Button className="btn btn-secondary" onClick={fechar}>Cancelar</Button><Button className="btn btn-danger" disabled={!valido} onClick={limpar}><FiTrash2 size={16}/> Limpar registros</Button></ModalFooter>
        </Modal>
    );
}
