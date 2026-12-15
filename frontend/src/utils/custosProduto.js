export function calcularCustoInsumo(insumo) {
    const custo = Number(insumo.custo_medio);
    const fator = Number(insumo.fator_conversao);
    const quantidade = Number(insumo.quantidade);

    if (
        insumo.custo_medio == null ||
        insumo.custo_medio === '' ||
        !Number.isFinite(custo) ||
        custo < 0 ||
        !Number.isFinite(fator) ||
        fator <= 0 ||
        !Number.isFinite(quantidade) ||
        quantidade <= 0
    ) {
        return null;
    }

    return custo / fator * quantidade;
}

export function calcularCustoFicha(insumos) {
    if (!Array.isArray(insumos) || !insumos.length) return null;

    const custos = insumos.map(calcularCustoInsumo);

    if (custos.some(custo => custo === null)) return null;

    return custos.reduce((total, custo) => total + custo, 0);
}