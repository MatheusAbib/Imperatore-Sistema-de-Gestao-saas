import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function NovoLoteModal({ dataCompra, dataValidade, handleIngredienteChange, handleSubmit, ingredienteId, ingredientes, loading, loteNome, quantidade, setDataCompra, setDataValidade, setLoteNome, setModalNovoLote, setQuantidade, unidadeSelecionada }) {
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
                                    <label>Ingrediente *</label>
                                    <select value={ingredienteId} onChange={handleIngredienteChange} required>
                                        <option value="">Selecione um ingrediente</option>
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
                                            {unidadeSelecionada || '?'}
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
                                    <label>Identificador do Lote (opcional)</label>
                                    <input type="text" value={loteNome} onChange={(e) => setLoteNome(e.target.value)} placeholder="Ex: LOTE001, Fornecedor X" />
                                </FormField>
                                <div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={() => {
                                        setModalNovoLote(false);
                                        setDataCompra('');
                                    }}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !ingredienteId || !(Number(quantidade) > 0) || !dataValidade}>
                                        {loading ? 'Registrando...' : 'Registrar Lote'}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
