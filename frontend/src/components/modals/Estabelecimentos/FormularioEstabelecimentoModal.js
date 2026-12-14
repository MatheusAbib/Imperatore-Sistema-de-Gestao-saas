import React from 'react';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import { FiX, FiPlus, FiTrash2 } from 'react-icons/fi';

const digitos = valor => String(valor ?? '').replace(/\D/g, '');
const cpfValido = valor => {
    const cpf = digitos(valor);
    return cpf.length === 11 && !/^(\d)\1{10}$/.test(cpf) && [9,10].every(n => Number(cpf[n]) === ([...cpf.slice(0,n)].reduce((s,d,i)=>s+Number(d)*(n+1-i),0)*10%11)%10);
};
const cnpjValido = valor => {
    const cnpj = digitos(valor);
    const digito = (base,pesos) => { const resto = [...base].reduce((s,d,i)=>s+Number(d)*pesos[i],0)%11; return resto < 2 ? 0 : 11-resto; };
    return cnpj.length === 14 && !/^(\d)\1{13}$/.test(cnpj) && Number(cnpj[12]) === digito(cnpj.slice(0,12),[5,4,3,2,9,8,7,6,5,4,3,2]) && Number(cnpj[13]) === digito(cnpj.slice(0,13),[6,5,4,3,2,9,8,7,6,5,4,3,2]);
};

export default function FormularioEstabelecimentoModal({ cep, cnpj, proprietarios, setProprietarios, dataAbertura, editandoId, endereco, estado, estados, fecharModal, formatarCEP, formatarCNPJ, formatarCPF, formatarTelefone, handleSubmit, loading, nome, numero, observacoes, plano, setCep, setCnpj, setDataAbertura, setEndereco, setEstado, setNome, setNumero, setObservacoes, setPlano, setTelefone, telefone }) {
    const erroCnpj = digitos(cnpj).length === 14 && !cnpjValido(cnpj);
    const erroCpf = p => digitos(p.cpf).length === 11 ? (!cpfValido(p.cpf) ? 'CPF inválido' : proprietarios.filter(x=>digitos(x.cpf)===digitos(p.cpf)).length > 1 ? 'CPF já informado' : '') : '';
    const bloqueado = loading || !nome?.trim() || (Boolean(cnpj) && !cnpjValido(cnpj)) || proprietarios.some(p=>!p.nome.trim() || !cpfValido(p.cpf) || erroCpf(p));
    return (
        <Modal className="modal modal-large" onClose={fecharModal} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Estabelecimento' : 'Novo Estabelecimento'}</h3>
                            <ModalClose className="modal-close" onClick={fecharModal}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body-estabelecimento">
                            <ModalForm onSubmit={e=>{e.preventDefault(); if (!bloqueado) handleSubmit(e);}}>
                                <div className="ae-form-grid">
                                    <FormField className="form-group">
                                        <label>Nome *</label>
                                        <input type="text" value={nome ?? ''} onChange={(e) => setNome(e.target.value)} required placeholder="Nome do estabelecimento" />
                                    </FormField>
                                    <FormField className="form-group">
                                        <label>CNPJ</label>
                                        <input type="text" value={cnpj} onChange={(e) => setCnpj(formatarCNPJ(e.target.value))} placeholder="00.000.000/0001-00" maxLength={18} aria-invalid={erroCnpj} />
                                        {erroCnpj && <small role="alert" style={{color:"#b54940"}}>CNPJ inválido</small>}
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
                                </div>
                                <section className="ae-section" style={{marginBottom: 20}}>
                                    <h4>Proprietários</h4>
                                    {proprietarios.map((p,i)=><div key={i} style={{border:'1px solid #e3ded9',borderRadius:8,padding:12,marginBottom:10}}>
                                        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}><strong>Proprietário {i+1}</strong><button type="button" className="btn-icon btn-delete" aria-label={`Remover proprietário ${i+1}`} onClick={()=>setProprietarios(old=>old.filter((_,j)=>j!==i))}><FiTrash2/></button></div>
                                        <div className="ae-form-grid">
                                            <FormField className="form-group"><label>Nome completo</label><input required maxLength={255} value={p.nome} placeholder="Nome do proprietário" onChange={e=>setProprietarios(old=>old.map((x,j)=>j===i?{...x,nome:e.target.value}:x))}/></FormField>
                                            <FormField className="form-group"><label>CPF</label><input required maxLength={14} aria-invalid={Boolean(erroCpf(p))} value={p.cpf} placeholder="000.000.000-00" onChange={e=>setProprietarios(old=>old.map((x,j)=>j===i?{...x,cpf:formatarCPF(e.target.value)}:x))}/>{erroCpf(p) && <small role="alert" style={{color:"#b54940"}}>{erroCpf(p)}</small>}</FormField>
                                        </div>
                                    </div>)}
                                    <Button type="button" className="btn btn-secondary" onClick={()=>setProprietarios(old=>[...old,{nome:'',cpf:''}])}><FiPlus/> Adicionar proprietário</Button>
                                </section>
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
                                    <Button type="submit" className="btn btn-success" disabled={bloqueado}>
                                        {loading ? 'Salvando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
