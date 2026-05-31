export type Fraction = {
  readonly numerator: bigint;
  readonly denominator: bigint;
};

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

function simplify(numerator: bigint, denominator: bigint): { numerator: bigint; denominator: bigint } {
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

export function create(numerator: bigint | number, denominator: bigint | number = 1n): Fraction {
  const num = typeof numerator === 'number' ? BigInt(numerator) : numerator;
  const den = typeof denominator === 'number' ? BigInt(denominator) : denominator;
  const simplified = simplify(num, den);
  return {
    numerator: simplified.numerator,
    denominator: simplified.denominator,
  };
}

export function fromNumber(n: number | bigint): Fraction {
  const value = typeof n === 'number' ? BigInt(n) : n;
  return { numerator: value, denominator: 1n };
}

export const ZERO: Fraction = { numerator: 0n, denominator: 1n };
export const ONE: Fraction = { numerator: 1n, denominator: 1n };
export const NEGATIVE_ONE: Fraction = { numerator: -1n, denominator: 1n };

export function add(a: Fraction, b: Fraction): Fraction {
  const numerator = a.numerator * b.denominator + b.numerator * a.denominator;
  const denominator = a.denominator * b.denominator;
  return create(numerator, denominator);
}

export function subtract(a: Fraction, b: Fraction): Fraction {
  const numerator = a.numerator * b.denominator - b.numerator * a.denominator;
  const denominator = a.denominator * b.denominator;
  return create(numerator, denominator);
}

export function multiply(a: Fraction, b: Fraction): Fraction {
  const numerator = a.numerator * b.numerator;
  const denominator = a.denominator * b.denominator;
  return create(numerator, denominator);
}

export function divide(a: Fraction, b: Fraction): Fraction {
  if (b.numerator === 0n) {
    throw new Error('Division by zero');
  }
  const numerator = a.numerator * b.denominator;
  const denominator = a.denominator * b.numerator;
  return create(numerator, denominator);
}

export function negate(f: Fraction): Fraction {
  return { numerator: -f.numerator, denominator: f.denominator };
}

export function inverse(f: Fraction): Fraction {
  if (f.numerator === 0n) {
    throw new Error('Cannot invert zero');
  }
  return create(f.denominator, f.numerator);
}

export function abs(f: Fraction): Fraction {
  return {
    numerator: f.numerator < 0n ? -f.numerator : f.numerator,
    denominator: f.denominator,
  };
}

export function compare(a: Fraction, b: Fraction): -1 | 0 | 1 {
  const left = a.numerator * b.denominator;
  const right = b.numerator * a.denominator;
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function equals(a: Fraction, b: Fraction): boolean {
  return compare(a, b) === 0;
}

export function isZero(f: Fraction): boolean {
  return f.numerator === 0n;
}

export function isPositive(f: Fraction): boolean {
  return f.numerator > 0n;
}

export function isNegative(f: Fraction): boolean {
  return f.numerator < 0n;
}

export function toString(f: Fraction): string {
  if (f.denominator === 1n) {
    return f.numerator.toString();
  }
  return `${f.numerator}/${f.denominator}`;
}

export function toLatex(f: Fraction): string {
  if (f.denominator === 1n) {
    return f.numerator.toString();
  }
  if (f.numerator < 0n) {
    return `-\\frac{${-f.numerator}}{${f.denominator}}`;
  }
  return `\\frac{${f.numerator}}{${f.denominator}}`;
}

export function toNumber(f: Fraction): number {
  return Number(f.numerator) / Number(f.denominator);
}
