import { Skeleton } from '../ui/Skeleton';
import { produtosService, ingredientesService, lotesService, analiseService } from '../../services/dominios';
import { formatarDataBR, formatarDecimal } from '../../utils/formatacao';
import VisualizarRelatorioModal from '../modals/Relatorios/VisualizarRelatorioModal';
import { Button, Card, PageHeader } from '../ui';
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { gerarRelatorioPDF, moeda, decimal, dataBR } from '../../utils/relatorioPDF';
import { useAuth } from '../../context/AuthContext';
import { FiFileText, FiDownload, FiFile, FiPackage, FiBox, FiCalendar, FiEye, FiChevronDown, FiBarChart2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import '../../assets/css/Relatorios.css';

function Relatorios() {
    const { usuario } = useAuth();
    const [produtos, setProdutos] = useState([]);
    const [ingredientes, setIngredientes] = useState([]);
    const [lotes, setLotes] = useState([]);
    const [analiseVendas, setAnaliseVendas] = useState(null);
    const [loading, setLoading] = useState(true);
    const [preview, setPreview] = useState(null);
    const [dropdownAberto, setDropdownAberto] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        setLoading(true);
        try {
            const [prodRes, ingRes, lotesRes, analiseRes] = await Promise.all([
                produtosService.get('/produtos'),
                ingredientesService.get('/ingredientes'),
                lotesService.get('/lotes'),
                analiseService.get('/analise/vendas')
            ]);
            setProdutos(prodRes.data);
            setIngredientes(ingRes.data);
            setLotes(lotesRes.data);
            setAnaliseVendas(analiseRes.data);
        } catch (error) {
            console.error('Erro ao carregar dados', error);
            toast.error('Erro ao carregar dados');
        } finally {
            setLoading(false);
        }
    };

    const secoesPDF = () => {
        const vendas = analiseVendas?.resumo;
        const situacao = l => {
            const hoje = new Date(); hoje.setHours(0,0,0,0);
            const d = new Date(String(l.data_validade).slice(0,10)+'T00:00:00');
            const dias = Math.round((d-hoje)/86400000);
            return !Number.isFinite(dias) ? 'Não informada' : dias < 0 ? 'Vencido' : dias === 0 ? 'Vence hoje' : dias <= 7 ? 'Vence em breve' : 'Regular';
        };
        return {
            produtos: { titulo: 'Produtos', indicadores: [['Produtos cadastrados', decimal(produtos.length,0)]], colunas: ['Produto','Categoria','Preço de venda','Custo estimado','Margem','Lucro unitário estimado'], linhas: produtos.map(p=>[p.nome,p.categoria,moeda(p.preco_venda),moeda(p.custo),decimal(p.margem,1)+'%',moeda(Number(p.preco_venda)-Number(p.custo))]), nota: 'Custos e margens atuais do catálogo, sem despesas operacionais e tributos.' },
            ingredientes: { titulo: 'Ingredientes', indicadores: [['Ingredientes cadastrados',decimal(ingredientes.length,0)]], colunas: ['Ingrediente','Unidade de compra','Unidade de uso','Custo de compra','Fator de conversão','Custo por unidade de uso'], linhas: ingredientes.map(i=>[i.nome,i.unidade,i.unidade_uso||i.unidade,moeda(i.custo_medio),decimal(Number(i.fator_conversao)||1,4),moeda(Number(i.custo_medio)/(Number(i.fator_conversao)||1),4)]) },
            lotes: { titulo: 'Lotes e validade', indicadores: [['Lotes registrados',decimal(lotes.length,0)],['Vencidos',decimal(lotes.filter(l=>situacao(l)==='Vencido').length,0)],['Vencem em até 7 dias',decimal(lotes.filter(l=>['Vence hoje','Vence em breve'].includes(situacao(l))).length,0)]], colunas: ['Ingrediente','Lote','Quantidade','Unidade','Validade','Situação'], linhas: lotes.map(l=>[l.ingrediente_nome,l.lote,decimal(l.quantidade,3),l.unidade,dataBR(l.data_validade),situacao(l)]), nota: 'Posição dos lotes retornados pelo sistema na data de emissão.' },
            analise: { titulo: 'Análise de vendas', indicadores: vendas ? [['Faturamento',moeda(vendas.faturamento_geral)],['Lucro bruto estimado',moeda(vendas.lucro_geral)],['Margem estimada',decimal(vendas.margem_geral,1)+'%']] : [], colunas: ['Produto','Quantidade','Faturamento','Custo unitário estimado','Lucro bruto estimado','Margem'], linhas: (analiseVendas?.produtos||[]).map(p=>[p.produto_nome,decimal(p.total_vendido,3),moeda(p.faturamento_total),moeda(p.custo),moeda(p.lucro_total),decimal(p.margem,1)+'%']), nota: 'Todo o histórico de comandas finalizadas. Rentabilidade estimada pelos custos atuais dos ingredientes, sem despesas operacionais e tributos.' }
        };
    };
    const emitirPDF = async (titulo, tipos) => {
        try {
            const secoes = secoesPDF();
            await gerarRelatorioPDF({ titulo, usuario, estabelecimento: usuario?.estabelecimento_nome, periodo: tipos.includes('analise') ? 'Vendas: todo o histórico; cadastros: posição atual' : 'Posição atual', secoes: tipos.map(t=>secoes[t]) });
            toast.success('PDF gerado com sucesso!');
        } catch (erro) { console.error(erro); toast.error('Não foi possível gerar o PDF.'); }
    };

    const exportarAnaliseVendasExcel = () => {
        if (!analiseVendas || !analiseVendas.produtos) {
            toast.warning('Nenhum dado de venda disponível');
            return;
        }

        const dados = analiseVendas.produtos.map(p => ({
            'Produto': p.produto_nome,
            'Quantidade Vendida': parseFloat(p.total_vendido),
            'Faturamento Total': parseFloat(p.faturamento_total),
            'Custo Unitário': parseFloat(p.custo),
            'Lucro Total': parseFloat(p.lucro_total),
            'Margem (%)': parseFloat(p.margem).toFixed(1) + '%'
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(dados);
        XLSX.utils.book_append_sheet(wb, ws, 'Analise Vendas');

        if (analiseVendas.resumo) {
            const resumoDados = [{
                'Faturamento Total': parseFloat(analiseVendas.resumo.faturamento_geral).toFixed(2),
                'Lucro Total': parseFloat(analiseVendas.resumo.lucro_geral).toFixed(2),
                'Margem Geral': parseFloat(analiseVendas.resumo.margem_geral).toFixed(1) + '%',
                'Total Produtos': analiseVendas.resumo.total_produtos
            }];
            const wsResumo = XLSX.utils.json_to_sheet(resumoDados);
            XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo');
        }

        XLSX.writeFile(wb, `analise_vendas_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Excel gerado com sucesso!');
    };

    const exportarAnaliseVendasPDF = () => emitirPDF('Análise de vendas', ['analise']);

    const exportarProdutosExcel = () => {
        const dados = produtos.map(p => ({
            'Produto': p.nome,
            'Categoria': p.categoria || '-',
            'Preco Venda': parseFloat(p.preco_venda),
            'Custo Preparo': parseFloat(p.custo),
            'Margem de Lucro': p.margem + '%',
            'Lucro (R$)': (parseFloat(p.preco_venda) - parseFloat(p.custo)).toFixed(2)
        }));
        const ws = XLSX.utils.json_to_sheet(dados);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Produtos');
        XLSX.writeFile(wb, `produtos_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Excel gerado com sucesso!');
    };

    const exportarProdutosPDF = () => emitirPDF('Relatório de produtos', ['produtos']);

    const exportarIngredientesExcel = () => {
        const dados = ingredientes.map(i => ({
            'Ingrediente': i.nome,
            'Unidade Compra': i.unidade,
            'Unidade Uso': i.unidade_uso || i.unidade,
            'Custo Compra': parseFloat(i.custo_medio),
            'Fator Conversao': parseFloat(i.fator_conversao) || 1,
            'Custo Unitario': (parseFloat(i.custo_medio) / (parseFloat(i.fator_conversao) || 1)).toFixed(4)
        }));
        const ws = XLSX.utils.json_to_sheet(dados);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Ingredientes');
        XLSX.writeFile(wb, `ingredientes_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Excel gerado com sucesso!');
    };

    const exportarIngredientesPDF = () => emitirPDF('Relatório de ingredientes', ['ingredientes']);

    const exportarLotesExcel = () => {
        const dados = lotes.map(l => {
            const dias = Math.ceil((new Date(l.data_validade) - new Date()) / (1000 * 60 * 60 * 24));
            let status = 'OK';
            if (dias < 0) status = 'Vencido';
            else if (dias === 0) status = 'Vence Hoje';
            else if (dias <= 7) status = 'Vence em breve';
            
            return {
                'Ingrediente': l.ingrediente_nome,
                'Lote': l.lote || '-',
                'Quantidade': l.quantidade,
                'Unidade': l.unidade,
                'Data Validade': formatarDataBR(l.data_validade),
                'Dias Restantes': dias,
                'Status': status
            };
        });
        const ws = XLSX.utils.json_to_sheet(dados);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Lotes');
        XLSX.writeFile(wb, `lotes_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Excel gerado com sucesso!');
    };

    const exportarLotesPDF = () => emitirPDF('Relatório de lotes e validade', ['lotes']);

    const exportarRelatorioCompletoExcel = () => {
        const dados = {
            'Produtos': produtos.map(p => ({
                'Produto': p.nome,
                'Categoria': p.categoria || '-',
                'Preco': parseFloat(p.preco_venda),
                'Custo': parseFloat(p.custo),
                'Margem': p.margem + '%',
                'Lucro': (parseFloat(p.preco_venda) - parseFloat(p.custo)).toFixed(2)
            })),
            'Ingredientes': ingredientes.map(i => ({
                'Ingrediente': i.nome,
                'Unid. Compra': i.unidade,
                'Unid. Uso': i.unidade_uso || i.unidade,
                'Custo': parseFloat(i.custo_medio),
                'Fator': parseFloat(i.fator_conversao) || 1,
                'Custo Unitario': (parseFloat(i.custo_medio) / (parseFloat(i.fator_conversao) || 1)).toFixed(4)
            })),
            'Lotes': lotes.map(l => ({
                'Ingrediente': l.ingrediente_nome,
                'Lote': l.lote || '-',
                'Quantidade': l.quantidade,
                'Validade': formatarDataBR(l.data_validade)
            }))
        };

        if (analiseVendas && analiseVendas.produtos && analiseVendas.produtos.length > 0) {
            dados['Analise Vendas'] = analiseVendas.produtos.map(p => ({
                'Produto': p.produto_nome,
                'Quantidade': parseFloat(p.total_vendido),
                'Faturamento': parseFloat(p.faturamento_total),
                'Lucro': parseFloat(p.lucro_total),
                'Margem': parseFloat(p.margem).toFixed(1) + '%'
            }));
        }

        const wb = XLSX.utils.book_new();
        
        Object.keys(dados).forEach(sheetName => {
            const ws = XLSX.utils.json_to_sheet(dados[sheetName]);
            XLSX.utils.book_append_sheet(wb, ws, sheetName);
        });

        XLSX.writeFile(wb, `relatorio_completo_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Relatório completo gerado com sucesso!');
    };

    const exportarRelatorioCompletoPDF = () => emitirPDF('Relatório gerencial completo', ['produtos', 'ingredientes', 'lotes', 'analise']);

    const abrirPreview = (tipo) => {
        setPreview(tipo);
    };

    const fecharPreview = () => {
        setPreview(null);
    };

    const getDadosPreview = () => {
        if (preview === 'produtos') {
            return {
                titulo: 'Produtos',
                cabecalho: ['Produto', 'Categoria', 'Preco', 'Custo', 'Margem', 'Lucro'],
                dados: produtos.slice(0, 5).map(p => [
                    p.nome,
                    p.categoria || '-',
                    `R$ ${formatarDecimal(parseFloat(p.preco_venda))}`,
                    `R$ ${formatarDecimal(parseFloat(p.custo))}`,
                    `${p.margem}%`,
                    `R$ ${formatarDecimal((parseFloat(p.preco_venda) - parseFloat(p.custo)))}`
                ]),
                total: produtos.length
            };
        }
        if (preview === 'ingredientes') {
            return {
                titulo: 'Ingredientes',
                cabecalho: ['Ingrediente', 'Unid. Compra', 'Unid. Uso', 'Custo', 'Custo Unitario'],
                dados: ingredientes.slice(0, 5).map(i => [
                    i.nome,
                    i.unidade,
                    i.unidade_uso || i.unidade,
                    `R$ ${formatarDecimal(parseFloat(i.custo_medio))}`,
                    `R$ ${(parseFloat(i.custo_medio) / (parseFloat(i.fator_conversao) || 1)).toFixed(4).replace('.', ',')}`
                ]),
                total: ingredientes.length
            };
        }
        if (preview === 'lotes') {
            return {
                titulo: 'Lotes',
                cabecalho: ['Ingrediente', 'Lote', 'Quantidade', 'Validade'],
                dados: lotes.slice(0, 5).map(l => [
                    l.ingrediente_nome,
                    l.lote || '-',
                    `${l.quantidade} ${l.unidade}`,
                    formatarDataBR(l.data_validade)
                ]),
                total: lotes.length
            };
        }
        if (preview === 'analise') {
            if (!analiseVendas || !analiseVendas.produtos || analiseVendas.produtos.length === 0) {
                return {
                    titulo: 'Análise de Vendas',
                    cabecalho: ['Nenhum dado disponível'],
                    dados: [],
                    total: 0
                };
            }
            return {
                titulo: 'Análise de Vendas',
                cabecalho: ['Produto', 'Quantidade', 'Faturamento', 'Lucro', 'Margem'],
                dados: analiseVendas.produtos.slice(0, 5).map(p => [
                    p.produto_nome,
                    parseFloat(p.total_vendido),
                    `R$ ${formatarDecimal(parseFloat(p.faturamento_total))}`,
                    `R$ ${formatarDecimal(parseFloat(p.lucro_total))}`,
                    `${parseFloat(p.margem).toFixed(1)}%`
                ]),
                total: analiseVendas.produtos.length
            };
        }
        return null;
    };

    const previewData = getDadosPreview();

    useEffect(() => {
        if (!dropdownAberto) return;
        const fechar = e => {
            if (e.key === 'Escape' || (e.type === 'pointerdown' && !e.target.closest('.rel-export'))) setDropdownAberto(false);
        };
        document.addEventListener('pointerdown', fechar);
        document.addEventListener('keydown', fechar);
        return () => {
            document.removeEventListener('pointerdown', fechar);
            document.removeEventListener('keydown', fechar);
        };
    }, [dropdownAberto]);

    const relatorios = [
        { id: 'analise', titulo: 'Análise de vendas', Icon: FiBarChart2, cor: 'vendas', descricao: 'Faturamento, custos, margens e desempenho dos produtos.', total: analiseVendas?.produtos?.length || 0, unidade: 'Produtos com venda', excel: exportarAnaliseVendasExcel, pdf: exportarAnaliseVendasPDF },
        { id: 'produtos', titulo: 'Produtos', Icon: FiPackage, cor: 'produtos', descricao: 'Produtos cadastrados, preços e informações comerciais.', total: produtos.length, unidade: 'Registros', excel: exportarProdutosExcel, pdf: exportarProdutosPDF },
        { id: 'ingredientes', titulo: 'Ingredientes', Icon: FiBox, cor: 'ingredientes', descricao: 'Ingredientes, unidades de medida e custos cadastrados.', total: ingredientes.length, unidade: 'Registros', excel: exportarIngredientesExcel, pdf: exportarIngredientesPDF },
        { id: 'lotes', titulo: 'Lotes e validade', Icon: FiCalendar, cor: 'lotes', descricao: 'Controle dos lotes, quantidades e datas de validade.', total: lotes.length, unidade: 'Registros', excel: exportarLotesExcel, pdf: exportarLotesPDF }
    ];

    return (
        <div className="rel-page">
            <PageHeader><div><h1>Relatórios</h1><p className="text-muted">Consulte e exporte os dados do seu estabelecimento.</p></div></PageHeader>
            <Card className="card rel-completo">
                <span className="rel-symbol rel-produtos"><FiDownload /></span>
                <div className="rel-completo-text"><h2>Relatório completo</h2><p>Reúna todos os relatórios em um único arquivo.</p></div>
                <div className="rel-export">
                    <Button type="button" className="btn btn-primary" disabled={loading} aria-expanded={dropdownAberto} onClick={() => setDropdownAberto(!dropdownAberto)}><FiDownload /> Exportar <FiChevronDown /></Button>
                    {dropdownAberto && <div className="rel-menu">
                        <Button className="btn rel-excel" onClick={() => { setDropdownAberto(false); exportarRelatorioCompletoExcel(); }}><FiFile /> Excel</Button>
                        <Button className="btn rel-pdf" onClick={() => { setDropdownAberto(false); exportarRelatorioCompletoPDF(); }}><FiFileText /> PDF</Button>
                    </div>}
                </div>
            </Card>
            <h2 className="rel-section-title">Relatórios disponíveis</h2>
            <div className="rel-grid">
                {relatorios.map(({ id, titulo, Icon, cor, descricao, total, unidade, excel, pdf }) => (
                    <Card key={id} className="card rel-card">
                        <div className="rel-content">
                            <div className="rel-heading"><span className={`rel-symbol rel-${cor}`}><Icon /></span><h3>{titulo}</h3></div>
                            <p>{descricao}</p>
                            <div className="rel-count"><strong>{loading ? <Skeleton width={55} height={27}/> : total}</strong><span>{unidade}</span></div>
                        </div>
                        <div className="rel-actions">
                            <Button className="btn btn-secondary rel-excel" disabled={loading || !total} onClick={excel}><FiFile /> Excel</Button>
                            <Button className="btn btn-secondary rel-pdf" disabled={loading || !total} onClick={pdf}><FiFileText /> PDF</Button>
                            <Button className="btn btn-primary" disabled={loading} onClick={() => abrirPreview(id)}><FiEye /> Prévia</Button>
                        </div>
                    </Card>
                ))}
            </div>
            {preview && previewData && <VisualizarRelatorioModal fecharPreview={fecharPreview} previewData={previewData} />}
        </div>
    );
}

export default Relatorios;
