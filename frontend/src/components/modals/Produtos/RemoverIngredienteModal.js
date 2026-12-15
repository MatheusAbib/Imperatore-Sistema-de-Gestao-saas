import React, { useState } from 'react';
import ConfirmarDesvinculoModal from '../ConfirmarDesvinculoModal';

export default function RemoverIngredienteModal({
    confirmarRemocaoIngrediente,
    modalRemoverIngrediente,
    setModalRemoverIngrediente
}) {
    const [processando, setProcessando] = useState(false);

    const confirmar = async () => {
        if (processando) return;

        setProcessando(true);

        try {
            await confirmarRemocaoIngrediente();
        } finally {
            setProcessando(false);
        }
    };

    return (
        <ConfirmarDesvinculoModal
            titulo={modalRemoverIngrediente.revenda ? 'Desvincular estoque' : 'Desvincular insumo'}
            processando={processando}
            onClose={() => setModalRemoverIngrediente(null)}
            onConfirmar={confirmar}
        >
            Desvincular o {modalRemoverIngrediente.revenda ? 'item de estoque' : 'insumo'} <strong>{modalRemoverIngrediente.nome}</strong> de <strong>{modalRemoverIngrediente.produtoNome}</strong>? O cadastro, o saldo e o histórico de estoque serão preservados.
        </ConfirmarDesvinculoModal>
    );
}