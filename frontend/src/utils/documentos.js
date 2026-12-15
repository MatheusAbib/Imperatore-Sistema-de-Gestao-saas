import { formatarCPF, formatarCNPJ } from './mascaras';

export const formatarDocumento = valor => {
    const numero = String(valor ?? '').replace(/\D/g, '').slice(0, 14);
    return numero.length <= 11 ? formatarCPF(numero) : formatarCNPJ(numero);
};

const validarDocumento = valor => {
    const texto = String(valor ?? '').trim();

    if (!texto) return true;
    if (!/^[0-9./-]+$/.test(texto)) return false;

    const numero = texto.replace(/\D/g, '');

    if (![11, 14].includes(numero.length)) return false;
    if (/^(\d)\1+$/.test(numero)) return false;

    const digitos = [...numero].map(Number);

    const calcular = (base, pesos) => {
        const soma = pesos.reduce((total, peso, i) => total + base[i] * peso, 0);
        const resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    };

    if (numero.length === 11) {
        const primeiro = calcular(digitos, [10,9,8,7,6,5,4,3,2]);
        const segundo = calcular(digitos, [11,10,9,8,7,6,5,4,3,2]);
        return primeiro === digitos[9] && segundo === digitos[10];
    }

    const primeiro = calcular(digitos, [5,4,3,2,9,8,7,6,5,4,3,2]);
    const segundo = calcular(digitos, [6,5,4,3,2,9,8,7,6,5,4,3,2]);

    return primeiro === digitos[12] && segundo === digitos[13];
};
export { validarDocumento };
