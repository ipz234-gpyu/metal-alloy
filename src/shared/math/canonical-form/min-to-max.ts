import { negate as negateFraction } from '../fraction';
import type { Fraction } from '../fraction';
import type { LPProblem, ObjectiveFunction } from '../../../types/problem';
import type { TransformationStep } from '../../../types/canonical';

export function convertMinToMax(problem: LPProblem): {
  objective: ObjectiveFunction;
  step: TransformationStep | null;
} {
  if (problem.objective.optimization === 'maximize') {
    return {
      objective: problem.objective,
      step: null,
    };
  }

  const negatedCoefficients = problem.objective.coefficients.map(c => negateFraction(c));
  
  return {
    objective: {
      coefficients: negatedCoefficients,
      optimization: 'maximize',
    },
    step: {
      description: 'Перетворення задачі мінімізації на задачу максимізації: F\' = -F',
      type: 'minToMax',
    },
  };
}

export function negateObjectiveForFinalResult(
  objectiveValue: Fraction,
  wasMinConverted: boolean
): Fraction {
  if (!wasMinConverted) {
    return objectiveValue;
  }
  return negateFraction(objectiveValue);
}
