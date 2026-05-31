import { describe, it, expect } from 'vitest';
import { solve } from '../shared/math/simplex/solver';
import { toCanonicalForm } from '../shared/math/canonical-form/converter';
import { create } from '../shared/math/fraction';
import type { LPProblem } from '../types';

describe('Edge Cases - Крайові випадки', () => {
  it('should handle infeasible problem', () => {
    // Суперечливі обмеження: x >= 10 та x <= 5
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(1n)],
      },
      constraints: [
        {
          coefficients: [create(1n)],
          type: 'greaterOrEqual',
          rhs: create(10n),
        },
        {
          coefficients: [create(1n)],
          type: 'lessOrEqual',
          rhs: create(5n),
        },
      ],
      variableCount: 1,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('infeasible');
  });

  it('should handle unbounded problem', () => {
    // Необмежена задача: max x без верхньої межі
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(1n)],
      },
      constraints: [
        {
          coefficients: [create(-1n)],
          type: 'lessOrEqual',
          rhs: create(0n),
        },
      ],
      variableCount: 1,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('unbounded');
  });

  it('should handle problem with equality constraints only', () => {
    // Задача тільки з обмеженнями типу =
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(3n), create(2n)],
      },
      constraints: [
        {
          coefficients: [create(1n), create(1n)],
          type: 'equal',
          rhs: create(10n),
        },
        {
          coefficients: [create(2n), create(1n)],
          type: 'equal',
          rhs: create(15n),
        },
      ],
      variableCount: 2,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('optimal');
    expect(solution.iterations.length).toBeGreaterThan(0);
  });

  it('should handle problem with single variable', () => {
    // Задача з однією змінною
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(5n)],
      },
      constraints: [
        {
          coefficients: [create(1n)],
          type: 'lessOrEqual',
          rhs: create(10n),
        },
      ],
      variableCount: 1,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('optimal');
    
    const x1 = solution.variableValues.get('x1');
    expect(x1).toBeDefined();
    expect(Number(x1?.numerator || 0n) / Number(x1?.denominator || 1n)).toBeCloseTo(10, 1);
  });

  it('should handle problem with zero coefficients', () => {
    // Задача з нульовими коефіцієнтами
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(0n), create(5n)],
      },
      constraints: [
        {
          coefficients: [create(1n), create(1n)],
          type: 'lessOrEqual',
          rhs: create(10n),
        },
      ],
      variableCount: 2,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('optimal');
  });

  it('should handle problem with negative RHS', () => {
    // Задача з від'ємним RHS (має нормалізуватися)
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(1n), create(1n)],
      },
      constraints: [
        {
          coefficients: [create(-1n), create(-1n)],
          type: 'lessOrEqual',
          rhs: create(-5n),
        },
      ],
      variableCount: 2,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    // Після нормалізації: x1 + x2 >= 5
    expect(solution.status).toBe('unbounded');
  });
});
