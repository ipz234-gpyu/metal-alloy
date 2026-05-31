import type { Fraction } from '../shared/math/fraction';

export type OptimizationType = 'maximize' | 'minimize';

export type ConstraintType = 'lessOrEqual' | 'greaterOrEqual' | 'equal';

export type VariableType = 'decision' | 'slack' | 'surplus' | 'artificial';

export type Variable = {
  readonly index: number;
  readonly name: string;
  readonly type: VariableType;
};

export type Constraint = {
  readonly coefficients: readonly Fraction[];
  readonly type: ConstraintType;
  readonly rhs: Fraction;
};

export type ObjectiveFunction = {
  readonly coefficients: readonly Fraction[];
  readonly optimization: OptimizationType;
};

export type LPProblem = {
  readonly objective: ObjectiveFunction;
  readonly constraints: readonly Constraint[];
  readonly variableCount: number;
};
