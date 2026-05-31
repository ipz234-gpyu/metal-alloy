import type { Fraction } from '../fraction';
import { ZERO as FRACTION_ZERO, ONE as FRACTION_ONE } from '../fraction';
import type { Variable } from '../../../types/problem';

export function createArtificialVariable(index: number): Variable {
  return {
    index,
    name: `x${index + 1}`,
    type: 'artificial',
  };
}

export function getArtificialCoefficients(variableCount: number, artificialIndex: number): Fraction[] {
  const coefficients: Fraction[] = [];
  for (let i = 0; i < variableCount + artificialIndex; i++) {
    coefficients.push(FRACTION_ZERO);
  }
  coefficients.push(FRACTION_ONE);
  return coefficients;
}
