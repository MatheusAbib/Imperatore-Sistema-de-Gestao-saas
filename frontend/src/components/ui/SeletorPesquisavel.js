import React, { useEffect, useRef, useState } from 'react';
import { FiSearch, FiChevronDown, FiChevronUp, FiCheck } from 'react-icons/fi';
import { correspondeBusca } from '../../utils/busca';
import '../../assets/css/SeletorPesquisavel.css';

export default function SeletorPesquisavel({
    opcoes = [],
    value,
    onChange,
    placeholder = 'Selecione uma opção',
    buscaPlaceholder = 'Buscar...',
    disabled = false
}) {
    const [aberto, setAberto] = useState(false);
    const [busca, setBusca] = useState('');
    const referencia = useRef(null);
    const campo = useRef(null);
    const selecionado = opcoes.find(opcao => String(opcao.value) === String(value));

    const filtrados = opcoes.filter(opcao =>
        correspondeBusca(`${opcao.label} ${opcao.descricao || ''}`, busca)
    );

    const fechar = () => {
        setAberto(false);
        setBusca('');
    };

    useEffect(() => {
        if (!aberto) return;

        campo.current?.focus();

        const cliqueFora = event => {
            if (!referencia.current?.contains(event.target)) {
                setAberto(false);
                setBusca('');
            }
        };

        document.addEventListener('pointerdown', cliqueFora);

        return () => document.removeEventListener('pointerdown', cliqueFora);
    }, [aberto]);

    useEffect(() => {
        if (disabled) {
            setAberto(false);
            setBusca('');
        }
    }, [disabled]);

    const selecionar = opcao => {
        onChange(String(opcao.value));
        fechar();
    };

    return (
        <div
            className="sp-container"
            ref={referencia}
            onKeyDown={event => {
                if (event.key === 'Escape' && aberto) {
                    event.stopPropagation();
                    fechar();
                }
            }}
        >
            <button
                type="button"
                className={`sp-trigger ${aberto ? 'sp-aberto' : ''}`}
                disabled={disabled}
                aria-expanded={aberto}
                aria-label={placeholder}
                onClick={() => aberto ? fechar() : setAberto(true)}
            >
                <span className={selecionado ? '' : 'sp-placeholder'}>
                    {selecionado?.label || placeholder}
                </span>
                {aberto ? <FiChevronUp size={17}/> : <FiChevronDown size={17}/>}
            </button>

            {aberto && (
                <div className="sp-dropdown">
                    <div className="sp-busca">
                        <FiSearch size={17}/>
                        <input
                            ref={campo}
                            type="text"
                            value={busca}
                            placeholder={buscaPlaceholder}
                            aria-label={buscaPlaceholder}
                            onChange={event => setBusca(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    if (filtrados.length) selecionar(filtrados[0]);
                                }
                            }}
                        />
                    </div>

                    <div className="sp-opcoes">
                        {filtrados.length ? filtrados.map(opcao => (
                            <button
                                type="button"
                                key={opcao.value}
                                className={`sp-opcao ${String(value) === String(opcao.value) ? 'sp-selecionado' : ''}`}
                                onClick={() => selecionar(opcao)}
                            >
                                <div className="sp-opcao-texto">
                                    <strong>{opcao.label}</strong>
                                    {opcao.descricao && <small>{opcao.descricao}</small>}
                                </div>
                                {String(value) === String(opcao.value) && <FiCheck size={16}/>}
                            </button>
                        )) : (
                            <div className="sp-vazio">
                                <FiSearch size={20}/>
                                <span>Nenhum resultado encontrado</span>
                            </div>
                        )}
                    </div>

                    <div className="sp-rodape">
                        {filtrados.length} de {opcoes.length} opções
                    </div>
                </div>
            )}
        </div>
    );
}