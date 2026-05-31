import { describe, it, expect } from 'vitest';
import { solve } from '../shared/math/simplex/solver';
import { toCanonicalForm } from '../shared/math/canonical-form/converter';
import { create } from '../shared/math/fraction';
import type { LPProblem } from '../types';

describe('Degeneracy - Tie-breaking', () => {
  it('should handle problem with equal ratios (degeneracy)', () => {
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(1n), create(1n)],
      },
      constraints: [
        {
          coefficients: [create(1n), create(0n)],
          type: 'lessOrEqual',
          rhs: create(10n),
        },
        {
          coefficients: [create(0n), create(1n)],
          type: 'lessOrEqual',
          rhs: create(10n),
        },
      ],
      variableCount: 2,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('optimal');
    expect(solution.iterations.length).toBeGreaterThan(0);
    
    const x1 = solution.variableValues.get('x1');
    const x2 = solution.variableValues.get('x2');
    
    expect(x1).toBeDefined();
    expect(x2).toBeDefined();
  });

  it('should handle problem with multiple optimal solutions deterministically', () => {
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(1n), create(1n)],
      },
      constraints: [
        {
          coefficients: [create(1n), create(0n)],
          type: 'lessOrEqual',
          rhs: create(5n),
        },
        {
          coefficients: [create(0n), create(1n)],
          type: 'lessOrEqual',
          rhs: create(5n),
        },
      ],
      variableCount: 2,
    };

    const result1 = toCanonicalForm(problem);
    const solution1 = solve(result1.canonicalForm);
    
    const result2 = toCanonicalForm(problem);
    const solution2 = solve(result2.canonicalForm);

    expect(solution1.status).toBe('optimal');
    expect(solution2.status).toBe('optimal');
    
    expect(solution1.iterations.length).toBe(solution2.iterations.length);
  });

  it('should handle 3 variable problem correctly', () => {
    const problem: LPProblem = {
      objective: {
        optimization: 'maximize',
        coefficients: [create(2n), create(3n), create(1n)],
      },
      constraints: [
        {
          coefficients: [create(1n), create(1n), create(1n)],
          type: 'lessOrEqual',
          rhs: create(100n),
        },
        {
          coefficients: [create(2n), create(1n), create(3n)],
          type: 'lessOrEqual',
          rhs: create(150n),
        },
      ],
      variableCount: 3,
    };

    const result = toCanonicalForm(problem);
    const solution = solve(result.canonicalForm);

    expect(solution.status).toBe('optimal');
    expect(solution.iterations.length).toBeGreaterThan(0);
  });
});
