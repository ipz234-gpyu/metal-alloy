import { create as createFraction } from './fraction';

function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function simplifyFraction(numerator: bigint, denominator: bigint): { numerator: bigint; denominator: bigint } {
  if (denominator === 0n) {
    throw new Error('Denominator cannot be zero');
  }
  
  if (numerator === 0n) {
    return { numerator: 0n, denominator: 1n };
  }
  
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  
  const divisor = gcd(numerator, denominator);
  return {
    numerator: numerator / divisor,
    denominator: denominator / divisor,
  };
}

export function decimalToFraction(decimal: number | string): { numerator: bigint; denominator: bigint } | null {
  if (typeof decimal === 'string') {
    const trimmed = decimal.trim();
    if (!trimmed) return null;
    
    const num = parseFloat(trimmed);
    if (isNaN(num)) return null;
    
    return decimalToFraction(num);
  }
  
  if (isNaN(decimal) || !isFinite(decimal)) {
    return null;
  }
  
  if (Number.isInteger(decimal)) {
    return { numerator: BigInt(decimal), denominator: 1n };
  }
  
  const str = decimal.toString();
  const decimalParts = str.split('.');
  
  if (decimalParts.length !== 2) {
    return { numerator: BigInt(Math.round(decimal)), denominator: 1n };
  }
  
  const integerPart = decimalParts[0];
  const decimalPart = decimalParts[1];
  
  const sign = (decimal < 0) ? -1n : 1n;
  
  const digits = integerPart.replace('-', '') + decimalPart;
  const numerator = BigInt(digits) * sign;
  const denominator = BigInt(Math.pow(10, decimalPart.length));
  
  const simplified = simplifyFraction(numerator, denominator);
  
  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
  };
}

export function parseDecimalOrFraction(str: string): ReturnType<typeof createFraction> | null {
  const trimmed = str.trim();
  if (!trimmed) return null;
  
  if (trimmed.includes('/')) {
    const [num, den] = trimmed.split('/').map(s => s.trim());
    const n = parseInt(num, 10);
    const d = parseInt(den, 10);
    if (isNaN(n) || isNaN(d) || d === 0) return null;
    return createFraction(n, d);
  }
  
  if (trimmed.includes('.')) {
    const result = decimalToFraction(trimmed);
    if (!result) return null;
    return createFraction(result.numerator, result.denominator);
  }
  
  const n = parseInt(trimmed, 10);
  if (isNaN(n)) return null;
  return createFraction(n);
}

