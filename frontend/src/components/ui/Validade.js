import React, { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import { nomesValidade, statusValidade } from '../../utils/estoque';
import '../../assets/css/Validade.css';

export function ValidadeBadge({ data, status }) {
    const chave = status || statusValidade(data);
    return <span className={`imp-validade imp-validade-${chave}`}>{nomesValidade[chave]}</span>;
}

export function FiltroValidade({ value, onChange }) {
    const [aberto, setAberto] = useState(false);
    const ref = useRef(null);
    const gatilho = useRef(null);
    useEffect(() => {
        const fechar = e => { if (!ref.current?.contains(e.target)) setAberto(false); };
        document.addEventListener('pointerdown', fechar);
        return () => document.removeEventListener('pointerdown', fechar);
    }, []);
    return <div className="imp-validade-filtro" ref={ref} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false); }} onKeyDown={e => { if (e.key === 'Escape' && aberto) { e.stopPropagation(); setAberto(false); gatilho.current?.focus(); } }}>
        <button ref={gatilho} type="button" className="imp-validade-gatilho" aria-label="Filtrar validade" aria-expanded={aberto} onClick={() => setAberto(v => !v)}>{value === 'todos' ? 'Todas as validades' : <ValidadeBadge status={value}/>}<FiChevronDown/></button>
        {aberto && <div className="imp-validade-opcoes" role="group" aria-label="Opções de validade">{['todos', ...Object.keys(nomesValidade)].map(k => <button key={k} type="button" aria-pressed={value === k} onClick={() => { onChange(k); setAberto(false); gatilho.current?.focus(); }}>{k === 'todos' ? 'Todas as validades' : <ValidadeBadge status={k}/>} {value === k && <FiCheck/>}</button>)}</div>}
    </div>;
}
