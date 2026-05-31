import { describe, it, expect } from 'vitest';
import { normalizeRHS, normalizeAllConstraints } from '../shared/math/canonical-form/rhs-normalization';
import { create as createFraction } from '../shared/math/fraction';
import type { Constraint } from '../types/problem';

describe('normalizeRHS', () => {
  it('не змінює обмеження з додатним RHS', () => {
    const constraint: Constraint = {
      coefficients: [createFraction(1n), createFraction(2n)],
      type: 'lessOrEqual',
      rhs: createFraction(10n),
    };

    const result = normalizeRHS(constraint);
    
    expect(result.step).toBeNull();
    expect(result.constraint.rhs.numerator).toBe(10n);
    expect(result.constraint.type).toBe('lessOrEqual');
  });

  it('нормалізує обмеження з від\'ємним RHS', () => {
    const constraint: Constraint = {
      coefficients: [createFraction(-2n), createFraction(1n)],
      type: 'lessOrEqual',
      rhs: createFraction(-10n),
    };

    const result = normalizeRHS(constraint);
    
    expect(result.step).not.toBeNull();
    expect(result.constraint.rhs.numerator).toBe(10n);
    expect(result.constraint.type).toBe('greaterOrEqual');
    expect(result.constraint.coefficients[0].numerator).toBe(2n);
    expect(result.constraint.coefficients[1].numerator).toBe(-1n);
  });

  it('змінює тип нерівності при нормалізації', () => {
    const constraint: Constraint = {
      coefficients: [createFraction(1n)],
      type: 'greaterOrEqual',
      rhs: createFraction(-5n),
    };

    const result = normalizeRHS(constraint);
    
    expect(result.constraint.type).toBe('lessOrEqual');
  });

  it('не змінює обмеження з нульовим RHS', () => {
    const constraint: Constraint = {
      coefficients: [createFraction(1n), createFraction(1n)],
      type: 'equal',
      rhs: createFraction(0n),
    };

    const result = normalizeRHS(constraint);
    
    expect(result.step).toBeNull();
    expect(result.constraint.type).toBe('equal');
  });
});

describe('normalizeAllConstraints', () => {
  it('нормалізує кілька обмежень', () => {
    const constraints: Constraint[] = [
      {
        coefficients: [createFraction(1n), createFraction(1n)],
        type: 'lessOrEqual',
        rhs: createFraction(10n),
      },
      {
        coefficients: [createFraction(-1n), createFraction(2n)],
        type: 'lessOrEqual',
        rhs: createFraction(-5n),
      },
      {
        coefficients: [createFraction(1n), createFraction(-1n)],
        type: 'greaterOrEqual',
        rhs: createFraction(-3n),
      },
    ];

    const result = normalizeAllConstraints(constraints);
    
    expect(result.constraints).toHaveLength(3);
    expect(result.steps).toHaveLength(2);
    
    expect(result.constraints[0].rhs.numerator).toBe(10n);
    expect(result.constraints[1].rhs.numerator).toBe(5n);
    expect(result.constraints[2].rhs.numerator).toBe(3n);
  });

  it('повертає порожній масив кроків для коректних обмежень', () => {
    const constraints: Constraint[] = [
      {
        coefficients: [createFraction(1n), createFraction(1n)],
        type: 'lessOrEqual',
        rhs: createFraction(10n),
      },
    ];

    const result = normalizeAllConstraints(constraints);
    
    expect(result.steps).toHaveLength(0);
  });
});
