import { describe, it, expect } from 'vitest';
import { isOptimal, isUnbounded, isInfeasible, hasArtificialInBasis, hasMDelta } from '../shared/math/simplex/optimality-check';
import { create as createFraction } from '../shared/math/fraction';
import { create as createBigM, ZERO as BIGM_ZERO } from '../shared/math/big-m';
import type { SimplexTable } from '../types/simplex';

const createMockTable = (deltaValues: ReturnType<typeof createBigM>[], hasArtificial = false): SimplexTable => ({
  rows: hasArtificial ? [
    {
      basisVariable: { index: 0, name: 'x1', type: 'artificial' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(5n),
      coefficients: [createFraction(1n)],
    },
  ] : [
    {
      basisVariable: { index: 0, name: 'x1', type: 'decision' },
      basisCoefficient: createBigM(0n),
      rhs: createFraction(10n),
      coefficients: [createFraction(1n)],
    },
  ],
  objectiveCoefficients: [createBigM(3n)],
  deltaValues,
  objectiveValue: createBigM(30n),
  variables: [{ index: 0, name: 'x1', type: 'decision' }],
});

describe('isOptimal', () => {
  it('повертає true коли всі delta >= 0', () => {
    const table = createMockTable([
      createBigM(0n),
      createBigM(5n),
      createBigM(10n),
    ]);
    
    expect(isOptimal(table)).toBe(true);
  });

  it('повертає false коли є від\'ємний delta', () => {
    const table = createMockTable([
      createBigM(0n),
      createBigM(-5n),
      createBigM(10n),
    ]);
    
    expect(isOptimal(table)).toBe(false);
  });

  it('повертає true для пустого списку delta', () => {
    const table = createMockTable([]);
    
    expect(isOptimal(table)).toBe(true);
  });
});

describe('isUnbounded', () => {
  it('повертає true коли всі елементи в стовпці <= 0', () => {
    const table: SimplexTable = {
      rows: [
        {
          basisVariable: { index: 0, name: 'x1', type: 'decision' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(10n),
          coefficients: [createFraction(-1n), createFraction(0n)],
        },
      ],
      objectiveCoefficients: [createBigM(3n), createBigM(2n)],
      deltaValues: [createBigM(-1n), createBigM(0n)],
      objectiveValue: createBigM(30n),
      variables: [
        { index: 0, name: 'x1', type: 'decision' },
        { index: 1, name: 'x2', type: 'decision' },
      ],
    };
    
    expect(isUnbounded(table, 0)).toBe(true);
  });

  it('повертає false коли є додатний елемент', () => {
    const table: SimplexTable = {
      rows: [
        {
          basisVariable: { index: 0, name: 'x1', type: 'decision' },
          basisCoefficient: createBigM(0n),
          rhs: createFraction(10n),
          coefficients: [createFraction(1n), createFraction(0n)],
        },
      ],
      objectiveCoefficients: [createBigM(3n), createBigM(2n)],
      deltaValues: [createBigM(-1n), createBigM(0n)],
      objectiveValue: createBigM(30n),
      variables: [
        { index: 0, name: 'x1', type: 'decision' },
        { index: 1, name: 'x2', type: 'decision' },
      ],
    };
    
    expect(isUnbounded(table, 0)).toBe(false);
  });
});

describe('isInfeasible', () => {
  it('повертає true коли artificial в базисі з ненульовим RHS', () => {
    const table = createMockTable([BIGM_ZERO], true);
    
    expect(isInfeasible(table)).toBe(true);
  });

  it('повертає false коли немає artificial змінних', () => {
    const table = createMockTable([BIGM_ZERO], false);
    
    expect(isInfeasible(table)).toBe(false);
  });
});

describe('hasArtificialInBasis', () => {
  it('повертає true коли є artificial в базисі', () => {
    const table = createMockTable([BIGM_ZERO], true);
    
    expect(hasArtificialInBasis(table)).toBe(true);
  });

  it('повертає false коли немає artificial', () => {
    const table = createMockTable([BIGM_ZERO], false);
    
    expect(hasArtificialInBasis(table)).toBe(false);
  });
});

describe('hasMDelta', () => {
  it('повертає true коли delta містить M', () => {
    const table = createMockTable([
      createBigM(1n, 0n),
      createBigM(0n, 5n),
    ]);
    
    expect(hasMDelta(table)).toBe(true);
  });

  it('повертає false коли delta не містить M', () => {
    const table = createMockTable([
      createBigM(0n, 5n),
      createBigM(0n, 10n),
    ]);
    
    expect(hasMDelta(table)).toBe(false);
  });
});
