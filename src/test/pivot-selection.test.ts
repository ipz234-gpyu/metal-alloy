import { describe, it, expect } from 'vitest';
import { selectPivotColumn, selectPivotRow, getPivotElement, findPivot } from '../shared/math/simplex/pivot-selection';
import { create as createFraction } from '../shared/math/fraction';
import { create as createBigM } from '../shared/math/big-m';
import type { SimplexTable } from '../types/simplex';

const createMockTable = (): SimplexTable => ({
  rows: [
    {
      basisVariable: { index: 0, name: 'x3', type: 'slack' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(10n),
      coefficients: [createFraction(1n), createFraction(2n)],
    },
    {
      basisVariable: { index: 1, name: 'x4', type: 'slack' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(5n),
      coefficients: [createFraction(3n), createFraction(1n)],
    },
  ],
  objectiveCoefficients: [createBigM(3n), createBigM(2n)],
  deltaValues: [createBigM(-1n), createBigM(-2n)],
  objectiveValue: createBigM(25n),
  variables: [
    { index: 0, name: 'x1', type: 'decision' },
    { index: 1, name: 'x2', type: 'decision' },
  ],
});

describe('selectPivotColumn', () => {
  it('обирає стовпець з найбільш від\'ємним delta', () => {
    const table = createMockTable();
    const column = selectPivotColumn(table);
    
    expect(column).toBe(1);
  });

  it('повертає null коли всі delta >= 0', () => {
    const table: SimplexTable = {
      ...createMockTable(),
      deltaValues: [createBigM(0n), createBigM(5n)],
    };
    
    expect(selectPivotColumn(table)).toBeNull();
  });

  it('обирає перший стовпець при однакових delta', () => {
    const table: SimplexTable = {
      ...createMockTable(),
      deltaValues: [createBigM(-5n), createBigM(-5n)],
    };
    
    const column = selectPivotColumn(table);
    expect(column).toBe(0);
  });
});

describe('selectPivotRow', () => {
  it('обирає рядок з мінімальним додатним відношенням', () => {
    const table = createMockTable();
    const row = selectPivotRow(table, 0);
    
    expect(row).toBe(1);
  });

  it('повертає null коли немає додатних елементів', () => {
    const table: SimplexTable = {
      ...createMockTable(),
      rows: [
        {
          basisVariable: { index: 0, name: 'x3', type: 'slack' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(10n),
          coefficients: [createFraction(-1n), createFraction(2n)],
        },
      ],
    };
    
    expect(selectPivotRow(table, 0)).toBeNull();
  });

  it('ігнорує від\'ємні елементи', () => {
    const table: SimplexTable = {
      ...createMockTable(),
      rows: [
        {
          basisVariable: { index: 0, name: 'x3', type: 'slack' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(10n),
          coefficients: [createFraction(-1n), createFraction(2n)],
        },
        {
          basisVariable: { index: 1, name: 'x4', type: 'slack' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(5n),
          coefficients: [createFraction(3n), createFraction(1n)],
        },
      ],
    };
    
    const row = selectPivotRow(table, 0);
    expect(row).toBe(1);
  });
});

describe('getPivotElement', () => {
  it('повертає елемент на перетині рядка та стовпця', () => {
    const table = createMockTable();
    const element = getPivotElement(table, 0, 1);
    
    expect(element.numerator).toBe(2n);
    expect(element.denominator).toBe(1n);
  });
});

describe('findPivot', () => {
  it('знаходить pivot для задачі з розв\'язком', () => {
    const table = createMockTable();
    const pivot = findPivot(table);
    
    expect(pivot).not.toBeNull();
    expect(pivot!.column).toBe(1);
    expect(pivot!.row).toBe(0);
    expect(pivot!.element.numerator).toBe(2n);
  });

  it('повертає null для оптимальної задачі', () => {
    const table: SimplexTable = {
      ...createMockTable(),
      deltaValues: [createBigM(0n), createBigM(5n)],
    };
    
    expect(findPivot(table)).toBeNull();
  });

  it('повертає null для необмеженої задачі', () => {
    const table: SimplexTable = {
      rows: [
        {
          basisVariable: { index: 0, name: 'x3', type: 'slack' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(10n),
          coefficients: [createFraction(-1n), createFraction(-2n)],
        },
      ],
      objectiveCoefficients: [createBigM(3n), createBigM(2n)],
      deltaValues: [createBigM(-1n), createBigM(-2n)],
      objectiveValue: createBigM(30n),
      variables: [
        { index: 0, name: 'x1', type: 'decision' },
        { index: 1, name: 'x2', type: 'decision' },
      ],
    };
    
    expect(findPivot(table)).toBeNull();
  });
});
