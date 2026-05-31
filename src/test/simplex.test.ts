import { describe, it, expect } from 'vitest';
import { solve } from '../shared/math/simplex';
import { toCanonicalForm } from '../shared/math/canonical-form';
import { create as createFraction } from '../shared/math/fraction';
import type { LPProblem } from '../types/problem';

describe('Simplex Solver', () => {
  describe('solve', () => {
    it('розв\'язує просту задачу максимізації', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(3n), createFraction(2n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(1n), createFraction(2n)],
            type: 'lessOrEqual',
            rhs: createFraction(10n),
          },
          {
            coefficients: [createFraction(2n), createFraction(1n)],
            type: 'lessOrEqual',
            rhs: createFraction(12n),
          },
        ],
        variableCount: 2,
      };

      const canonical = toCanonicalForm(problem);
      const solution = solve(canonical.canonicalForm);
      
      expect(solution.status).toBe('optimal');
      expect(solution.iterations.length).toBeGreaterThan(0);
    });

    it('розв\'язує задачу мінімізації (дієта з методички)', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(5n), createFraction(30n)],
          optimization: 'minimize',
        },
        constraints: [
          {
            coefficients: [createFraction(1n), createFraction(2n)],
            type: 'greaterOrEqual',
            rhs: createFraction(50n),
          },
          {
            coefficients: [createFraction(0n), createFraction(1n)],
            type: 'greaterOrEqual',
            rhs: createFraction(5n),
          },
          {
            coefficients: [createFraction(5n), createFraction(2n)],
            type: 'greaterOrEqual',
            rhs: createFraction(150n),
          },
        ],
        variableCount: 2,
      };

      const canonical = toCanonicalForm(problem);
      const solution = solve(canonical.canonicalForm);
      
      expect(solution.status).toBe('optimal');
      expect(solution.wasMinConverted).toBe(true);
      
      const x1 = solution.variableValues.get('x1');
      const x2 = solution.variableValues.get('x2');
      
      expect(x1).toBeDefined();
      expect(x2).toBeDefined();
      
      if (x1 && x2) {
        expect(x1.numerator).toBe(40n);
        expect(x1.denominator).toBe(1n);
        expect(x2.numerator).toBe(5n);
        expect(x2.denominator).toBe(1n);
      }
      
      expect(solution.originalObjectiveValue.numerator).toBe(350n);
    });

    it('розв\'язує задачу з різними типами обмежень', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(3n), createFraction(2n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(4n), createFraction(2n)],
            type: 'greaterOrEqual',
            rhs: createFraction(12n),
          },
          {
            coefficients: [createFraction(1n), createFraction(2n)],
            type: 'lessOrEqual',
            rhs: createFraction(10n),
          },
          {
            coefficients: [createFraction(2n), createFraction(2n)],
            type: 'equal',
            rhs: createFraction(6n),
          },
        ],
        variableCount: 2,
      };

      const canonical = toCanonicalForm(problem);
      const solution = solve(canonical.canonicalForm);
      
      expect(solution.status).toBe('optimal');
      
      const x1 = solution.variableValues.get('x1');
      const x2 = solution.variableValues.get('x2');
      
      expect(x1).toBeDefined();
      expect(x2).toBeDefined();
      
      if (x1 && x2) {
        expect(x1.numerator).toBe(3n);
        expect(x2.numerator).toBe(0n);
      }
      
      expect(solution.objectiveValue.numerator).toBe(9n);
    });

    it('зберігає всі ітерації', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(3n), createFraction(2n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(1n), createFraction(1n)],
            type: 'lessOrEqual',
            rhs: createFraction(4n),
          },
        ],
        variableCount: 2,
      };

      const canonical = toCanonicalForm(problem);
      const solution = solve(canonical.canonicalForm);
      
      expect(solution.iterations.length).toBeGreaterThan(1);
      
      for (const iteration of solution.iterations) {
        expect(iteration.iterationNumber).toBeDefined();
        expect(iteration.table).toBeDefined();
        expect(iteration.explanation).toBeDefined();
      }
    });

    it('виявляє необмежену задачу', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(1n), createFraction(1n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(-1n), createFraction(1n)],
            type: 'lessOrEqual',
            rhs: createFraction(5n),
          },
        ],
        variableCount: 2,
      };

      const canonical = toCanonicalForm(problem);
      const solution = solve(canonical.canonicalForm);
      
      expect(solution.status).toBe('unbounded');
    });
  });
});
