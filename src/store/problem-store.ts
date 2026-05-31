import { create } from 'zustand';
import type { LPProblem } from '../types/problem';

export type ValidationError = {
  field: string;
  message: string;
};

export type ValidationResult = {
  valid: boolean;
  errors: ValidationError[];
};

export function validateProblem(problem: LPProblem): ValidationResult {
  const errors: ValidationError[] = [];
  
  if (problem.variableCount < 1) {
    errors.push({ field: 'variableCount', message: 'Кількість змінних повинна бути >= 1' });
  }
  
  if (problem.objective.coefficients.length !== problem.variableCount) {
    errors.push({ 
      field: 'objective', 
      message: `Очікується ${problem.variableCount} коефіцієнтів, отримано ${problem.objective.coefficients.length}` 
    });
  }
  
  if (problem.constraints.length === 0) {
    errors.push({ field: 'constraints', message: 'Повинно бути хоча б одне обмеження' });
  }
  
  for (let i = 0; i < problem.constraints.length; i++) {
    const constraint = problem.constraints[i];
    if (constraint.coefficients.length !== problem.variableCount) {
      errors.push({ 
        field: `constraints[${i}]`, 
        message: `Обмеження ${i + 1}: очікується ${problem.variableCount} коефіцієнтів` 
      });
    }
  }
  
  return { valid: errors.length === 0, errors };
}

type ProblemState = {
  problem: LPProblem | null;
  validationErrors: ValidationError[];
  setProblem: (problem: LPProblem) => void;
  setProblemWithValidation: (problem: LPProblem) => boolean;
  clearProblem: () => void;
  clearValidationErrors: () => void;
};

export const useProblemStore = create<ProblemState>((set) => ({
  problem: null,
  validationErrors: [],
  
  setProblem: (problem) => set({ problem, validationErrors: [] }),
  
  setProblemWithValidation: (problem) => {
    const result = validateProblem(problem);
    if (result.valid) {
      set({ problem, validationErrors: [] });
      return true;
    }
    set({ validationErrors: result.errors });
    return false;
  },
  
  clearProblem: () => set({ problem: null, validationErrors: [] }),
  
  clearValidationErrors: () => set({ validationErrors: [] }),
}));
