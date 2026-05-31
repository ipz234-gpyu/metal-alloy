import type { Fraction } from '../fraction';
import type { BigMNumber } from '../big-m';
import { divide as divideFraction, isPositive, compare as compareFraction } from '../fraction';
import { isNegative as isBigMNegative, compare as compareBigM } from '../big-m';
import type { SimplexTable, PivotInfo } from '../../../types/simplex';

export function selectPivotColumn(table: SimplexTable): number | null {
  let mostNegativeIndex: number | null = null;
  let mostNegativeValue: BigMNumber | null = null;
  
  for (let j = 0; j < table.deltaValues.length; j++) {
    const delta = table.deltaValues[j];
    
    if (isBigMNegative(delta)) {
      if (mostNegativeValue === null) {
        mostNegativeValue = delta;
        mostNegativeIndex = j;
      } else {
        const cmp = compareBigM(delta, mostNegativeValue);
        if (cmp < 0 || (cmp === 0 && mostNegativeIndex !== null && j < mostNegativeIndex)) {
          mostNegativeValue = delta;
          mostNegativeIndex = j;
        }
      }
    }
  }
  
  return mostNegativeIndex;
}

export function selectPivotRow(table: SimplexTable, pivotColumn: number): number | null {
  let minRatio: Fraction | null = null;
  let minRatioRow: number | null = null;
  
  for (let i = 0; i < table.rows.length; i++) {
    const row = table.rows[i];
    const cellValue = row.coefficients[pivotColumn];
    
    if (isPositive(cellValue)) {
      const ratio = divideFraction(row.rhs, cellValue);
      
      if (minRatio === null) {
        minRatio = ratio;
        minRatioRow = i;
      } else {
        const cmp = compareFraction(ratio, minRatio);
        if (cmp < 0 || (cmp === 0 && minRatioRow !== null && i < minRatioRow)) {
          minRatio = ratio;
          minRatioRow = i;
        }
      }
    }
  }
  
  return minRatioRow;
}

export function getPivotElement(table: SimplexTable, pivotRow: number, pivotColumn: number): Fraction {
  return table.rows[pivotRow].coefficients[pivotColumn];
}

export function findPivot(table: SimplexTable): PivotInfo | null {
  const pivotColumn = selectPivotColumn(table);
  
  if (pivotColumn === null) {
    return null;
  }
  
  const pivotRow = selectPivotRow(table, pivotColumn);
  
  if (pivotRow === null) {
    return null;
  }
  
  const pivotElement = getPivotElement(table, pivotRow, pivotColumn);
  
  return {
    column: pivotColumn,
    row: pivotRow,
    element: pivotElement,
  };
}
