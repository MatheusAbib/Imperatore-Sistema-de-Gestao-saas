import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    FiSearch,
    FiX,
    FiEye,
    FiArrowDownLeft,
    FiArrowUpRight,
    FiChevronLeft,
    FiChevronRight,
    FiRefreshCw,
    FiActivity
} from 'react-icons/fi';
import {
    Card,
    DataTable,
    Button,
    SearchBox,
    Pagination,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalClose
} from '../ui';
import { Skeleton, SkeletonTable } from '../ui/Skeleton';
import { lotesService } from '../../services/dominios';
import useFiltroPersistente from '../../utils/useFiltroPersistente';
import '../../assets/css/Logs.css';
import '../../assets/css/Movimentacoes.css';

const LIMITE = 20;

const normalizar = valor =>
    String(valor ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

const formatarQuantidade = valor =>
    Number(valor).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4
    });

const obterData = valor => {
    if (!valor) return null;

    const data = new Date(valor);

    return Number.isNaN(data.getTime()) ? null : data;
};

const formatarData = valor =>
    obterData(valor)?.toLocaleDateString('pt-BR') || '—';

const formatarHora = valor =>
    obterData(valor)?.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
    }) || '—';

const dataFiltro = valor => {
    const data = obterData(valor);

    if (!data) return '';

    return [
        data.getFullYear(),
        String(data.getMonth() + 1).padStart(2, '0'),
        String(data.getDate()).padStart(2, '0')
    ].join('-');
};

const nomeTipo = tipo =>
    tipo === 'entrada' ? 'Entrada' :
    tipo === 'saida' ? 'Saída' : tipo || '—';

function TipoMovimentacao({ tipo }) {
    const entrada = tipo === 'entrada';
    const saida = tipo === 'saida';

    return (
        <span className={`mov-tipo ${entrada ? 'entrada' : saida ? 'saida' : ''}`}>
            {entrada ? (
                <FiArrowDownLeft size={15}/>
            ) : saida ? (
                <FiArrowUpRight size={15}/>
            ) : (
                <FiActivity size={15}/>
            )}
            {nomeTipo(tipo)}
        </span>
    );
}

function DetalhesMovimentacao({ movimento, onClose }) {
    const campos = [
        ['Insumo', movimento.insumo],
        ['Lote', movimento.lote],
        ['Tipo de movimentação', <TipoMovimentacao tipo={movimento.tipo}/>],
        ['Quantidade', `${formatarQuantidade(movimento.quantidade)} ${movimento.unidade || ''}`],
        ['Responsável', movimento.responsavel],
        ['Data e horário', `${formatarData(movimento.created_at)} às ${formatarHora(movimento.created_at)}`]
    ];

    return (
        <Modal className="modal mov-detalhes-modal" onClose={onClose}>
            <ModalHeader>
                <h3>Detalhes da movimentação</h3>
                <ModalClose onClick={onClose}>
                    <FiX size={20}/>
                </ModalClose>
            </ModalHeader>

            <ModalBody>
                <div className="ativ-details">
                    {campos.map(([label, valor]) => (
                        <div key={label}>
                            <small>{label}</small>
                            <strong>{valor || '—'}</strong>
                        </div>
                    ))}
                </div>

                <div className="ativ-description">
                    <h4>Motivo da movimentação</h4>
                    <p>{movimento.motivo || 'Não informado'}</p>
                </div>
            </ModalBody>

            <ModalFooter>
                <Button
                    className="btn btn-secondary"
                    onClick={onClose}
                >
                    Fechar
                </Button>
            </ModalFooter>
        </Modal>
    );
}

