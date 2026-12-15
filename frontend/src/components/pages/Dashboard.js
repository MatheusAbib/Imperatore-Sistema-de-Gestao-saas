import { ValidadeBadge } from '../ui/Validade';
import { diasValidade } from '../../utils/estoque';
import FiltrosVendas, { inicial, parametros } from '../ui/FiltrosVendas';
import { analiseService } from '../../services/dominios';
import { SkeletonCard, SkeletonTable } from '../ui/Skeleton';
import { produtosService, lotesService, ingredientesService } from '../../services/dominios';
import { Card, StatCard } from '../ui';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
    CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
    FiPackage, FiTrendingUp, FiAlertCircle, 
    FiCheckCircle, FiClock, FiCalendar, FiBarChart2,
    FiHelpCircle
} from 'react-icons/fi';
import Produtos from './Produtos';
import Estoque from './Estoque';
import Relatorios from './Relatorios';
import Usuarios from './Usuarios';
import Atendente from './Atendente';
import Cozinha from './Cozinha';
import Cardapio from './Cardapio';
import Configuracoes from './Configuracoes';
import Header from '../layout/Header';
import Estabelecimentos from './Estabelecimentos';
import Admin from './Admin';
import Monitoramento from './Monitoramento';
import UsuariosAdmin from './UsuariosAdmin';
import Sobre from './Sobre';
import Logs from './Logs';
import AnaliseVendas from './AnaliseVendas';
import ComandasFinalizadas from './ComandasFinalizadas';

