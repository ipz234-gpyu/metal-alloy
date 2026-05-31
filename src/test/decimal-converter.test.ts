import { describe, it, expect } from 'vitest';
import { decimalToFraction, parseDecimalOrFraction } from '../shared/math/decimal-converter';
import { create as createFraction, equals as equalsFraction } from '../shared/math/fraction';

describe('decimalToFraction', () => {
  it('конвертує ціле число', () => {
    const result = decimalToFraction(5);
    expect(result).toEqual({ numerator: 5n, denominator: 1n });
  });

  it('конвертує простий десятковий дріб', () => {
    const result = decimalToFraction(0.5);
    expect(result).toEqual({ numerator: 1n, denominator: 2n });
  });

  it('конвертує десятковий дріб з двома знаками', () => {
    const result = decimalToFraction(0.25);
    expect(result).toEqual({ numerator: 1n, denominator: 4n });
  });

  it('конвертує десятковий дріб з трьома знаками', () => {
    const result = decimalToFraction(0.125);
    expect(result).toEqual({ numerator: 1n, denominator: 8n });
  });

  it('конвертує від\'ємний десятковий дріб', () => {
    const result = decimalToFraction(-0.5);
    expect(result).toEqual({ numerator: -1n, denominator: 2n });
  });

  it('конвертує число більше 1', () => {
    const result = decimalToFraction(2.5);
    expect(result).toEqual({ numerator: 5n, denominator: 2n });
  });

  it('конвертує число з довгим десятковим хвостом', () => {
    const result = decimalToFraction(0.333333333333333);
    expect(result).not.toBeNull();
    if (result) {
      expect(Number(result.numerator) / Number(result.denominator)).toBeCloseTo(0.333333333333333, 10);
    }
  });

  it('повертає null для NaN', () => {
    expect(decimalToFraction(NaN)).toBeNull();
  });

  it('повертає null для Infinity', () => {
    expect(decimalToFraction(Infinity)).toBeNull();
  });

  it('конвертує нуль', () => {
    const result = decimalToFraction(0);
    expect(result).toEqual({ numerator: 0n, denominator: 1n });
  });

  it('конвертує рядок з десятковим дробом', () => {
    const result = decimalToFraction('0.5');
    expect(result).toEqual({ numerator: 1n, denominator: 2n });
  });

  it('конвертує рядок з цілим числом', () => {
    const result = decimalToFraction('42');
    expect(result).toEqual({ numerator: 42n, denominator: 1n });
  });

  it('повертає null для некоректного рядка', () => {
    expect(decimalToFraction('abc')).toBeNull();
  });

  it('повертає null для пустого рядка', () => {
    expect(decimalToFraction('')).toBeNull();
  });
});

describe('parseDecimalOrFraction', () => {
  it('парсить ціле число', () => {
    const result = parseDecimalOrFraction('5');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(5))).toBe(true);
  });

  it('парсить звичайний дріб', () => {
    const result = parseDecimalOrFraction('1/2');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(1, 2))).toBe(true);
  });

  it('парсить десятковий дріб', () => {
    const result = parseDecimalOrFraction('0.5');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(1, 2))).toBe(true);
  });

  it('парсить десятковий дріб з двома знаками', () => {
    const result = parseDecimalOrFraction('0.25');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(1, 4))).toBe(true);
  });

  it('парсить від\'ємний десятковий дріб', () => {
    const result = parseDecimalOrFraction('-0.5');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(-1, 2))).toBe(true);
  });

  it('парсить десятковий дріб більше 1', () => {
    const result = parseDecimalOrFraction('2.5');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(5, 2))).toBe(true);
  });

  it('парсить від\'ємний звичайний дріб', () => {
    const result = parseDecimalOrFraction('-3/4');
    expect(result).not.toBeNull();
    expect(equalsFraction(result!, createFraction(-3, 4))).toBe(true);
  });

  it('повертає null для некоректного введення', () => {
    expect(parseDecimalOrFraction('')).toBeNull();
    expect(parseDecimalOrFraction('abc')).toBeNull();
    expect(parseDecimalOrFraction('1/0')).toBeNull();
  });
});
