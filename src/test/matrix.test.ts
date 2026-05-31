import { describe, it, expect } from 'vitest';
import {
  createMatrix,
  fromArray,
  multiplyRowByScalar,
  addRows,
  subtractRows,
  multiplyRowAndAdd,
  subtractScaledRow,
  identityMatrix,
  determinant2x2,
  rows,
  cols,
  getRow,
  getColumn,
} from '../shared/math/matrix';
import { create as createFraction, equals as equalsFraction, ONE, ZERO } from '../shared/math/fraction';

describe('Matrix Operations', () => {
  describe('createMatrix', () => {
    it('створює матрицю зі значеннями за замовчуванням', () => {
      const m = createMatrix(2, 3, 0);
      expect(rows(m)).toBe(2);
      expect(cols(m)).toBe(3);
      expect(m[0][0]).toBe(0);
      expect(m[1][2]).toBe(0);
    });
  });

  describe('fromArray', () => {
    it('створює матрицю з масиву', () => {
      const m = fromArray([[1, 2], [3, 4]]);
      expect(rows(m)).toBe(2);
      expect(cols(m)).toBe(2);
      expect(m[0][0]).toBe(1);
      expect(m[1][1]).toBe(4);
    });
  });

  describe('multiplyRowByScalar', () => {
    it('множить рядок на скаляр', () => {
      const row = [createFraction(1), createFraction(2), createFraction(3)];
      const scalar = createFraction(2);
      const result = multiplyRowByScalar(row, scalar);
      
      expect(result[0].numerator).toBe(2n);
      expect(result[1].numerator).toBe(4n);
      expect(result[2].numerator).toBe(6n);
    });
  });

  describe('addRows', () => {
    it('додає два рядки', () => {
      const row1 = [createFraction(1), createFraction(2)];
      const row2 = [createFraction(3), createFraction(4)];
      const result = addRows(row1, row2);
      
      expect(result[0].numerator).toBe(4n);
      expect(result[1].numerator).toBe(6n);
    });
  });

  describe('subtractRows', () => {
    it('віднімає два рядки', () => {
      const row1 = [createFraction(5), createFraction(6)];
      const row2 = [createFraction(1), createFraction(2)];
      const result = subtractRows(row1, row2);
      
      expect(result[0].numerator).toBe(4n);
      expect(result[1].numerator).toBe(4n);
    });
  });

  describe('multiplyRowAndAdd', () => {
    it('множить source на scalar та додає до target', () => {
      const target = [createFraction(1), createFraction(2)];
      const source = [createFraction(3), createFraction(4)];
      const scalar = createFraction(2);
      const result = multiplyRowAndAdd(target, source, scalar);
      
      expect(result[0].numerator).toBe(7n);
      expect(result[1].numerator).toBe(10n);
    });
  });

  describe('subtractScaledRow', () => {
    it('віднімає помножений source від target', () => {
      const target = [createFraction(10), createFraction(20)];
      const source = [createFraction(3), createFraction(4)];
      const scalar = createFraction(2);
      const result = subtractScaledRow(target, source, scalar);
      
      expect(result[0].numerator).toBe(4n);
      expect(result[1].numerator).toBe(12n);
    });
  });

  describe('identityMatrix', () => {
    it('створює одиничну матрицю', () => {
      const m = identityMatrix(3);
      expect(rows(m)).toBe(3);
      expect(cols(m)).toBe(3);
      expect(equalsFraction(m[0][0], ONE)).toBe(true);
      expect(equalsFraction(m[1][1], ONE)).toBe(true);
      expect(equalsFraction(m[2][2], ONE)).toBe(true);
      expect(equalsFraction(m[0][1], ZERO)).toBe(true);
      expect(equalsFraction(m[1][0], ZERO)).toBe(true);
    });
  });

  describe('determinant2x2', () => {
    it('обчислює визначник 2x2 матриці', () => {
      const m = fromArray([
        [createFraction(1), createFraction(2)],
        [createFraction(3), createFraction(4)],
      ]);
      const det = determinant2x2(m);
      expect(det.numerator).toBe(-2n);
    });

    it('обчислює визначник для випадку з нулями', () => {
      const m = fromArray([
        [createFraction(5), createFraction(0)],
        [createFraction(0), createFraction(5)],
      ]);
      const det = determinant2x2(m);
      expect(det.numerator).toBe(25n);
    });
  });

  describe('getRow / getColumn', () => {
    it('повертає рядок', () => {
      const m = fromArray([[1, 2, 3], [4, 5, 6]]);
      const row = getRow(m, 1);
      expect(row).toEqual([4, 5, 6]);
    });

    it('повертає стовпець', () => {
      const m = fromArray([[1, 2, 3], [4, 5, 6]]);
      const col = getColumn(m, 1);
      expect(col).toEqual([2, 5]);
    });
  });
});
