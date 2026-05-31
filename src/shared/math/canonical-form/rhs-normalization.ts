import { negate as negateFraction, isNegative } from '../fraction';
import type { Constraint, ConstraintType } from '../../../types/problem';
import type { TransformationStep } from '../../../types/canonical';

function flipConstraintType(type: ConstraintType): ConstraintType {
  switch (type) {
    case 'lessOrEqual':
      return 'greaterOrEqual';
    case 'greaterOrEqual':
      return 'lessOrEqual';
    case 'equal':
      return 'equal';
  }
}

export function normalizeRHS(constraint: Constraint): {
  constraint: Constraint;
  step: TransformationStep | null;
} {
  if (!isNegative(constraint.rhs)) {
    return {
      constraint,
      step: null,
    };
  }

  const negatedCoefficients = constraint.coefficients.map(c => negateFraction(c));
  const negatedRhs = negateFraction(constraint.rhs);
  const newType = flipConstraintType(constraint.type);

  return {
    constraint: {
      coefficients: negatedCoefficients,
      type: newType,
      rhs: negatedRhs,
    },
    step: {
      description: `Нормалізація RHS: множення на -1, зміна знаку нерівності (${constraint.type} → ${newType})`,
      type: 'rhsNormalization',
    },
  };
}

export function normalizeAllConstraints(constraints: readonly Constraint[]): {
  constraints: Constraint[];
  steps: TransformationStep[];
} {
  const normalizedConstraints: Constraint[] = [];
  const steps: TransformationStep[] = [];

  for (let i = 0; i < constraints.length; i++) {
    const result = normalizeRHS(constraints[i]);
    normalizedConstraints.push(result.constraint);
    if (result.step) {
      steps.push({
        ...result.step,
        affectedConstraintIndex: i,
      });
    }
  }

  return { constraints: normalizedConstraints, steps };
}
