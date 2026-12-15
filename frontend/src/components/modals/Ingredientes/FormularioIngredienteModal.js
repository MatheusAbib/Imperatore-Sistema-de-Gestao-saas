import { formatarDecimal } from '../../../utils/formatacao';
import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import OrientacaoCampo from '../../ui/OrientacaoCampo';
import { FiX } from 'react-icons/fi';

export default function FormularioIngredienteModal({ extras, setExtras, custoMedio, editandoId, fatorConversao, fecharModalEdicao, handleSubmit, loading, nome, setCustoMedio, setFatorConversao, setNome, setUnidade, setUnidadeUso, unidade, unidadeUso, unidades }) {
    const converter = (compra, uso) => {
        const fatores = {kg:1000,g:1,l:1000,ml:1};
        if(compra===uso) setFatorConversao(1);
        else if((['kg','g'].includes(compra)&&['kg','g'].includes(uso))||(['l','ml'].includes(compra)&&['l','ml'].includes(uso))) setFatorConversao(fatores[compra]/fatores[uso]);
        else setFatorConversao('');
    };
    return (
        <Modal className="modal" onClose={fecharModalEdicao} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Insumo' : 'Novo Insumo'}</h3>
                            <ModalClose className="modal-close" onClick={fecharModalEdicao}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={handleSubmit}>
                                <FormField className="form-group">
                                    <label>Nome</label>
                                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required placeholder="Ex: Pão Francês"/>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Unidade (como você compra)</label>
                                    <select value={unidade} onChange={e=>{setUnidade(e.target.value);converter(e.target.value,unidadeUso);}} required>
                                        {unidades.map(u => (
                                            <option key={u.valor} value={u.valor}>{u.label}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Custo da compra (R$)</label>
                                    <input type="number" step="0.01" min="0" required value={custoMedio} onChange={(e) => setCustoMedio(e.target.value)} placeholder="Ex: 30.00" />
                                </FormField>
                                <FormField className="form-group" style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16, backgroundColor: 'var(--bg-hover)' }}>
                                    <label style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                                        Conversão para uso na receita
                                    </label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                                        <div>
                                            <label style={{ fontSize: 13 }}>1 {unidade} equivale a</label>
                                            <input 
                                                type="number" 
                                                step="any" min="0.000001"
                                                value={fatorConversao} 
                                                onChange={(e) => setFatorConversao(e.target.value)} 
                                                placeholder="Ex: 5"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: 13 }}>Unidade de uso</label>
                                            <select 
                                                value={unidadeUso} 
                                                onChange={e=>{setUnidadeUso(e.target.value);converter(unidade,e.target.value);}}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border-color)' }}
                                            >
                                                {unidades.map(u => (
                                                    <option key={u.valor} value={u.valor}>{u.label}</option>
                                                ))}
                                            </select>
                                            
                                        </div>
                                    </div>
                                    <OrientacaoCampo titulo="Conversão de unidades">{Number(fatorConversao) > 0 ? `Cada 1 ${unidade} de compra equivale a ${formatarDecimal(Number(fatorConversao))} ${unidadeUso} de uso.` : 'Informe quanto rende uma unidade de compra na unidade utilizada na receita.'}</OrientacaoCampo>
                                    {custoMedio && fatorConversao && parseFloat(fatorConversao) > 0 && (
                                        <div style={{ marginTop: 12, color: 'var(--green)', fontWeight: 'bold' }}>
                                            Custo por unidade de uso: R$ {formatarDecimal((parseFloat(custoMedio) / parseFloat(fatorConversao)))}
                                        </div>
                                    )}
                                    {custoMedio && fatorConversao && parseFloat(fatorConversao) <= 0 && (
                                        <div style={{ marginTop: 12, color: 'var(--red)' }}>
                                            Fator de conversão deve ser maior que 0
                                        </div>
                                    )}
                                </FormField>
                                <details className="imp-extra"><summary>Informações complementares</summary><label>Categoria (opcional)<input placeholder="Ex: Laticínios" maxLength={100} value={extras.categoria} onChange={e=>setExtras({...extras,categoria:e.target.value})}/></label><label>Estoque mínimo ({unidade})<input type="number" min="0" step="any" value={extras.estoque_minimo} onChange={e=>setExtras({...extras,estoque_minimo:e.target.value})} placeholder="Ex: 5"/></label><label>Armazenamento (opcional)<textarea placeholder="Ex: Manter refrigerado" maxLength={500} value={extras.armazenamento} onChange={e=>setExtras({...extras,armazenamento:e.target.value})}/></label></details><div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={fecharModalEdicao}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !nome.trim() || !unidade || !(Number(fatorConversao) > 0) || Number(custoMedio) < 0}>
                                        {loading ? 'Salvando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
