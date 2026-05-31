import type { Fraction } from '../fraction';
import { ZERO as FRACTION_ZERO, negate as negateFraction } from '../fraction';
import type { CanonicalForm } from '../../../types/canonical';
import type { Solution, SimplexIteration, SimplexTable } from '../../../types/simplex';
import type { Variable } from '../../../types/problem';
import { buildInitialTable } from './initial-table';
import { findPivot } from './pivot-selection';
import { pivotTransform } from './pivot-transform';
import { isOptimal, isUnbounded, isInfeasible } from './optimality-check';
import { generateIterationExplanation, createIteration } from './iteration-logger';

const MAX_ITERATIONS = 1000;

export function solve(canonicalForm: CanonicalForm): Solution {
  const iterations: SimplexIteration[] = [];
  const originalVariables = canonicalForm.variables.filter(v => v.type === 'decision');
  
  let currentTable = buildInitialTable(canonicalForm);
  
  const initialExplanation = generateIterationExplanation(1, currentTable, findPivot(currentTable), false);
  iterations.push(createIteration(1, currentTable, findPivot(currentTable), initialExplanation));
  
  let iterationCount = 1;
  
  while (iterationCount < MAX_ITERATIONS) {
    if (isOptimal(currentTable)) {
      if (isInfeasible(currentTable)) {
        return createInfeasibleSolution(iterations, canonicalForm.wasMinConverted);
      }
      
      return createOptimalSolution(iterations, currentTable, canonicalForm.wasMinConverted, originalVariables);
    }
    
    const pivot = findPivot(currentTable);
    
    if (!pivot) {
      return createUnboundedSolution(iterations, canonicalForm.wasMinConverted);
    }
    
    if (isUnbounded(currentTable, pivot.column)) {
      return createUnboundedSolution(iterations, canonicalForm.wasMinConverted);
    }
    
    currentTable = pivotTransform(currentTable, pivot);
    iterationCount++;
    
    const explanation = generateIterationExplanation(iterationCount, currentTable, findPivot(currentTable), false);
    iterations.push(createIteration(iterationCount, currentTable, findPivot(currentTable), explanation));
  }
  
  throw new Error(`Maximum iterations (${MAX_ITERATIONS}) exceeded`);
}

function createOptimalSolution(
  iterations: readonly SimplexIteration[],
  finalTable: SimplexTable,
  wasMinConverted: boolean,
  originalVariables: readonly Variable[]
): Solution {
  const variableValues = new Map<string, Fraction>();
  
  for (const row of finalTable.rows) {
    variableValues.set(row.basisVariable.name, row.rhs);
  }
  
  for (const variable of originalVariables) {
    if (!variableValues.has(variable.name)) {
      variableValues.set(variable.name, FRACTION_ZERO);
    }
  }
  
  const objectiveValue = finalTable.objectiveValue.constant;
  const originalObjectiveValue = wasMinConverted ? negateFraction(objectiveValue) : objectiveValue;
  
  return {
    status: 'optimal',
    iterations,
    variableValues,
    objectiveValue,
    originalObjectiveValue,
    wasMinConverted,
  };
}

function createUnboundedSolution(
  iterations: readonly SimplexIteration[],
  wasMinConverted: boolean
): Solution {
  return {
    status: 'unbounded',
    iterations,
    variableValues: new Map(),
    objectiveValue: FRACTION_ZERO,
    originalObjectiveValue: FRACTION_ZERO,
    wasMinConverted,
  };
}

function createInfeasibleSolution(
  iterations: readonly SimplexIteration[],
  wasMinConverted: boolean
): Solution {
  return {
    status: 'infeasible',
    iterations,
    variableValues: new Map(),
    objectiveValue: FRACTION_ZERO,
    originalObjectiveValue: FRACTION_ZERO,
    wasMinConverted,
  };
}
