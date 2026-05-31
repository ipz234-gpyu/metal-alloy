import type { Fraction } from '../fraction';
import { ZERO as FRACTION_ZERO, ONE as FRACTION_ONE } from '../fraction';
import type { Variable } from '../../../types/problem';

export function createSlackVariable(index: number): Variable {
  return {
    index,
    name: `x${index + 1}`,
    type: 'slack',
  };
}

export function getSlackCoefficients(variableCount: number, slackIndex: number): Fraction[] {
  const coefficients: Fraction[] = [];
  for (let i = 0; i < variableCount + slackIndex; i++) {
    coefficients.push(FRACTION_ZERO);
  }
  coefficients.push(FRACTION_ONE);
  return coefficients;
}
