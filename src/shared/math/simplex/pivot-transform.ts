import type { Fraction } from '../fraction';
import type { BigMNumber } from '../big-m';
import { divide as divideFraction, subtract as subtractFraction, multiply as multiplyFraction } from '../fraction';
import { ZERO as BIGM_ZERO, add as addBigM, subtract as subtractBigM, multiplyByFraction } from '../big-m';
import type { SimplexTable, SimplexRow, PivotInfo } from '../../../types/simplex';
import type { Variable } from '../../../types/problem';

export function pivotTransform(table: SimplexTable, pivot: PivotInfo): SimplexTable {
  const newRows: SimplexRow[] = [];
  
  const pivotRow = table.rows[pivot.row];
  const newPivotRowCoefficients = pivotRow.coefficients.map(c => divideFraction(c, pivot.element));
  const newPivotRowRhs = divideFraction(pivotRow.rhs, pivot.element);
  
  const newBasisVariable = table.variables[pivot.column];
  const newBasisCoefficient = table.objectiveCoefficients[pivot.column];
  
  const leavingVariable = pivotRow.basisVariable;
  const shouldRemoveArtificial = leavingVariable.type === 'artificial';
  
  for (let i = 0; i < table.rows.length; i++) {
    if (i === pivot.row) {
      let coefficients = newPivotRowCoefficients;
      if (shouldRemoveArtificial) {
        coefficients = coefficients.filter((_, idx) => idx !== pivot.column);
      }
      newRows.push({
        basisVariable: newBasisVariable,
        basisCoefficient: newBasisCoefficient,
        rhs: newPivotRowRhs,
        coefficients,
      });
      continue;
    }
    
    const row = table.rows[i];
    const cellInPivotColumn = row.coefficients[pivot.column];
    
    const newCoefficients: Fraction[] = [];
    for (let j = 0; j < row.coefficients.length; j++) {
      if (shouldRemoveArtificial && j === pivot.column) {
        continue;
      }
      const originalValue = row.coefficients[j];
      const pivotRowValue = newPivotRowCoefficients[j];
      const newValue = subtractFraction(originalValue, multiplyFraction(cellInPivotColumn, pivotRowValue));
      newCoefficients.push(newValue);
    }
    
    const newRhs = subtractFraction(row.rhs, multiplyFraction(cellInPivotColumn, newPivotRowRhs));
    
    newRows.push({
      basisVariable: row.basisVariable,
      basisCoefficient: row.basisCoefficient,
      rhs: newRhs,
      coefficients: newCoefficients,
    });
  }
  
  const newVariables = shouldRemoveArtificial 
    ? table.variables.filter((_, idx) => idx !== pivot.column)
    : table.variables;
  
  const newObjectiveCoefficients = shouldRemoveArtificial
    ? table.objectiveCoefficients.filter((_, idx) => idx !== pivot.column)
    : table.objectiveCoefficients;
  
  const deltaValues = calculateDeltaValues(newRows, newObjectiveCoefficients, newVariables);
  const objectiveValue = calculateObjectiveValue(newRows);
  
  return {
    rows: newRows,
    objectiveCoefficients: newObjectiveCoefficients,
    deltaValues,
    objectiveValue,
    variables: newVariables,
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
