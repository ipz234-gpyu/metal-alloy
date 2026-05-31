import type { Fraction } from '../shared/math/fraction';
import type { BigMNumber } from '../shared/math/big-m';
import type { Variable } from './problem';

export type SimplexRow = {
  readonly basisVariable: Variable;
  readonly basisCoefficient: BigMNumber;
  readonly rhs: Fraction;
  readonly coefficients: readonly Fraction[];
};

export type SimplexTable = {
  readonly rows: readonly SimplexRow[];
  readonly objectiveCoefficients: readonly BigMNumber[];
  readonly deltaValues: readonly BigMNumber[];
  readonly objectiveValue: BigMNumber;
  readonly variables: readonly Variable[];
};

export type PivotInfo = {
  readonly column: number;
  readonly row: number;
  readonly element: Fraction;
};

export type SimplexIteration = {
  readonly iterationNumber: number;
  readonly table: SimplexTable;
  readonly pivotColumn: number | null;
  readonly pivotRow: number | null;
  readonly pivotElement: Fraction | null;
  readonly deltaValues: readonly BigMNumber[];
  readonly objectiveValue: BigMNumber;
  readonly explanation: string;
  readonly basisVariables: readonly Variable[];
};

export type SolutionStatus = 'optimal' | 'unbounded' | 'infeasible';

export type Solution = {
  readonly status: SolutionStatus;
  readonly iterations: readonly SimplexIteration[];
  readonly variableValues: ReadonlyMap<string, Fraction>;
  readonly objectiveValue: Fraction;
  readonly originalObjectiveValue: Fraction;
  readonly wasMinConverted: boolean;
};
