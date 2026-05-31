import { describe, it, expect } from 'vitest';
import {
  create,
  fromFraction,
  fromNumber,
  fromM,
  add,
  subtract,
  multiplyByFraction,
  multiplyByNumber,
  negate,
  compare,
  equals,
  isZero,
  isPositive,
  isNegative,
  hasM,
  toString,
  ZERO,
  M,
  NEGATIVE_M,
} from '../shared/math/big-m';
import { create as createFraction } from '../shared/math/fraction';

describe('BigMNumber', () => {
  describe('create', () => {
    it('створює BigMNumber з коефіцієнтом M та константою', () => {
      const b = create(2n, 5n);
      expect(b.mCoefficient.numerator).toBe(2n);
      expect(b.constant.numerator).toBe(5n);
    });

    it('створює BigMNumber тільки з M', () => {
      const b = create(3n);
      expect(b.mCoefficient.numerator).toBe(3n);
      expect(b.constant.numerator).toBe(0n);
    });
  });

  describe('fromFraction', () => {
    it('створює BigMNumber з дробу (тільки константа)', () => {
      const f = createFraction(7n);
      const b = fromFraction(f);
      expect(b.mCoefficient.numerator).toBe(0n);
      expect(b.constant.numerator).toBe(7n);
    });
  });

  describe('fromM', () => {
    it('створює чистий M', () => {
      const b = fromM();
      expect(b.mCoefficient.numerator).toBe(1n);
      expect(b.constant.numerator).toBe(0n);
    });

    it('створює kM', () => {
      const b = fromM(3n);
      expect(b.mCoefficient.numerator).toBe(3n);
      expect(b.constant.numerator).toBe(0n);
    });
  });

  describe('add', () => {
    it('додає два BigMNumber', () => {
      const a = create(2n, 3n);
      const b = create(1n, 5n);
      const result = add(a, b);
      expect(result.mCoefficient.numerator).toBe(3n);
      expect(result.constant.numerator).toBe(8n);
    });
  });

  describe('subtract', () => {
    it('віднімає два BigMNumber', () => {
      const a = create(3n, 10n);
      const b = create(1n, 4n);
      const result = subtract(a, b);
      expect(result.mCoefficient.numerator).toBe(2n);
      expect(result.constant.numerator).toBe(6n);
    });
  });

  describe('multiplyByFraction', () => {
    it('множить BigMNumber на дріб', () => {
      const b = create(2n, 6n);
      const f = createFraction(1n, 2n);
      const result = multiplyByFraction(b, f);
      expect(result.mCoefficient.numerator).toBe(1n);
      expect(result.constant.numerator).toBe(3n);
    });
  });

  describe('multiplyByNumber', () => {
    it('множить BigMNumber на число', () => {
      const b = create(2n, 3n);
      const result = multiplyByNumber(b, 3n);
      expect(result.mCoefficient.numerator).toBe(6n);
      expect(result.constant.numerator).toBe(9n);
    });
  });

  describe('negate', () => {
    it('змінює знак BigMNumber', () => {
      const b = create(2n, 5n);
      const result = negate(b);
      expect(result.mCoefficient.numerator).toBe(-2n);
      expect(result.constant.numerator).toBe(-5n);
    });
  });

  describe('compare', () => {
    it('порівнює за коефіцієнтом M (більший M перемагає)', () => {
      const a = create(2n, 1n);
      const b = create(1n, 1000n);
      expect(compare(a, b)).toBe(1);
    });

    it('порівнює за константою при рівних M', () => {
      const a = create(1n, 10n);
      const b = create(1n, 5n);
      expect(compare(a, b)).toBe(1);
    });

    it('порівнює рівні BigMNumber', () => {
      const a = create(2n, 5n);
      const b = create(2n, 5n);
      expect(compare(a, b)).toBe(0);
    });

    it('від\'ємний M менший за нуль', () => {
      const a = create(-1n, 50n);
      expect(compare(a, ZERO)).toBe(-1);
    });
  });

  describe('equals', () => {
    it('перевіряє рівність', () => {
      const a = create(2n, 5n);
      const b = create(2n, 5n);
      expect(equals(a, b)).toBe(true);
    });

    it('перевіряє нерівність', () => {
      const a = create(2n, 5n);
      const b = create(2n, 6n);
      expect(equals(a, b)).toBe(false);
    });
  });

  describe('isZero, isPositive, isNegative', () => {
    it('перевіряє нуль', () => {
      expect(isZero(ZERO)).toBe(true);
      expect(isZero(M)).toBe(false);
    });

    it('перевіряє додатний', () => {
      expect(isPositive(M)).toBe(true);
      expect(isPositive(fromNumber(5n))).toBe(true);
      expect(isPositive(NEGATIVE_M)).toBe(false);
    });

    it('перевіряє від\'ємний', () => {
      expect(isNegative(NEGATIVE_M)).toBe(true);
      expect(isNegative(fromNumber(-5n))).toBe(true);
      expect(isNegative(M)).toBe(false);
    });
  });

  describe('hasM', () => {
    it('перевіряє наявність M', () => {
      expect(hasM(M)).toBe(true);
      expect(hasM(create(2n, 5n))).toBe(true);
      expect(hasM(fromNumber(5n))).toBe(false);
      expect(hasM(ZERO)).toBe(false);
    });
  });

  describe('toString', () => {
    it('форматує нуль', () => {
      expect(toString(ZERO)).toBe('0');
    });

    it('форматує чистий M', () => {
      expect(toString(M)).toBe('M');
    });

    it('форматує -M', () => {
      expect(toString(NEGATIVE_M)).toBe('-M');
    });

    it('форматує kM', () => {
      expect(toString(create(3n))).toBe('3M');
    });

    it('форматує M + const', () => {
      expect(toString(create(1n, 5n))).toBe('M + 5');
    });

    it('форматує M - const', () => {
      expect(toString(create(1n, -5n))).toBe('M - 5');
    });

    it('форматує тільки константу', () => {
      expect(toString(fromNumber(7n))).toBe('7');
    });
  });
});
