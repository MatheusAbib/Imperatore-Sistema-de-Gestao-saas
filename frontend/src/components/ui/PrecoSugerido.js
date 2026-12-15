import React, { useId, useState } from 'react';
import { FiDollarSign, FiInfo, FiCheck, FiPercent } from 'react-icons/fi';
import '../../assets/css/ConfiguracaoProduto.css';

const moeda = valor => Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

export default function PrecoSugerido({ custo, tipoProduto, onAplicar }) {
    const campoId = useId();
    const [margem, setMargem] = useState('40');
    const [precoAplicado, setPrecoAplicado] = useState(null);

    const custoNumerico = Number(custo);
    const margemNumerica = Number(margem);
    const custoConhecido = custo != null && custo !== '' && Number.isFinite(custoNumerico) && custoNumerico >= 0;
    const custoValido = custoConhecido && custoNumerico > 0;
    const margemValida = margem !== '' && Number.isFinite(margemNumerica) && margemNumerica >= 0 && margemNumerica < 100;
    const valido = custoValido && margemValida;
    const sugerido = valido ? Math.ceil(custoNumerico / (1 - margemNumerica / 100) * 100 - 1e-9) / 100 : null;

    const orientacao = !custoConhecido
        ? tipoProduto === 'sem_estoque' ? 'Informe o custo manual por venda.' : tipoProduto === 'revenda'
            ? 'Confira o custo e a quantidade do insumo vinculado.'
            : 'Configure os insumos e suas quantidades na ficha técnica para calcular o preço sugerido.'
        : !custoValido
            ? 'O custo total é zero. Informe custos positivos para simular o preço de venda.'
            : !margemValida
                ? 'Informe uma margem maior ou igual a 0% e menor que 100%.'
                : 'A margem considera o custo informado, sem descontar impostos ou despesas operacionais.';

    return (
        <section className="cp-painel cp-calculadora">
            <header className="cp-calculadora-cabecalho">
                <span className="cp-icone cp-destaque">
                    <FiDollarSign size={21}/>
                </span>
                <div>
                    <h4>Calculadora de preço</h4>
                    <p>Simule o preço de venda pela margem desejada.</p>
                </div>
            </header>

            <div className="cp-calculadora-grid">
                <div className="cp-custo">
                    <span>{tipoProduto === 'sem_estoque' ? 'Custo manual por venda' : tipoProduto === 'revenda' ? 'Custo de aquisição' : 'Custo pela ficha técnica'}</span>
                    <strong>{custoConhecido ? moeda(custoNumerico) : 'Não calculado'}</strong>
                </div>

                <div className="cp-margem">
                    <label htmlFor={campoId}>Margem desejada</label>
                    <div className="cp-input">
                        <input
                            id={campoId}
                            type="number"
                            min="0"
                            max="99.99"
                            step="any"
                            value={margem}
                            onChange={event => {
                                setMargem(event.target.value);
                                setPrecoAplicado(null);
                            }}
                        />
                        <FiPercent size={16}/>
                    </div>
                </div>
            </div>

            <div className="cp-resultado">
                <div>
                    <span>Preço sugerido</span>
                    <strong>{valido ? moeda(sugerido) : '—'}</strong>
                </div>

                <div>
                    <span>Lucro bruto por venda</span>
                    <strong>{valido ? moeda(sugerido - custoNumerico) : '—'}</strong>
                </div>
            </div>

            <div className="cp-orientacao">
                <FiInfo size={16}/>
                <p>{orientacao}</p>
            </div>

            {onAplicar && (
                <div className="cp-calculadora-acoes">
                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!valido}
                        onClick={() => {
                            onAplicar(sugerido.toFixed(2));
                            setPrecoAplicado(sugerido);
                        }}
                    >
                        <FiCheck size={16}/>
                        {valido && precoAplicado === sugerido ? 'Preço aplicado' : 'Aplicar preço sugerido'}
                    </button>
                </div>
            )}
        </section>
    );
}
