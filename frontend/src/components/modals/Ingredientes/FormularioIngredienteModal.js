import { formatarDecimal } from '../../../utils/formatacao';
import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function FormularioIngredienteModal({ custoMedio, editandoId, fatorConversao, fecharModalEdicao, handleSubmit, loading, nome, setCustoMedio, setFatorConversao, setNome, setUnidade, setUnidadeUso, unidade, unidadeUso, unidades }) {
    return (
        <Modal className="modal" onClose={fecharModalEdicao} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Ingrediente' : 'Novo Ingrediente'}</h3>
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
                                    <select value={unidade} onChange={(e) => setUnidade(e.target.value)} required>
                                        {unidades.map(u => (
                                            <option key={u.valor} value={u.valor}>{u.label}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Custo da compra (R$)</label>
                                    <input type="number" step="0.01" value={custoMedio} onChange={(e) => setCustoMedio(e.target.value)} placeholder="Ex: 30.00" />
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
                                                step="0.01" 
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
                                                onChange={(e) => setUnidadeUso(e.target.value)}
                                                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border-color)' }}
                                            >
                                                {unidades.map(u => (
                                                    <option key={u.valor} value={u.valor}>{u.label}</option>
                                                ))}
                                            </select>
                                            <small style={{ color: 'var(--text-muted)' }}>Como você usa na receita</small>
                                        </div>
                                    </div>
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
                                <div className="imp-form-actions">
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
