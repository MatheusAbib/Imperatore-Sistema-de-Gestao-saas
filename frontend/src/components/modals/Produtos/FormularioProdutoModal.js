import React from 'react';
import PrecoSugerido from '../../ui/PrecoSugerido';
import { Button, FormField, Modal, ModalBody, ModalClose, ModalHeader } from '../../ui';
import ModalForm from '../../ui/ModalForm';
import OrientacaoCampo from '../../ui/OrientacaoCampo';
import { FiX } from 'react-icons/fi';

export default function FormularioProdutoModal({ custo, ingredientes, extras, setExtras, categoria, categoriasExistentes, editandoId, fecharModalEdicao, handleSubmit, loading, nome, precoVenda, setCategoria, setNome, setPrecoVenda }) {
    return (
        <Modal className="modal" onClose={fecharModalEdicao} >
                        <ModalHeader className="modal-header">
                            <h3>{editandoId ? 'Editar Produto' : 'Novo Produto'}</h3>
                            <ModalClose className="modal-close" onClick={fecharModalEdicao}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <ModalForm onSubmit={handleSubmit}>
                                <FormField><label>Tipo de produto</label><select disabled={!!editandoId} value={extras.tipo_produto || 'preparado'} onChange={e=>setExtras({...extras,tipo_produto:e.target.value})}><option value="preparado">Preparado no estabelecimento</option><option value="revenda">Comprado pronto para revenda</option><option value="sem_estoque">Sem controle de estoque</option></select><OrientacaoCampo titulo={extras.tipo_produto === 'sem_estoque' ? 'Custo manual' : extras.tipo_produto === 'revenda' ? 'Estoque compartilhado' : 'Ficha técnica'}>{extras.tipo_produto === 'sem_estoque' ? 'Informe o custo por venda. Não é necessário vincular insumos ou cadastrar lotes.' : extras.tipo_produto === 'revenda' ? (editandoId ? 'O produto utiliza o estoque do insumo vinculado.' : 'Vincule um insumo existente ou crie um automaticamente para compartilhar o estoque.') : (editandoId ? 'A ficha técnica define os insumos e as quantidades utilizadas no preparo.' : 'Após cadastrar o produto, configure os insumos e as quantidades utilizadas no preparo.')}</OrientacaoCampo></FormField>
                                {!editandoId && extras.tipo_produto==='revenda' && <><FormField><label>Estoque vinculado</label><select value={extras.insumo_id} onChange={e=>setExtras({...extras,insumo_id:e.target.value})}><option value="">Criar novo insumo automaticamente</option>{ingredientes.map(i=><option key={i.id} value={i.id}>{i.nome} ({i.unidade_uso || i.unidade})</option>)}</select></FormField>{extras.insumo_id ? <FormField><label>Quantidade por venda ({ingredientes.find(i=>String(i.id)===String(extras.insumo_id))?.unidade_uso})</label><input type="number" min="0.0001" step="any" required value={extras.quantidade_revenda} onChange={e=>setExtras({...extras,quantidade_revenda:e.target.value})}/></FormField>:<FormField><label>Custo por unidade (R$)</label><input type="number" min="0" step="any" required placeholder="Ex: 2.50" value={extras.custo_revenda} onChange={e=>setExtras({...extras,custo_revenda:e.target.value})}/></FormField>}</>}

                                {extras.tipo_produto === 'sem_estoque' && <FormField><label>Custo manual por venda (R$)</label><input type="number" min="0" max="9999999999.9999" step="0.0001" required placeholder="Ex.: 12,50" value={extras.custo_manual ?? ''} onChange={e => setExtras({...extras, custo_manual:e.target.value})}/></FormField>}
                                <FormField className="form-group">
                                    <label>Nome</label>
                                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required placeholder="Ex: Risoto de Camarão" />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Preço de Venda (R$)</label>
                                    <input type="number" step="0.01" value={precoVenda} onChange={(e) => setPrecoVenda(e.target.value)} required placeholder="Ex: 20.00" />
                                </FormField>
                                <FormField className="form-group">
                                    <label>Categoria</label>
                                    <input
                                        type="text"
                                        list="categoriasList" required
                                        value={categoria}
                                        onChange={(e) => setCategoria(e.target.value)}
                                        placeholder="Digite ou selecione uma categoria"
                                    />
                                    <datalist id="categoriasList">
                                        {categoriasExistentes.map((cat, index) => (
                                            <option key={index} value={cat} />
                                        ))}
                                    </datalist>
                                </FormField>
                                {(editandoId || extras.tipo_produto === 'sem_estoque') && <PrecoSugerido custo={extras.tipo_produto === 'sem_estoque' ? extras.custo_manual : custo} tipoProduto={extras.tipo_produto} onAplicar={setPrecoVenda}/>}
                                <div className="imp-venda-switch">
    <div className="imp-venda-texto">
        <strong>Disponível para venda</strong>
        <small>{Number(extras.disponivel_venda) === 1 ? 'Permitir novos pedidos deste produto.' : 'Impedir novos pedidos deste produto.'}</small>
    </div>
    <button
        type="button"
        role="switch"
        aria-label="Disponível para venda"
        aria-checked={Number(extras.disponivel_venda) === 1}
        className={`imp-switch ${Number(extras.disponivel_venda) === 1 ? 'active' : ''}`}
        onClick={() => setExtras(anterior => ({...anterior, disponivel_venda: Number(anterior.disponivel_venda) === 1 ? 0 : 1}))}
    >
        <span />
    </button>
</div><details className="imp-extra"><summary>Informações complementares</summary><label>Descrição (opcional)<textarea placeholder="Ex: Hambúrguer artesanal com queijo" maxLength={1000} value={extras.descricao} onChange={e=>setExtras({...extras,descricao:e.target.value})}/></label><label>Código interno (opcional)<input placeholder="Ex: PRD001" maxLength={80} value={extras.codigo_interno} onChange={e=>setExtras({...extras,codigo_interno:e.target.value})}/></label></details><div className="imp-form-actions">
                                    <Button type="button" className="btn btn-secondary" onClick={fecharModalEdicao}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" className="btn btn-success" disabled={loading || (extras.tipo_produto === 'sem_estoque' && (extras.custo_manual == null || extras.custo_manual === '' || !Number.isFinite(Number(extras.custo_manual)) || Number(extras.custo_manual) < 0 || Number(extras.custo_manual) > 9999999999.9999)) || !nome.trim() || precoVenda === "" || Number(precoVenda) <= 0 || !categoria.trim() || (!editandoId && extras.tipo_produto==='revenda' && (extras.insumo_id ? !(Number(extras.quantidade_revenda)>0) : extras.custo_revenda==='' || !(Number(extras.custo_revenda)>=0)))}>
                                        {loading ? 'Salvando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
                                    </Button>
                                </div>
                            </ModalForm>
                        </ModalBody>
                    </Modal>
    );
}
