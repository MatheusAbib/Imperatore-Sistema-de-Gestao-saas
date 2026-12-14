export const formatarDecimal = (valor) => valor.toFixed(2).replace('.', ',');

export const formatarDataBR = (...args) => new Date(...args).toLocaleDateString('pt-BR');
