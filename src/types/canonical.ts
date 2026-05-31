import type { Fraction } from '../shared/math/fraction';
import type { BigMNumber } from '../shared/math/big-m';
import type { Variable, Constraint, OptimizationType } from './problem';

export type CanonicalConstraint = {
  readonly coefficients: readonly BigMNumber[];
  readonly rhs: Fraction;
  readonly basisVariableIndex: number | null;
};

export type CanonicalForm = {
  readonly objectiveCoefficients: readonly BigMNumber[];
  readonly constraints: readonly CanonicalConstraint[];
  readonly variables: readonly Variable[];
  readonly optimization: OptimizationType;
  readonly wasMinConverted: boolean;
};

export type TransformationStep = {
  readonly description: string;
  readonly type: 'minToMax' | 'rhsNormalization' | 'addSlack' | 'addSurplus' | 'addArtificial';
  readonly affectedConstraintIndex?: number;
  readonly addedVariable?: Variable;
};

export type CanonicalizationResult = {
  readonly canonicalForm: CanonicalForm;
  readonly transformationSteps: readonly TransformationStep[];
  readonly originalConstraints: readonly Constraint[];
};
