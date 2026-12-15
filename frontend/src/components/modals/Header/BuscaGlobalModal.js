import React, { useEffect, useRef } from 'react';
import { FiSearch, FiX, FiChevronRight } from 'react-icons/fi';
import { Modal, ModalHeader, ModalBody, ModalClose, ModalFooter } from '../../ui';

export default function BuscaGlobalModal({ busca, setBusca, indice, setIndice, resultados, grupos, termos, estado, selecionar, titulo, onClose }) {
    const input = useRef(null);
    useEffect(() => { input.current?.focus(); }, []);
    return (
        <Modal className="modal bg-modal" onClose={onClose}>
        <ModalHeader>
        <h3>Busca global</h3>
        <ModalClose onClick={onClose}>
        <FiX size={20}/>
        </ModalClose>
        </ModalHeader>
        <ModalBody>
        <div className="bg-input">
        <FiSearch size={20}/>
        <input ref={input} aria-label="Pesquisar registros" placeholder="Buscar em todo o estabelecimento..." value={busca} onChange={e=>{setBusca(e.target.value);setIndice(0);}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setIndice(i=>Math.max(0,Math.min(resultados.length-1,i+(e.key==='ArrowDown'?1:-1))));}else if(e.key==='Enter'&&resultados[indice]){e.preventDefault();selecionar(resultados[indice]);}}}/>
        </div>
        <div className="bg-results" aria-live="polite">{estado==='carregando'?<p>Carregando registros...</p>:<>{estado==='parcial'&&<p>Algumas categorias não puderam ser carregadas.</p>}{!termos.length?<div className="bg-empty">
        <FiSearch size={27}/>
        <strong>Encontre seus registros</strong>
        <small>Produtos, insumos, lotes e fornecedores em um só lugar.</small>
        </div>:!resultados.length?<div className="bg-empty">
        <FiSearch size={27}/>
        <strong>Nenhum registro encontrado</strong>
        <small>Tente outro nome ou código.</small>
        </div>:grupos.map(([tipo,label,Icon])=>{const itens=resultados.filter(x=>x.tipo===tipo);return itens.length>0&&<section key={tipo}>
        <h4>{label}</h4>{itens.map(x=>
        <button type="button" key={x.id} className={resultados[indice]===x?'bg-result active':'bg-result'} onClick={()=>selecionar(x)}>
        <Icon size={20}/>
        <span>
        <strong>{titulo(x)}</strong>
        <small>{x.arquivado_em?'Arquivado':x.tipo==='lotes'?`${x.quantidade} ${x.unidade||''}`:x.categoria||x.email||x.unidade||label}</small>
        </span>
        <FiChevronRight/>
        </button>)}</section>;})}</>}</div>
        </ModalBody>
        <ModalFooter className="modal-footer bg-hint">
        <span>
        <kbd>↑</kbd>
        <kbd>↓</kbd> Navegar</span>
        <span>
        <kbd>Enter</kbd> Abrir</span>
        <span>
        <kbd>Esc</kbd> Fechar</span>
        </ModalFooter>
        </Modal>
    );
}
