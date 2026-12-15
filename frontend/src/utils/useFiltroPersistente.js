import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
export default function useFiltroPersistente(nome, inicial='') {
    const { usuario } = useAuth();
    const chave = `imp:${usuario?.id}:${usuario?.estabelecimento_id}:${nome}`;
    const [valor,setValor] = useState(()=>{try{return sessionStorage.getItem(chave) ?? inicial;}catch{return inicial;}});
    useEffect(()=>{try{sessionStorage.setItem(chave,valor);}catch{}},[chave,valor]);
    return [valor,setValor];
}
