import type { Fraction } from '../fraction';
import { ZERO as FRACTION_ZERO, create as createFraction } from '../fraction';
import type { Variable } from '../../../types/problem';

const NEGATIVE_ONE = createFraction(-1n);

export function createSurplusVariable(index: number): Variable {
  return {
    index,
    name: `x${index + 1}`,
    type: 'surplus',
  };
}

export function getSurplusCoefficients(variableCount: number, surplusIndex: number): Fraction[] {
  const coefficients: Fraction[] = [];
  for (let i = 0; i < variableCount + surplusIndex; i++) {
    coefficients.push(FRACTION_ZERO);
  }
  coefficients.push(NEGATIVE_ONE);
  return coefficients;
}
