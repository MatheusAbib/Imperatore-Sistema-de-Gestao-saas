import '../../../assets/css/DetalhesCatalogo.css';
import React, { useState } from 'react';
import { FiX, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter, ModalClose } from '../../ui';
import { ConsultaVinculos } from '../Estoque/ConsultaVinculosModal';
import { formatarDecimal } from '../../../utils/formatacao';
import '../../../assets/css/DetalhesRegistros.css';

export default function DetalhesIngredienteModal({ ingrediente, onLote, onProduto, onClose, onEditar, onExcluir }) {
    const [aba, setAba] = useState('geral');
    const fator = Number(ingrediente.fator_conversao) || 1;
    const custo = Number(ingrediente.custo_medio) || 0;
    const campos = [['Unidade de compra', ingrediente.unidade], ['Unidade de uso', ingrediente.unidade_uso || ingrediente.unidade], ['Fator de conversão', formatarDecimal(fator)], ['Custo de compra', `R$ ${formatarDecimal(custo)}`], ['Custo por unidade de uso', `R$ ${formatarDecimal(custo/fator)}`]];
    return <Modal className="modal modal-large imp-catalog-detail" onClose={onClose}>
        <ModalHeader><h3>Detalhes do ingrediente</h3><ModalClose onClick={onClose}><FiX size={20}/></ModalClose></ModalHeader>
        <ModalBody><h4 className="imp-catalog-name">{ingrediente.nome}</h4>
            <div className="imp-catalog-tabs" aria-label="Detalhes do ingrediente">{[['geral','Informações gerais'],['estoque','Estoque e lotes'],['produtos','Produtos vinculados']].map(([id,label]) => <button key={id} type="button" aria-pressed={aba === id} className={aba === id ? 'active' : ''} onClick={()=>setAba(id)}>{label}</button>)}</div>
            {aba === 'geral' ? <div className="imp-catalog-fields">{campos.map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div> : <ConsultaVinculos key={aba} ingrediente={ingrediente} modo={aba} onLote={onLote} onProduto={onProduto}/>}
        </ModalBody>
        <ModalFooter><Button className="btn btn-danger imp-detail-delete" onClick={onExcluir}><FiTrash2 size={16}/>Excluir</Button><Button className="btn btn-primary" onClick={onEditar}><FiEdit2 size={16}/>Editar</Button></ModalFooter>
    </Modal>;
}
