import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX } from 'react-icons/fi';

export default function FormularioEstabelecimentoModal({ cep, cnpj, cpfDono, dataAbertura, editandoId, endereco, estado, estados, fecharModal, formatarCEP, formatarCNPJ, formatarCPF, formatarTelefone, handleSubmit, loading, nome, nomeDono, numero, observacoes, plano, setCep, setCnpj, setCpfDono, setDataAbertura, setEndereco, setEstado, setNome, setNomeDono, setNumero, setObservacoes, setPlano, setTelefone, telefone }) {
    return (
        <Modal className="modal modal-large" onClose={fecharModal} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Estabelecimento' : 'Novo Estabelecimento'}</h3>
                            <ModalClose className="modal-close" onClick={fecharModal}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body-estabelecimento">
                            <ModalForm onSubmit={handleSubmit}>
                                <div className="ae-form-grid">
                                    <FormField className="form-group">
                                        <label>Nome *</label>
                                        <input type="text" value={nome ?? ''} onChange={(e) => setNome(e.target.value)} required placeholder="Nome do estabelecimento" />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>CNPJ</label>
                                        <input type="text" value={cnpj} onChange={(e) => setCnpj(formatarCNPJ(e.target.value))} placeholder="00.000.000/0001-00" maxLength={18} />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Endereço</label>
                                        <input type="text" value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Rua, Av..." />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Número</label>
                                        <input type="text" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="123" />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>CEP</label>
                                        <input type="text" value={cep} onChange={(e) => setCep(formatarCEP(e.target.value))} placeholder="00000-000" maxLength={9} />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Estado</label>
                                        <select value={estado} onChange={(e) => setEstado(e.target.value)}>
                                            <option value="">Selecione</option>
                                            {estados.map(uf => (
                                                <option key={uf} value={uf}>{uf}</option>
                                            ))}
                                        </select>
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Telefone</label>
                                        <input type="text" value={telefone} onChange={(e) => setTelefone(formatarTelefone(e.target.value))} placeholder="(00) 00000-0000" maxLength={15} />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Data de Abertura</label>
                                        <input type="date" value={dataAbertura} onChange={(e) => setDataAbertura(e.target.value)} />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>Nome do Dono</label>
                                        <input type="text" value={nomeDono} onChange={(e) => setNomeDono(e.target.value)} placeholder="Nome do proprietário" />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>CPF do Dono</label>
                                        <input type="text" value={cpfDono} onChange={(e) => setCpfDono(formatarCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} />
                                    </FormField>
                                </div>
                                <FormField className="form-group">
                                    <label>Plano</label>
                                    <select value={plano} onChange={(e) => setPlano(e.target.value)}>
                                        <option value="gratis">Grátis</option>
                                        <option value="basico">Básico</option>
                                        <option value="profissional">Profissional</option>
                                    </select>
                                </FormField>
                                <FormField className="form-group">
                                    <label>Observações</label>
                                    <textarea value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Informações adicionais..." rows={2} />
                                </FormField>
                                <div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={fecharModal}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || !nome?.trim()}>
                                        {loading ? 'Salvando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
