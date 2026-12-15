import React from 'react';
import { FiCheck, FiClock, FiPackage, FiAlertCircle, FiArrowRight, FiEdit2, FiList, FiTag, FiDollarSign } from 'react-icons/fi';
import '../../../assets/css/ConfiguracaoProduto.css';

export default function ConfiguracaoProduto({ produto, preco, ingredientes, estoque, porcoes, onEditar, onConsultar }) {
    const basico = Boolean(produto.nome && produto.categoria);
    const precificado = preco > 0;
    const revenda = produto.tipo_produto === 'revenda';
    const manual = produto.tipo_produto === 'sem_estoque';
    const custoDefinido = produto.custo_manual != null && produto.custo_manual !== '' && Number.isFinite(Number(produto.custo_manual)) && Number(produto.custo_manual) >= 0;
    const ficha = ingredientes.length > 0;
    const etapas = [
        { titulo: 'Informações básicas', descricao: basico ? 'Nome e categoria definidos' : 'Preencha os dados do produto', concluida: basico, Icone: FiTag },
        { titulo: 'Preço de venda', descricao: precificado ? 'Preço definido' : 'Defina o preço de venda', concluida: precificado, Icone: FiDollarSign },
        manual ? { titulo: 'Custo manual', descricao: custoDefinido ? 'Custo por venda definido' : 'Informe o custo por venda', concluida: custoDefinido, Icone: FiDollarSign } : { titulo: produto.tipo_produto === 'revenda' ? 'Vínculo de revenda' : 'Ficha técnica', descricao: ficha ? (revenda ? 'Item de estoque vinculado' : `${ingredientes.length} insumo(s) vinculado(s)`) : 'Nenhum item vinculado', concluida: ficha, Icone: FiList }
    ];

    const concluidas = etapas.filter(etapa => etapa.concluida).length;
    const percentual = Math.round(concluidas / etapas.length * 100);
    const estoquePronto = estoque.estado === 'pronto' && porcoes !== null;
    const estoqueDisponivel = estoquePronto && porcoes > 0;

    return (
        <section className="cp-painel">
            <header className="cp-cabecalho">
                <div>
                    <h4>Configuração do produto</h4>
                    <p>{concluidas} de {etapas.length} etapas concluídas</p>
                </div>
                <strong className="cp-percentual">{percentual}%</strong>
            </header>

            <div className="cp-progresso" role="progressbar" aria-label="Configuração do produto" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentual}>
                <span style={{ width: `${percentual}%` }} />
            </div>

            <div className="cp-etapas">
                {etapas.map(({ titulo, descricao, concluida, Icone }, index) => (
                    <div className="cp-etapa" key={titulo}>
                        <span className={`cp-icone ${concluida ? 'concluido' : 'pendente'}`}>
                            <Icone size={17}/>
                        </span>
                        <div className="cp-etapa-texto">
                            <strong>{titulo}</strong>
                            <small>{descricao}</small>
                        </div>
                        <span className={`cp-situacao ${concluida ? 'concluido' : 'pendente'}`}>
                            {concluida ? <FiCheck size={13}/> : <FiClock size={13}/>}
                            {concluida ? 'Concluído' : 'Pendente'}
                        </span>
                        <button type="button" className="cp-acao" title={index === 2 && !manual ? (revenda ? 'Consultar estoque' : 'Consultar ficha') : 'Editar produto'} aria-label={index === 2 && !manual ? (revenda ? 'Consultar estoque' : 'Consultar ficha') : `Editar ${titulo}`} disabled={(index !== 2 || manual) && Boolean(produto.arquivado_em)} onClick={index === 2 && !manual ? onConsultar : onEditar}>
                            {index === 2 && !manual ? <FiArrowRight size={17}/> : <FiEdit2 size={15}/>}
                        </button>
                    </div>
                ))}
            </div>

            {manual ? <div className="cp-estoque"><span className="cp-icone neutro"><FiPackage size={18}/></span><div className="cp-etapa-texto"><strong>Controle de estoque</strong><small>Este produto não utiliza insumos ou lotes.</small></div><span className="cp-situacao neutro">Não se aplica</span></div> : <div className="cp-estoque">
                <span className={`cp-icone ${estoqueDisponivel ? 'concluido' : 'neutro'}`}><FiPackage size={18}/></span>
                <div className="cp-etapa-texto">
                    <strong>Disponibilidade de estoque</strong>
                    <small>{estoque.estado === 'carregando' ? 'Consultando saldo dos insumos' : estoque.estado === 'erro' ? 'Não foi possível consultar o estoque' : !estoquePronto ? 'Configure os insumos para calcular o saldo' : estoqueDisponivel ? `${porcoes.toLocaleString('pt-BR')} unidades disponíveis` : (revenda ? 'Reposição de estoque necessária' : 'Reposição de insumos necessária')}</small>
                </div>
                <span className={`cp-situacao ${estoqueDisponivel ? 'concluido' : estoquePronto ? 'insuficiente' : 'neutro'}`}>
                    {estoqueDisponivel ? <FiCheck size={13}/> : <FiAlertCircle size={13}/>}
                    {estoque.estado === 'carregando' ? 'Consultando' : estoque.estado === 'erro' ? 'Indefinido' : !estoquePronto ? 'Não calculado' : estoqueDisponivel ? 'Disponível' : 'Sem estoque'}
                </span>
            </div>}
        </section>
    );
}
