import type { Fraction } from '../fraction';
import type { BigMNumber } from '../big-m';
import { ZERO as BIGM_ZERO, add as addBigM, subtract as subtractBigM, multiplyByFraction } from '../big-m';
import type { CanonicalForm } from '../../../types/canonical';
import type { SimplexTable, SimplexRow } from '../../../types/simplex';
import type { Variable } from '../../../types/problem';

export function buildInitialTable(canonicalForm: CanonicalForm): SimplexTable {
  const rows: SimplexRow[] = [];
  
  for (let i = 0; i < canonicalForm.constraints.length; i++) {
    const constraint = canonicalForm.constraints[i];
    
    if (constraint.basisVariableIndex === null) {
      throw new Error(`Constraint ${i} has no basis variable`);
    }
    
    const basisVariable = canonicalForm.variables.find(v => v.index === constraint.basisVariableIndex);
    if (!basisVariable) {
      throw new Error(`Basis variable with index ${constraint.basisVariableIndex} not found`);
    }
    
    const basisCoefficient = canonicalForm.objectiveCoefficients[basisVariable.index];
    
    const coefficients: Fraction[] = constraint.coefficients.map(c => c.constant);
    
    rows.push({
      basisVariable,
      basisCoefficient,
      rhs: constraint.rhs,
      coefficients,
    });
  }
  
  const deltaValues = calculateDeltaValues(rows, canonicalForm.objectiveCoefficients, canonicalForm.variables);
  
  const objectiveValue = calculateObjectiveValue(rows);
  
  return {
    rows,
    objectiveCoefficients: canonicalForm.objectiveCoefficients,
    deltaValues,
    objectiveValue,
    variables: canonicalForm.variables,
  };
}

function calculateDeltaValues(
  rows: readonly SimplexRow[],
  objectiveCoefficients: readonly BigMNumber[],
  variables: readonly Variable[]
): BigMNumber[] {
  const deltaValues: BigMNumber[] = [];
  
  for (let j = 0; j < variables.length; j++) {
    let sum = BIGM_ZERO;
    
    for (const row of rows) {
      const basisCoeff = row.basisCoefficient;
      const cellValue = row.coefficients[j];
      const product = multiplyByFraction(basisCoeff, cellValue);
      sum = addBigM(sum, product);
    }
    
    const c_j = objectiveCoefficients[j];
    const delta = subtractBigM(sum, c_j);
    
    deltaValues.push(delta);
  }
  
  return deltaValues;
}

function calculateObjectiveValue(
  rows: readonly SimplexRow[]
): BigMNumber {
  let sum = BIGM_ZERO;
  
  for (const row of rows) {
    const product = multiplyByFraction(row.basisCoefficient, row.rhs);
    sum = addBigM(sum, product);
  }
  
  return sum;
}
