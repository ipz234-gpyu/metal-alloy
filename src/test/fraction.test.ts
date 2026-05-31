import { describe, it, expect } from 'vitest';
import {
  create,
  fromNumber,
  add,
  subtract,
  multiply,
  divide,
  negate,
  inverse,
  abs,
  compare,
  equals,
  isZero,
  isPositive,
  isNegative,
  toString,
  ZERO,
  ONE,
  NEGATIVE_ONE,
} from '../shared/math/fraction';

describe('Fraction', () => {
  describe('create', () => {
    it('створює дріб з цілих чисел', () => {
      const f = create(3n, 4n);
      expect(f.numerator).toBe(3n);
      expect(f.denominator).toBe(4n);
    });

    it('автоматично спрощує дріб', () => {
      const f = create(6n, 8n);
      expect(f.numerator).toBe(3n);
      expect(f.denominator).toBe(4n);
    });

    it('нормалізує від\'ємний знаменник', () => {
      const f = create(3n, -4n);
      expect(f.numerator).toBe(-3n);
      expect(f.denominator).toBe(4n);
    });

    it('створює нуль як 0/1', () => {
      const f = create(0n, 5n);
      expect(f.numerator).toBe(0n);
      expect(f.denominator).toBe(1n);
    });

    it('кидає помилку при нульовому знаменнику', () => {
      expect(() => create(1n, 0n)).toThrow('Denominator cannot be zero');
    });
  });

  describe('fromNumber', () => {
    it('створює дріб з цілого числа', () => {
      const f = fromNumber(5n);
      expect(f.numerator).toBe(5n);
      expect(f.denominator).toBe(1n);
    });
  });

  describe('add', () => {
    it('додає два дроби', () => {
      const a = create(1n, 2n);
      const b = create(1n, 3n);
      const result = add(a, b);
      expect(result.numerator).toBe(5n);
      expect(result.denominator).toBe(6n);
    });

    it('додає з автоматичним спрощенням', () => {
      const a = create(1n, 4n);
      const b = create(1n, 4n);
      const result = add(a, b);
      expect(result.numerator).toBe(1n);
      expect(result.denominator).toBe(2n);
    });
  });

  describe('subtract', () => {
    it('віднімає два дроби', () => {
      const a = create(3n, 4n);
      const b = create(1n, 4n);
      const result = subtract(a, b);
      expect(result.numerator).toBe(1n);
      expect(result.denominator).toBe(2n);
    });
  });

  describe('multiply', () => {
    it('множить два дроби', () => {
      const a = create(2n, 3n);
      const b = create(3n, 4n);
      const result = multiply(a, b);
      expect(result.numerator).toBe(1n);
      expect(result.denominator).toBe(2n);
    });
  });

  describe('divide', () => {
    it('ділить два дроби', () => {
      const a = create(1n, 2n);
      const b = create(1n, 4n);
      const result = divide(a, b);
      expect(result.numerator).toBe(2n);
      expect(result.denominator).toBe(1n);
    });

    it('кидає помилку при діленні на нуль', () => {
      const a = create(1n, 2n);
      expect(() => divide(a, ZERO)).toThrow('Division by zero');
    });
  });

  describe('negate', () => {
    it('змінює знак дробу', () => {
      const f = create(3n, 4n);
      const result = negate(f);
      expect(result.numerator).toBe(-3n);
      expect(result.denominator).toBe(4n);
    });
  });

  describe('inverse', () => {
    it('обертає дріб', () => {
      const f = create(3n, 4n);
      const result = inverse(f);
      expect(result.numerator).toBe(4n);
      expect(result.denominator).toBe(3n);
    });

    it('кидає помилку при оберненні нуля', () => {
      expect(() => inverse(ZERO)).toThrow('Cannot invert zero');
    });
  });

  describe('abs', () => {
    it('повертає модуль від\'ємного дробу', () => {
      const f = create(-3n, 4n);
      const result = abs(f);
      expect(result.numerator).toBe(3n);
      expect(result.denominator).toBe(4n);
    });

    it('не змінює додатний дріб', () => {
      const f = create(3n, 4n);
      const result = abs(f);
      expect(result.numerator).toBe(3n);
      expect(result.denominator).toBe(4n);
    });
  });

  describe('compare', () => {
    it('порівнює рівні дроби', () => {
      const a = create(1n, 2n);
      const b = create(2n, 4n);
      expect(compare(a, b)).toBe(0);
    });

    it('порівнює менший дріб', () => {
      const a = create(1n, 3n);
      const b = create(1n, 2n);
      expect(compare(a, b)).toBe(-1);
    });

    it('порівнює більший дріб', () => {
      const a = create(2n, 3n);
      const b = create(1n, 2n);
      expect(compare(a, b)).toBe(1);
    });
  });

  describe('equals', () => {
    it('перевіряє рівність дробів', () => {
      const a = create(1n, 2n);
      const b = create(2n, 4n);
      expect(equals(a, b)).toBe(true);
    });

    it('перевіряє нерівність дробів', () => {
      const a = create(1n, 2n);
      const b = create(1n, 3n);
      expect(equals(a, b)).toBe(false);
    });
  });

  describe('isZero, isPositive, isNegative', () => {
    it('перевіряє нуль', () => {
      expect(isZero(ZERO)).toBe(true);
      expect(isZero(ONE)).toBe(false);
    });

    it('перевіряє додатний дріб', () => {
      expect(isPositive(ONE)).toBe(true);
      expect(isPositive(ZERO)).toBe(false);
      expect(isPositive(NEGATIVE_ONE)).toBe(false);
    });

    it('перевіряє від\'ємний дріб', () => {
      expect(isNegative(NEGATIVE_ONE)).toBe(true);
      expect(isNegative(ZERO)).toBe(false);
      expect(isNegative(ONE)).toBe(false);
    });
  });

  describe('toString', () => {
    it('форматує ціле число', () => {
      expect(toString(ONE)).toBe('1');
      expect(toString(create(5n))).toBe('5');
    });

    it('форматує дріб', () => {
      expect(toString(create(1n, 2n))).toBe('1/2');
      expect(toString(create(-3n, 4n))).toBe('-3/4');
    });
  });
});
