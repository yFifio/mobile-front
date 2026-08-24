export const digitsOnly = (value: string) => value.replace(/\D/g, '');

export const lettersOnly = (value: string) => value.replace(/[^a-zA-ZÀ-ÿ]/g, '');

export const formatCpf = (value: string) => {
  const digits = digitsOnly(value).slice(0, 11);

  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
};

export const formatAgeRange = (value: string) => {
  const digits = digitsOnly(value).slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}-${digits.slice(2)}`;
};

export const formatPhone = (value: string) => {
  const digits = digitsOnly(value).slice(0, 11);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const formatZipCode = (value: string) => {
  const digits = digitsOnly(value).slice(0, 8);

  if (digits.length <= 5) return digits;

  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
};

export const formatStateCode = (value: string) =>
  lettersOnly(value)
    .toUpperCase()
    .slice(0, 2);

export const formatCouponCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9_-]/g, '');

export const formatPercentage = (value: string) => {
  const digits = digitsOnly(value).slice(0, 3);

  if (!digits) return '';

  return String(Math.min(Number(digits), 100));
};

export const formatDecimal = (value: string, decimalPlaces = 2) => {
  const normalized = value.replace(/\./g, ',').replace(/[^\d,]/g, '');
  const [integerPart = '', ...rest] = normalized.split(',');
  const decimalPart = rest.join('').slice(0, decimalPlaces);
  const sanitizedInteger = integerPart.replace(/^0+(?=\d)/, '');
  const finalInteger = sanitizedInteger || (normalized.startsWith(',') ? '0' : integerPart);

  if (normalized.includes(',')) {
    return `${finalInteger || '0'},${decimalPart}`;
  }

  return finalInteger;
};