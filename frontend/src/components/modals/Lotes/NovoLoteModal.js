import React, { useEffect, useState } from 'react';
import { fornecedoresService } from '../../../services/dominios';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import OrientacaoCampo from '../../ui/OrientacaoCampo';
import { FiX } from 'react-icons/fi';

export default function NovoLoteModal({ extras, setExtras, dataCompra, dataValidade, handleIngredienteChange, handleSubmit, ingredienteId, ingredientes, loading, loteNome, quantidade, setDataCompra, setDataValidade, setLoteNome, setModalNovoLote, setQuantidade, unidadeSelecionada }) {
    const [fornecedores,setFornecedores]=useState([]);
    const [erro,setErro]=useState(false);
    useEffect(()=>{let ativo=true;fornecedoresService.get('/fornecedores').then(r=>{if(ativo)setFornecedores(r.data.filter(f=>!f.arquivado_em));}).catch(()=>{if(ativo)setErro(true);});return()=>{ativo=false;};},[]);
    return (
        <Modal className="modal" onClose={() => {
                                setModalNovoLote(false);
                                setDataCompra('');
                            }} >
                        <ModalHeader className="modal-header">
                            <h3>Registrar Novo Lote</h3>
                            <ModalClose className="modal-close" onClick={() => {
                                setModalNovoLote(false);
                                setDataCompra('');
                            }}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={handleSubmit}>
                                <FormField className="form-group">
                                    <label>Insumo (opcional)</label>
                                    <select value={ingredienteId || ''} onChange={handleIngredienteChange}>
                                        <option value="">Cadastrar como lote independente</option>
                                        {ingredientes.map(ing => (
                                            <option key={ing.id} value={ing.id}>{ing.nome} ({ing.unidade})</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Quantidade *</label>
                                    <div className="quantidade-wrapper">
                                        <input 
                                            type="number" 
                                            step="0.01" 
                                            value={quantidade} 
                                            onChange={(e) => setQuantidade(e.target.value)} 
                                            required 
                                            placeholder="Digite a quantidade"
                                        />
                                        <span className="unidade-badge">
                                            {unidadeSelecionada || 'un'}
                                        </span>
                                    </div>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Data de Compra (opcional)</label>
                                    <input type="date" value={dataCompra} onChange={(e) => setDataCompra(e.target.value)} />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Data de Validade *</label>
                                    <input type="date" value={dataValidade} onChange={(e) => setDataValidade(e.target.value)} required />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Identificador do Lote *</label>
                                    <input type="text" value={loteNome} onChange={(e) => setLoteNome(e.target.value)} required placeholder="Ex: LOTE001" />
                                </FormField>
                                <FormField><label>Custo por {unidadeSelecionada || 'unidade'} (R$)</label><input type="number" min="0" step="any" required placeholder="Ex: 15.90" value={extras.custo_unitario ?? ''} onChange={e=>setExtras({...extras,custo_unitario:e.target.value})}/><OrientacaoCampo titulo="Custo de aquisição">O valor pode ser sugerido pelo cadastro do insumo. Ajuste conforme o custo real deste lote.</OrientacaoCampo></FormField><details className="imp-extra"><summary>Informações complementares</summary><label>Data de recebimento<input type="date" value={extras.data_recebimento || ''} onChange={e=>setExtras({...extras,data_recebimento:e.target.value})}/></label><label>Fornecedor<select value={extras.fornecedor_id || ''} onChange={e=>setExtras({...extras,fornecedor_id:e.target.value,fornecedor:''})}><option value="">Sem fornecedor vinculado</option>{fornecedores.map(f=><option key={f.id} value={f.id}>{f.nome}</option>)}</select>{erro && <small>Não foi possível carregar fornecedores.</small>}</label><label>Observações<textarea placeholder="Ex: Informações sobre o recebimento" maxLength={500} value={extras.observacoes || ''} onChange={e=>setExtras({...extras,observacoes:e.target.value})}/></label></details><div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={() => {
                                        setModalNovoLote(false);
                                        setDataCompra('');
                                    }}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !(Number(quantidade) > 0) || !dataValidade || !String(loteNome ?? "").trim() || extras.custo_unitario === "" || extras.custo_unitario == null || Number(extras.custo_unitario) < 0}>
                                        {loading ? 'Registrando...' : 'Registrar Lote'}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