function Dashboard() {
    const [filtros,setFiltros] = useState({...inicial});
    const [vendas,setVendas] = useState(null);
    const [buscandoVendas,setBuscandoVendas] = useState(true);
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagina, setPagina] = useState('dashboard');
    const [destinoProduto, setDestinoProduto] = useState(null);
    const [destinoBusca, setDestinoBusca] = useState(null);
    const navegarBusca = item => { setDestinoProduto(null); setDestinoBusca({...item, chave: Date.now()}); setPagina(item.tipo === "produtos" ? "produtos" : "estoque"); };
    const navegarProduto = id => { setDestinoBusca(null); setDestinoProduto(id); setPagina('produtos'); };
    const { usuario } = useAuth();
    const [reposicao,setReposicao]=useState([]);
    const [resumoValidade, setResumoValidade] = useState({
        vencidos: 0,
        venceHoje: 0,
        venceAte7Dias: 0,
        bons: 0
    });
    const [tooltipAtivo, setTooltipAtivo] = useState(null);

    const isAdmin = usuario?.perfil === 'admin';
    const isDono = usuario?.perfil === 'dono';
    const isGerente = usuario?.perfil === 'gerente';
    const isDonoOuGerente = isDono || isGerente;

    useEffect(() => {
        if (isAdmin) {
            setPagina('admin');
        } else if (isDonoOuGerente) {
            carregarDados();
        } else if (usuario?.perfil === 'atendente') {
            setPagina('comandas');
        } else if (usuario?.perfil === 'cozinha') {
            setPagina('cozinha');
        }
    }, [usuario, isAdmin, isDonoOuGerente]);

    useEffect(() => {
        const handleReload = () => {
            if (isDonoOuGerente) {
                carregarDados();
            }
        };

        window.addEventListener('reloadData', handleReload);
        return () => window.removeEventListener('reloadData', handleReload);
    }, [isDonoOuGerente]);

    useEffect(()=>{
        if(!isDonoOuGerente || pagina!=='dashboard') return;
        let ativo=true; const params=parametros(filtros);
        if(!params){setVendas(null);setBuscandoVendas(false);return;}
        const carregar=async()=>{setBuscandoVendas(true);try{const r=await analiseService.get('/analise/vendas',{params});if(ativo)setVendas(r.data);}catch(e){if(ativo)setVendas(null);}finally{if(ativo)setBuscandoVendas(false);}};
        carregar();window.addEventListener('reloadData',carregar);return()=>{ativo=false;window.removeEventListener('reloadData',carregar);};
    },[filtros,isDonoOuGerente,pagina]);

    const carregarDados = async () => {
        setLoading(true);
        try {
            const [prodRes, lotesRes, ingRes] = await Promise.all([
                produtosService.get('/produtos'),
                lotesService.get('/lotes'), ingredientesService.get('/ingredientes')
            ]);
            setProdutos(prodRes.data);

            const lotes = lotesRes.data || [];

            const resumo = {
                vencidos: 0,
                venceHoje: 0,
                venceAte7Dias: 0,
                bons: 0
            };

            lotes.forEach(lote => {
                const dias = diasValidade(lote.data_validade);

                if (dias === null) return;

                if (dias < 0) resumo.vencidos++;
                else if (dias === 0) resumo.venceHoje++;
                else if (dias <= 7) resumo.venceAte7Dias++;
                else resumo.bons++;
            });

            setResumoValidade(resumo);
            setReposicao((ingRes.data || []).filter(i=>i.estoque_minimo != null && Number(i.estoque_minimo)>lotes.filter(l=>String(l.ingrediente_id)===String(i.id) && diasValidade(l.data_validade)!==null && diasValidade(l.data_validade)>=0).reduce((a,l)=>a+Number(l.quantidade),0)));
        } catch (error) {
            console.error('Erro ao carregar dados', error);
        } finally {
            setLoading(false);
        }
    };

    const produtosComMargem = produtos.map(p => ({
        nome: p.nome,
        margem: parseFloat(p.margem),
        preco: parseFloat(p.preco_venda),
        custo: parseFloat(p.custo)
    }));

    const produtosAlerta = produtosComMargem.filter(p => p.margem < 40);
    const produtosOk = produtosComMargem.filter(p => p.margem >= 40 && p.margem < 60);
    const produtosExcelente = produtosComMargem.filter(p => p.margem >= 60);

    const dadosGraficoMargem = [
        { name: 'Crítico', value: produtosAlerta.length, color: '#b85a4a' },
        { name: 'Atenção', value: produtosOk.length, color: '#d4a84a' },
        { name: 'Excelente', value: produtosExcelente.length, color: '#6b8c4a' }
    ].filter(item => item.value > 0);

    const dadosBarra = produtosComMargem
        .sort((a, b) => b.margem - a.margem)
        .slice(0, 10)
        .map(p => ({
            nome: p.nome.length > 12 ? p.nome.substring(0, 10) + '...' : p.nome,
            margem: p.margem
        }));

    const totalProdutos = produtos.length;

    const StatusCard = ({ icon: Icon, title, value, color, subtitle, tooltip }) => (
        <StatCard className="card status-card" style={{ position: 'relative' }}>
            {tooltip && (
                <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
                    <TooltipInfo id={`tooltip-${title.replace(/\s/g, '')}`} texto={tooltip} />
                </div>
            )}
            <div className="status-card-icon" style={{ backgroundColor: color + '22', color }}>
                <Icon size={24} />
            </div>
            <div className="status-card-content">
                <span className="status-card-value">{value}</span>
                <span className="status-card-title">{title}</span>
                {subtitle && <span className="status-card-subtitle">{subtitle}</span>}
            </div>
        </StatCard>
    );

    const TooltipInfo = ({ id, texto }) => (
        <div style={{ position: 'relative', display: 'inline-block'}}>
            <FiHelpCircle 
                size={16} 
                color="var(--text-muted)" 
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setTooltipAtivo(id)}
                onMouseLeave={() => setTooltipAtivo(null)}
            />
            {tooltipAtivo === id && (
                <div style={{
                    position: 'absolute',
                    top: '50px',
                    left: 'calc(100% + 12px)',
                    transform: 'translateY(-50%)',
                    backgroundColor: '#2c2c2c',
                    color: '#e8ddd8',
                    padding: '8px 12px',
                    borderRadius: 6,
                    fontSize: 11,
                    maxWidth: 220,
                    width: 'max-content',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    zIndex: 100,
                    textAlign: 'left',
                    lineHeight: 1.4
                }}>
                    {texto}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '-6px',
                        transform: 'translateY(-50%)',
                        border: '6px solid transparent',
                        borderRightColor: '#2c2c2c'
                    }} />
                </div>
            )}
        </div>
    );

    return (
        <div className="container">
            <Header onBuscaGlobal={navegarBusca} setPagina={id => { setDestinoBusca(null); setDestinoProduto(null); setPagina(id); }} paginaAtual={pagina} />

            {isAdmin && (
                <>
                    {pagina === 'admin' && <Admin />}
                    {pagina === 'monitoramento' && <Monitoramento />}
                    {pagina === 'estabelecimentos' && <Estabelecimentos />}
                    {pagina === 'usuarios' && <UsuariosAdmin />}
                    {pagina === 'configuracoes' && <Configuracoes />}
                    {pagina === 'sobre' && <Sobre />}
                    {pagina === 'logs' && <Logs />}
                </>
            )}
            
            {isDonoOuGerente && (
                <>
                    {pagina === 'dashboard' && (
                        <>
                            <h2 className="fv-secao">Desempenho comercial</h2>
                            <FiltrosVendas valor={filtros} setValor={setFiltros}/>
                            {buscandoVendas?<><div className="status-grid">{[1,2,3,4].map(n=><SkeletonCard key={n}/>)}</div><SkeletonCard kind="chart"/></>:vendas?<><div className="status-grid">{[['Faturamento',vendas.resumo.faturamento_geral],['Lucro bruto estimado',vendas.resumo.lucro_geral],['Ticket médio',vendas.resumo.ticket],['Comandas finalizadas',vendas.resumo.comandas]].map(([titulo,valor],i)=><StatusCard key={titulo} icon={i===3?FiCheckCircle:FiTrendingUp} title={titulo} value={i===3?valor:Number(valor).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})} color={i===1?'#6b8c4a':'#b85a3a'}/>)}</div><p className="fv-nota">Lucro estimado pelos custos atuais dos ingredientes. Não inclui despesas ou impostos.</p><div className="charts-grid"><Card className="card"><h3>Evolução do faturamento</h3>{vendas.evolucao?.length?<ResponsiveContainer width="100%" height={250}><BarChart data={vendas.evolucao}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="dia" tick={{fontSize:10}}/><YAxis/><Tooltip/><Bar dataKey="faturamento" fill="#b85a3a"/></BarChart></ResponsiveContainer>:<p className="fv-nota">Nenhuma venda no período.</p>}</Card><Card className="card fv-ranking"><h3>Produtos mais vendidos</h3><p className="fv-ranking-subtitle">Quantidade vendida no período selecionado</p>{vendas.produtos.length ? <div className="fv-ranking-list">{[...vendas.produtos].sort((a,b)=>Number(b.total_vendido)-Number(a.total_vendido)).slice(0,5).map((p,i)=><div className="fv-ranking-row" key={p.produto_id}><span className="fv-ranking-position">{String(i+1).padStart(2,'0')}</span><div className="fv-ranking-content"><div className="fv-ranking-label"><strong>{p.produto_nome}</strong><span>{Number(p.total_vendido).toLocaleString('pt-BR')} un.</span></div><div className="fv-ranking-track" aria-hidden="true"><div className="fv-ranking-bar" style={{width:`${Math.max(0,Number(p.total_vendido))/Math.max(1,...vendas.produtos.map(item=>Number(item.total_vendido)||0))*100}%`}}/></div></div></div>)}</div>:<p className="fv-nota">Nenhuma venda no período.</p>}</Card></div><h2 className="fv-secao">Operação e catálogo atuais</h2>{reposicao.length>0 && <Card className="card"><h3>Reposição necessária ({reposicao.length})</h3><p>Ingredientes abaixo do estoque mínimo válido.</p><ul>{reposicao.map(i=><li key={i.id}>{i.nome} — mínimo {i.estoque_minimo} {i.unidade}</li>)}</ul></Card>}<p className="fv-nota">{vendas.resumo.abertas} comandas abertas. Os indicadores abaixo não dependem do período.</p></>:<Card className="card"><p>{parametros(filtros)?'Não foi possível consultar as vendas.':'Selecione um intervalo válido.'}</p></Card>}

                            {loading ? (
                                <div className="skeleton-container">
                                    <div className="skeleton-grid status-grid">
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                    </div>
                                    <div className="skeleton-grid charts-grid">
                                        <SkeletonCard kind="chart"/>
                                        <SkeletonCard kind="chart"/>
                                    </div>
                                    <div className="skeleton-grid validity-grid">
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                        <SkeletonCard/>
                                    </div>
                                    <SkeletonTable/>
                                </div>
                            ) : (
                                <>
                                    <div className="status-grid">
                                        <StatusCard
                                            icon={FiPackage}
                                            title="Produtos"
                                            value={totalProdutos}
                                            color="#b85a3a"
                                            subtitle="Total cadastrados"
                                            tooltip="Número total de produtos cadastrados no cardápio. Isso inclui todos os produtos, independente de estarem sendo vendidos ou não."
                                        />
                                        <StatusCard
                                            icon={FiTrendingUp}
                                            title="Margem Média"
                                            value={produtosComMargem.length > 0 ? 
                                                (produtosComMargem.reduce((sum, p) => sum + p.margem, 0) / produtosComMargem.length).toFixed(1) + '%' : 
                                                '0%'}
                                            color="#6b8c4a"
                                            subtitle="Média geral"
                                            tooltip="Média aritmética de todas as margens de lucro dos produtos cadastrados. Quanto maior, mais saudável é o negócio. Ideal: acima de 50%."
                                        />
                                        <StatusCard
                                            icon={FiAlertCircle}
                                            title="Em Alerta"
                                            value={produtosAlerta.length}
                                            color="#b85a4a"
                                            subtitle="Margem < 40%"
                                            tooltip="Produtos com margem de lucro abaixo de 40%. Isso significa que o lucro é baixo e pode indicar que o preço está muito próximo do custo. Considere aumentar o preço ou reduzir custos."
                                        />
                                        <StatusCard
                                            icon={FiCheckCircle}
                                            title="Excelentes"
                                            value={produtosExcelente.length}
                                            color="#6b8c4a"
                                            subtitle="Margem > 60%"
                                            tooltip="Produtos com margem de lucro acima de 60%. São os produtos mais rentáveis do cardápio. Ótimo para focar as vendas e promoções."
                                        />
                                    </div>

                                    <div className="charts-grid">
                                        <Card className="card">
                                            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <FiBarChart2 size={18} />
                                                Distribuição de Margens
                                                <TooltipInfo 
                                                    id="graf1" 
                                                    texto="Mostra quantos produtos estão em cada faixa de margem: Crítico (<40%), Atenção (40-60%) e Excelente (>60%). Quanto mais produtos na faixa Excelente, melhor para o negócio."
                                                />
                                            </h3>
                                            <ResponsiveContainer width="100%" height={280}>
                                                <PieChart>
                                                    <Pie
                                                        data={dadosGraficoMargem}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={true}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={80}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {dadosGraficoMargem.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Card>

                                        <Card className="card">
                                            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <FiTrendingUp size={18} />
                                                Top 10 Margens
                                                <TooltipInfo 
                                                    id="graf2" 
                                                    texto="Ranking dos produtos com as maiores margens de lucro. Quanto maior a barra, mais rentável é o produto."
                                                />
                                            </h3>
                                            <ResponsiveContainer width="100%" height={350}>
                                                <BarChart data={dadosBarra} layout="vertical" margin={{ right: 20, top: 20, bottom: 20 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                                    <XAxis type="number" domain={[0, 100]} />
                                                    <YAxis 
                                                        dataKey="nome" 
                                                        type="category" 
                                                        width={120} 
                                                        tick={{ fontSize: 11, fill: 'var(--text-color)' }}
                                                        interval={0}
                                                    />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
                                                        formatter={(value) => `${value.toFixed(1)}%`}
                                                    />
                                                    <Bar dataKey="margem" fill="#b88b4a" barSize={20}>
                                                        {dadosBarra.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.margem >= 60 ? '#6b8c4a' : (entry.margem >= 40 ? '#d4a84a' : '#b85a4a')} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </Card>
                                    </div>

                                    <div className="validity-grid">
                                        <Card className="card card-danger">
                                            <FiAlertCircle size={24} style={{ marginBottom: 8 }} />
                                            <h3><ValidadeBadge status="vencido"/></h3>
                                            <p className="stats-number">{resumoValidade.vencidos || 0}</p>
                                            <small>Lotes vencidos</small>
                                        </Card>
                                        <Card className="card card-warning">
                                            <FiClock size={24} style={{ marginBottom: 8 }} />
                                            <h3><ValidadeBadge status="hoje"/></h3>
                                            <p className="stats-number">{resumoValidade.venceHoje || 0}</p>
                                            <small>Lotes que vencem hoje</small>
                                        </Card>
                                        <Card className="card card-orange">
                                            <FiCalendar size={24} style={{ marginBottom: 8 }} />
                                            <h3><ValidadeBadge status="breve"/></h3>
                                            <p className="stats-number">{resumoValidade.venceAte7Dias || 0}</p>
                                            <small>Lotes que vencem em até 7 dias</small>
                                        </Card>
                                        <Card className="card card-success">
                                            <FiCheckCircle size={24} style={{ marginBottom: 8 }} />
                                            <h3><ValidadeBadge status="regular"/></h3>
                                            <p className="stats-number">{resumoValidade.bons || 0}</p>
                                            <small>Lotes com validade superior a 7 dias</small>
                                        </Card>
                                    </div>
                                </>
                            )}
                        </>
                    )}
                    {pagina === 'analise' && <AnaliseVendas />}
                    {pagina === 'produtos' && <Produtos key={destinoBusca?.chave || "produtos"} produtoInicial={destinoBusca?.tipo === "produtos" ? destinoBusca.id : destinoProduto} buscaGlobal={destinoBusca?.tipo === "produtos"} />}
                    {pagina === 'estoque' && <Estoque key={destinoBusca?.chave || "estoque"} destinoBusca={destinoBusca} onProduto={navegarProduto} />}
                    {pagina === 'relatorios' && <Relatorios />}
                    {pagina === 'cardapio' && <Cardapio />}
                    {pagina === 'configuracoes' && <Configuracoes />}
                    {isDonoOuGerente && pagina === 'usuarios' && <Usuarios />}
                    {pagina === 'sobre' && <Sobre />}
                    {pagina === 'logs' && <Logs />}
                </>
            )}

            {usuario?.perfil === 'atendente' && (
                <>
                    {pagina === 'comandas' && <Atendente />}
                    {pagina === 'comandas-finalizadas' && <ComandasFinalizadas />}
                    {pagina === 'cardapio' && <Cardapio />}
                    {pagina === 'configuracoes' && <Configuracoes />}
                    {pagina === 'sobre' && <Sobre />}
                </>
            )}

            {usuario?.perfil === 'cozinha' && (
                <>
                    {pagina === 'cozinha' && <Cozinha />}
                    {pagina === 'cardapio' && <Cardapio />}
                    {pagina === 'configuracoes' && <Configuracoes />}
                    {pagina === 'sobre' && <Sobre />}
                </>
            )}
        </div>
    );
}

export default Dashboard;
