import { describe, it, expect } from 'vitest';
import { generateIterationExplanation, createIteration } from '../shared/math/simplex/iteration-logger';
import { create as createFraction } from '../shared/math/fraction';
import { create as createBigM } from '../shared/math/big-m';
import type { SimplexTable, PivotInfo } from '../types/simplex';

const createMockTable = (): SimplexTable => ({
  rows: [
    {
      basisVariable: { index: 0, name: 'x1', type: 'decision' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(10n),
      coefficients: [createFraction(1n), createFraction(2n)],
    },
    {
      basisVariable: { index: 1, name: 'x2', type: 'slack' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(5n),
      coefficients: [createFraction(3n), createFraction(1n)],
    },
  ],
  objectiveCoefficients: [createBigM(3n), createBigM(2n)],
  deltaValues: [createBigM(0n), createBigM(0n)],
  objectiveValue: createBigM(25n),
  variables: [
    { index: 0, name: 'x1', type: 'decision' },
    { index: 1, name: 'x2', type: 'decision' },
  ],
});

describe('generateIterationExplanation', () => {
  it('генерує пояснення для фінальної ітерації', () => {
    const table = createMockTable();
    const explanation = generateIterationExplanation(5, table, null, true);
    
    expect(explanation).toContain('Оптимальний розв\'язок');
    expect(explanation).toContain('F =');
  });

  it('генерує пояснення для необмеженої задачі', () => {
    const table = createMockTable();
    const explanation = generateIterationExplanation(3, table, null, false);
    
    expect(explanation).toContain('не обмежена');
  });

  it('генерує пояснення з pivot', () => {
    const table = createMockTable();
    const pivot: PivotInfo = {
      column: 0,
      row: 1,
      element: createFraction(3n),
    };
    
    const explanation = generateIterationExplanation(2, table, pivot, false);
    
    expect(explanation).toContain('Напрямний стовпець');
    expect(explanation).toContain('напрямний рядок');
    expect(explanation).toContain('напрямний елемент');
  });

  it('містить назви змінних', () => {
    const table = createMockTable();
    const pivot: PivotInfo = {
      column: 0,
      row: 0,
      element: createFraction(1n),
    };
    
    const explanation = generateIterationExplanation(1, table, pivot, false);
    
    expect(explanation).toContain('x1');
  });
});

describe('createIteration', () => {
  it('створює ітерацію з усіма полями', () => {
    const table = createMockTable();
    const pivot: PivotInfo = {
      column: 0,
      row: 1,
      element: createFraction(3n),
    };
    
    const iteration = createIteration(1, table, pivot, 'Test explanation');
    
    expect(iteration.iterationNumber).toBe(1);
    expect(iteration.table).toBe(table);
    expect(iteration.pivotColumn).toBe(0);
    expect(iteration.pivotRow).toBe(1);
    expect(iteration.pivotElement).toEqual(createFraction(3n));
    expect(iteration.explanation).toBe('Test explanation');
    expect(iteration.basisVariables).toHaveLength(2);
  });

  it('створює ітерацію без pivot', () => {
    const table = createMockTable();
    
    const iteration = createIteration(5, table, null, 'Final iteration');
    
    expect(iteration.iterationNumber).toBe(5);
    expect(iteration.pivotColumn).toBeNull();
    expect(iteration.pivotRow).toBeNull();
    expect(iteration.pivotElement).toBeNull();
  });

  it('зберігає delta values', () => {
    const table = createMockTable();
    const iteration = createIteration(1, table, null, 'Test');
    
    expect(iteration.deltaValues).toBe(table.deltaValues);
  });

  it('зберігає objective value', () => {
    const table = createMockTable();
    const iteration = createIteration(1, table, null, 'Test');
    
    expect(iteration.objectiveValue).toBe(table.objectiveValue);
  });
});
