import { describe, it, expect } from 'vitest';
import { solve } from '../shared/math/simplex/solver';
import { toCanonicalForm } from '../shared/math/canonical-form/converter';
import { create } from '../shared/math/fraction';
import type { LPProblem } from '../types';

describe('Alloy Problem - Задача про сплав', () => {
  it('should solve the alloy problem correctly', () => {
    // Задача про сплав з Issue.md
    // 5 типів сплавів, потрібно мінімізувати собівартість
    // Обмеження: олово 40-60%, цинк 30-40% (виправлено з "40% до 30%")
    
    // Цільова функція: min Z = 8x1 + 17x2 + 10x3 + 12x4 + 15x5
    // Помножимо на 100 для зручності (працюємо з відсотками)
    
    const problem: LPProblem = {
      objective: {
        optimization: 'minimize',
        coefficients: [
          create(8n),   // x1 - сплав I
          create(17n),  // x2 - сплав II
          create(10n),  // x3 - сплав III
          create(12n),  // x4 - сплав IV
          create(15n),  // x5 - сплав V
        ],
      },
      constraints: [
        // Сума всіх сплавів = 100%
        {
          coefficients: [create(1n), create(1n), create(1n), create(1n), create(1n)],
          type: 'equal',
          rhs: create(100n),
        },
        // Олово: 45x1 + 10x2 + 40x3 + 35x4 + 20x5 >= 4000 (40% від 100)
        {
          coefficients: [create(45n), create(10n), create(40n), create(35n), create(20n)],
          type: 'greaterOrEqual',
          rhs: create(4000n),
        },
        // Олово: 45x1 + 10x2 + 40x3 + 35x4 + 20x5 <= 6000 (60% від 100)
        {
          coefficients: [create(45n), create(10n), create(40n), create(35n), create(20n)],
          type: 'lessOrEqual',
          rhs: create(6000n),
        },
        // Цинк: 40x1 + 80x2 + 30x3 + 25x4 + 70x5 >= 3000 (30% від 100)
        {
          coefficients: [create(40n), create(80n), create(30n), create(25n), create(70n)],
          type: 'greaterOrEqual',
          rhs: create(3000n),
        },
        // Цинк: 40x1 + 80x2 + 30x3 + 25x4 + 70x5 <= 4000 (40% від 100)
        {
          coefficients: [create(40n), create(80n), create(30n), create(25n), create(70n)],
          type: 'lessOrEqual',
          rhs: create(4000n),
        },
      ],
      variableCount: 5,
    };

    const result = toCanonicalForm(problem);
    console.log('Canonical form created:');
    console.log('Variables:', result.canonicalForm.variables.length);
    console.log('Constraints:', result.canonicalForm.constraints.length);
    
    const solution = solve(result.canonicalForm);

    console.log('Solution status:', solution.status);
    console.log('Iterations:', solution.iterations.length);
    console.log('Variable values:');
    solution.variableValues.forEach((value, key) => {
      console.log(`  ${key} = ${value.numerator}/${value.denominator} = ${Number(value.numerator) / Number(value.denominator)}`);
    });
    console.log('Objective value:', solution.objectiveValue.numerator, '/', solution.objectiveValue.denominator);

    expect(solution.status).toBe('optimal');
    expect(solution.iterations.length).toBeGreaterThan(0);
    
    // Перевіримо, що сума decision variables (x1-x5) = 100
    const decisionVars = ['x1', 'x2', 'x3', 'x4', 'x5'];
    const sum = decisionVars.reduce((acc, varName) => {
      const val = solution.variableValues.get(varName);
      if (!val) return acc;
      return acc + Number(val.numerator) / Number(val.denominator);
    }, 0);
    expect(sum).toBeCloseTo(100, 1);

    // Перевіримо обмеження на олово (тільки decision variables)
    const x1 = Number(solution.variableValues.get('x1')?.numerator || 0n) / Number(solution.variableValues.get('x1')?.denominator || 1n);
    const x2 = Number(solution.variableValues.get('x2')?.numerator || 0n) / Number(solution.variableValues.get('x2')?.denominator || 1n);
    const x3 = Number(solution.variableValues.get('x3')?.numerator || 0n) / Number(solution.variableValues.get('x3')?.denominator || 1n);
    const x4 = Number(solution.variableValues.get('x4')?.numerator || 0n) / Number(solution.variableValues.get('x4')?.denominator || 1n);
    const x5 = Number(solution.variableValues.get('x5')?.numerator || 0n) / Number(solution.variableValues.get('x5')?.denominator || 1n);
    
    const tinContent = 45 * x1 + 10 * x2 + 40 * x3 + 35 * x4 + 20 * x5;
    
    expect(tinContent).toBeGreaterThanOrEqual(4000 - 1);
    expect(tinContent).toBeLessThanOrEqual(6000 + 1);

    // Перевіримо обмеження на цинк
    const zincContent = 40 * x1 + 80 * x2 + 30 * x3 + 25 * x4 + 70 * x5;
    
    expect(zincContent).toBeGreaterThanOrEqual(3000 - 1);
    expect(zincContent).toBeLessThanOrEqual(4000 + 1);

    console.log('Alloy problem solution:');
    console.log('Status:', solution.status);
    console.log('Iterations:', solution.iterations.length);
    console.log('Variable values:');
    solution.variableValues.forEach((value, key) => {
      console.log(`  ${key} = ${value.numerator}/${value.denominator}`);
    });
    console.log('Objective value:', solution.objectiveValue.numerator, '/', solution.objectiveValue.denominator);
  });
});
