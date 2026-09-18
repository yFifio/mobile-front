const onlyDigits = (value: string) => value.replace(/\D/g, '');

export const formatCPF = (value: string) => {
  const digits = onlyDigits(value).slice(0, 11);

  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
};

export const formatCEP = (value: string) => {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2');
};

export const formatPhoneBR = (value: string) => {
  const digits = onlyDigits(value).slice(0, 11);

  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }

  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
};

export const formatAgeRange = (value: string) => {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 1) return digits;
  return `${digits.slice(0, 1)}-${digits.slice(1)}`;
};

const formatMoney = (digits: string) => {
  const normalized = onlyDigits(digits).slice(0, 9) || '0';
  const value = Number(normalized) / 100;

  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatPriceInput = (value: string) => formatMoney(value);

export const digitsOnly = onlyDigits;