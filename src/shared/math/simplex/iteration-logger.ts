import { toString as fractionToString } from '../fraction';
import { toString as bigMToString } from '../big-m';
import type { SimplexTable, PivotInfo, SimplexIteration } from '../../../types/simplex';

export function generateIterationExplanation(
  _iterationNumber: number,
  table: SimplexTable,
  pivot: PivotInfo | null,
  isFinal: boolean
): string {
  if (isFinal) {
    return `Оптимальний розв'язок знайдено. F = ${bigMToString(table.objectiveValue)}`;
  }
  
  if (!pivot) {
    return 'Задача не обмежена або не має розв\'язку.';
  }
  
  const pivotVarName = table.variables[pivot.column]?.name || `x${pivot.column + 1}`;
  const basisVarName = table.rows[pivot.row]?.basisVariable.name || `x${pivot.row + 1}`;
  
  return `Напрямний стовпець: ${pivotVarName}, напрямний рядок: ${basisVarName}, напрямний елемент: ${fractionToString(pivot.element)}`;
}

export function createIteration(
  iterationNumber: number,
  table: SimplexTable,
  pivot: PivotInfo | null,
  explanation: string
): SimplexIteration {
  return {
    iterationNumber,
    table,
    pivotColumn: pivot?.column ?? null,
    pivotRow: pivot?.row ?? null,
    pivotElement: pivot?.element ?? null,
    deltaValues: table.deltaValues,
    objectiveValue: table.objectiveValue,
    explanation,
    basisVariables: table.rows.map(r => r.basisVariable),
  };
}