export default function Movimentacoes() {
    const [dados, setDados] = useState([]);
    const [estado, setEstado] = useState('carregando');
    const [pagina, setPagina] = useState(1);
    const [selecionado, setSelecionado] = useState(null);

    const [busca, setBusca] = useFiltroPersistente('movimentos-busca');
    const [insumo, setInsumo] = useFiltroPersistente('movimentos-insumo');
    const [tipo, setTipo] = useFiltroPersistente('movimentos-tipo');
    const [responsavel, setResponsavel] = useFiltroPersistente('movimentos-responsavel');
    const [inicio, setInicio] = useFiltroPersistente('movimentos-inicio');
    const [fim, setFim] = useFiltroPersistente('movimentos-fim');

    const [revisao, setRevisao] = useState(0);

    const atualizar = useCallback(() => {
        setRevisao(valor => valor + 1);
    }, []);

    useEffect(() => {
        let ativo = true;

        setEstado('carregando');

        lotesService.get('/lotes/movimentacoes')
            .then(({ data }) => {
                if (!ativo) return;

                setDados(Array.isArray(data) ? data : []);
                setEstado('pronto');
            })
            .catch(() => {
                if (ativo) setEstado('erro');
            });

        return () => {
            ativo = false;
        };
    }, [revisao]);

    useEffect(() => {
        window.addEventListener('reloadData', atualizar);

        return () => {
            window.removeEventListener('reloadData', atualizar);
        };
    }, [atualizar]);

    const insumos = useMemo(() =>
        [...new Set(dados.map(item => item.insumo).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, 'pt-BR')),
        [dados]
    );

    const responsaveis = useMemo(() =>
        [...new Set(dados.map(item => item.responsavel).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, 'pt-BR')),
        [dados]
    );

    const filtrados = useMemo(() => {
        const termo = normalizar(busca);

        return dados.filter(item => {
            const data = dataFiltro(item.created_at);

            const texto = normalizar([
                item.insumo,
                item.lote,
                item.motivo,
                item.responsavel,
                nomeTipo(item.tipo),
                item.quantidade,
                item.unidade
            ].join(' '));

            return (
                texto.includes(termo) &&
                (!insumo || item.insumo === insumo) &&
                (!tipo || item.tipo === tipo) &&
                (!responsavel || item.responsavel === responsavel) &&
                (!inicio || (data && data >= inicio)) &&
                (!fim || (data && data <= fim))
            );
        }).sort((a, b) =>
            (obterData(b.created_at)?.getTime() || 0) -
            (obterData(a.created_at)?.getTime() || 0) ||
            Number(b.id) - Number(a.id)
        );
    }, [dados, busca, insumo, tipo, responsavel, inicio, fim]);

    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / LIMITE));
    const paginaAtual = Math.min(pagina, totalPaginas);

    const registros = filtrados.slice(
        (paginaAtual - 1) * LIMITE,
        paginaAtual * LIMITE
    );

    const possuiFiltros = Boolean(
        busca || insumo || tipo || responsavel || inicio || fim
    );

    const alterar = (setter, valor) => {
        setter(valor);
        setPagina(1);
    };

    const limpar = () => {
        setBusca('');
        setInsumo('');
        setTipo('');
        setResponsavel('');
        setInicio('');
        setFim('');
        setPagina(1);
    };

    const campo = (label, valor, setter, opcoes) => (
        <label className="ativ-filter">
            {label}
            <select
                value={valor || ''}
                onChange={e => alterar(setter, e.target.value)}
            >
                <option value="">Todos</option>
                {opcoes.map(([id, texto]) => (
                    <option key={id} value={id}>
                        {texto}
                    </option>
                ))}
            </select>
        </label>
    );

    return (
        <div className="ativ-page mov-page">
            <div className="est-toolbar">
                <div>
                    <h2>Movimentações de estoque</h2>
                    <p>Acompanhe as entradas e saídas dos insumos.</p>
                </div>

                <button
                    type="button"
                    className="btn btn-secondary mov-atualizar"
                    onClick={atualizar}
                    disabled={estado === 'carregando'}
                >
                    <FiRefreshCw size={16}/>
                    Atualizar
                </button>
            </div>

            <Card className="card ativ-card">
                <SearchBox>
                    <FiSearch className="search-icon" size={20}/>

                    <input
                        aria-label="Buscar movimentações"
                        placeholder="Buscar por insumo, lote, motivo ou responsável..."
                        value={busca || ''}
                        onChange={e => alterar(setBusca, e.target.value)}
                    />

                    {busca && (
                        <button
                            type="button"
                            className="search-clear"
                            title="Limpar busca"
                            aria-label="Limpar busca"
                            onClick={() => alterar(setBusca, '')}
                        >
                            <FiX/>
                        </button>
                    )}
                </SearchBox>

                <div className="ativ-filters">
                    {campo(
                        'Insumo',
                        insumo,
                        setInsumo,
                        insumos.map(nome => [nome, nome])
                    )}

                    {campo(
                        'Tipo',
                        tipo,
                        setTipo,
                        [
                            ['entrada', 'Entrada'],
                            ['saida', 'Saída']
                        ]
                    )}

                    {campo(
                        'Responsável',
                        responsavel,
                        setResponsavel,
                        responsaveis.map(nome => [nome, nome])
                    )}

                    <label className="ativ-filter">
                        De
                        <input
                            type="date"
                            value={inicio || ''}
                            max={fim || undefined}
                            onChange={e => alterar(setInicio, e.target.value)}
                        />
                    </label>

                    <label className="ativ-filter">
                        Até
                        <input
                            type="date"
                            value={fim || ''}
                            min={inicio || undefined}
                            onChange={e => alterar(setFim, e.target.value)}
                        />
                    </label>

                    <Button
                        className="btn btn-secondary"
                        disabled={!possuiFiltros}
                        onClick={limpar}
                    >
                        <FiX/> Limpar filtros
                    </Button>
                </div>

                <div className="ativ-count" aria-live="polite">
                    {estado === 'carregando' ? (
                        <Skeleton width={150}/>
                    ) : estado === 'pronto' ? (
                        `${filtrados.length} registro(s) encontrado(s)`
                    ) : null}
                </div>

                {estado === 'erro' ? (
                    <div className="ativ-empty">
                        Não foi possível carregar as movimentações.

                        <Button
                            className="btn btn-secondary"
                            onClick={atualizar}
                        >
                            Tentar novamente
                        </Button>
                    </div>
                ) : estado === 'carregando' ? (
                    <SkeletonTable columns={7}/>
                ) : (
                    <DataTable className="table-responsive ativ-table mov-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Insumo</th>
                                    <th>Tipo</th>
                                    <th>Quantidade</th>
                                    <th>Motivo</th>
                                    <th>Responsável</th>
                                    <th>Data</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {registros.map(item => (
                                    <tr
                                        key={item.id}
                                        className="ativ-row-clickable"
                                        onClick={() => setSelecionado(item)}
                                    >
                                        <td>
                                            <span className="ativ-main">
                                                {item.insumo}
                                            </span>
                                            <small>
                                                Lote: {item.lote || '—'}
                                            </small>
                                        </td>

                                        <td>
                                            <TipoMovimentacao tipo={item.tipo}/>
                                        </td>

                                        <td>
                                            <span className={`mov-quantidade ${item.tipo}`}>
                                                {item.tipo === 'entrada' ? '+' : item.tipo === 'saida' ? '−' : ''}
                                                {formatarQuantidade(item.quantidade)} {item.unidade}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="mov-motivo">
                                                {item.motivo || '—'}
                                            </span>
                                        </td>

                                        <td>{item.responsavel || '—'}</td>

                                        <td>
                                            <span className="ativ-main">
                                                {formatarData(item.created_at)}
                                            </span>
                                            <small>
                                                {formatarHora(item.created_at)}
                                            </small>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="ativ-eye"
                                                title="Ver detalhes"
                                                aria-label={`Ver detalhes da movimentação ${item.id}`}
                                                onClick={e => {
                                                    e.stopPropagation();
                                                    setSelecionado(item);
                                                }}
                                            >
                                                <FiEye size={17}/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {!registros.length && (
                                    <tr>
                                        <td colSpan={7}>
                                            <div className="mov-vazio">
                                                <FiActivity size={25}/>
                                                <strong>Nenhuma movimentação encontrada</strong>
                                                <span>
                                                    {possuiFiltros
                                                        ? 'Experimente alterar os filtros selecionados.'
                                                        : 'As entradas e saídas serão exibidas aqui.'}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </DataTable>
                )}

                {estado === 'pronto' && totalPaginas > 1 && (
                    <Pagination>
                        <Button
                            className="btn btn-secondary"
                            disabled={paginaAtual <= 1}
                            onClick={() => setPagina(paginaAtual - 1)}
                        >
                            <FiChevronLeft/>
                        </Button>

                        <span>
                            Página {paginaAtual} de {totalPaginas}
                        </span>

                        <Button
                            className="btn btn-secondary"
                            disabled={paginaAtual >= totalPaginas}
                            onClick={() => setPagina(paginaAtual + 1)}
                        >
                            <FiChevronRight/>
                        </Button>
                    </Pagination>
                )}

                {estado === 'pronto' && dados.length >= 500 && (
                    <p className="mov-limite">
                        A consulta considera os últimos 500 registros de movimentação.
                    </p>
                )}
            </Card>

            {selecionado && (
                <DetalhesMovimentacao
                    movimento={selecionado}
                    onClose={() => setSelecionado(null)}
                />
            )}
        </div>
    );
}