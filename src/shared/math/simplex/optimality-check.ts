import { isPositive, isZero } from '../fraction';
import { isNegative as isBigMNegative, hasM } from '../big-m';
import type { SimplexTable } from '../../../types/simplex';

export function isOptimal(table: SimplexTable): boolean {
  for (const delta of table.deltaValues) {
    if (isBigMNegative(delta)) {
      return false;
    }
  }
  return true;
}

export function isUnbounded(table: SimplexTable, pivotColumn: number): boolean {
  for (const row of table.rows) {
    const cellValue = row.coefficients[pivotColumn];
    if (isPositive(cellValue)) {
      return false;
    }
  }
  return true;
}

export function isInfeasible(table: SimplexTable): boolean {
  for (const row of table.rows) {
    if (row.basisVariable.type === 'artificial') {
      if (!isZero(row.rhs)) {
        return true;
      }
    }
  }
  return false;
}

export function hasArtificialInBasis(table: SimplexTable): boolean {
  for (const row of table.rows) {
    if (row.basisVariable.type === 'artificial') {
      return true;
    }
  }
  return false;
}

export function hasMDelta(table: SimplexTable): boolean {
  for (const delta of table.deltaValues) {
    if (hasM(delta)) {
      return true;
    }
  }
  return false;
}
