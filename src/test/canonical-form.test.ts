import { describe, it, expect } from 'vitest';
import { toCanonicalForm } from '../shared/math/canonical-form';
import { create as createFraction } from '../shared/math/fraction';
import type { LPProblem } from '../types/problem';

describe('Canonical Form Converter', () => {
  describe('toCanonicalForm', () => {
    it('перетворює задачу мінімізації на максимізацію', () => {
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
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      expect(result.canonicalForm.wasMinConverted).toBe(true);
      expect(result.canonicalForm.optimization).toBe('maximize');
      expect(result.canonicalForm.objectiveCoefficients[0].constant.numerator).toBe(-5n);
      expect(result.canonicalForm.objectiveCoefficients[1].constant.numerator).toBe(-30n);
    });

    it('додає slack змінні для обмежень ≤', () => {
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
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      const slackVars = result.canonicalForm.variables.filter(v => v.type === 'slack');
      expect(slackVars.length).toBe(1);
      expect(slackVars[0].name).toBe('x3');
    });

    it('додає surplus та artificial змінні для обмежень ≥', () => {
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
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      const surplusVars = result.canonicalForm.variables.filter(v => v.type === 'surplus');
      const artificialVars = result.canonicalForm.variables.filter(v => v.type === 'artificial');
      
      expect(surplusVars.length).toBe(1);
      expect(artificialVars.length).toBe(1);
    });

    it('додає artificial змінні для обмежень =', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(3n), createFraction(2n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(2n), createFraction(2n)],
            type: 'equal',
            rhs: createFraction(6n),
          },
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      const artificialVars = result.canonicalForm.variables.filter(v => v.type === 'artificial');
      expect(artificialVars.length).toBe(1);
    });

    it('нормалізує від\'ємний RHS', () => {
      const problem: LPProblem = {
        objective: {
          coefficients: [createFraction(1n), createFraction(1n)],
          optimization: 'maximize',
        },
        constraints: [
          {
            coefficients: [createFraction(-2n), createFraction(1n)],
            type: 'lessOrEqual',
            rhs: createFraction(-10n),
          },
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      expect(result.canonicalForm.constraints[0].rhs.numerator).toBe(10n);
    });

    it('зберігає список перетворень', () => {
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
        ],
        variableCount: 2,
      };

      const result = toCanonicalForm(problem);
      
      expect(result.transformationSteps.length).toBeGreaterThan(0);
      expect(result.transformationSteps.some(s => s.type === 'minToMax')).toBe(true);
    });
  });
});
