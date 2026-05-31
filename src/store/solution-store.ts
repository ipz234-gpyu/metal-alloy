import { create } from 'zustand';
import type { Solution } from '../types/simplex';
import type { CanonicalizationResult } from '../types/canonical';
import { solve } from '../shared/math/simplex';
import { toCanonicalForm } from '../shared/math/canonical-form';
import { useProblemStore } from './problem-store';

type SolutionState = {
  solution: Solution | null;
  canonicalResult: CanonicalizationResult | null;
  currentIteration: number;
  isSolving: boolean;
  error: string | null;
  solve: () => void;
  reset: () => void;
  selectIteration: (iteration: number) => void;
};

export const useSolutionStore = create<SolutionState>((set, get) => ({
  solution: null,
  canonicalResult: null,
  currentIteration: 0,
  isSolving: false,
  error: null,
  
  solve: () => {
    const problem = useProblemStore.getState().problem;
    if (!problem) {
      set({ error: 'Задачу не задано' });
      return;
    }
    
    set({ isSolving: true, error: null });
    
    try {
      const canonicalResult = toCanonicalForm(problem);
      const solution = solve(canonicalResult.canonicalForm);
      
      set({
        solution,
        canonicalResult,
        currentIteration: 0,
        isSolving: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Невідома помилка',
        isSolving: false,
      });
    }
  },
  
  reset: () => {
    set({
      solution: null,
      canonicalResult: null,
      currentIteration: 0,
      isSolving: false,
      error: null,
    });
  },
  
  selectIteration: (iteration) => {
    const solution = get().solution;
    if (solution && iteration >= 0 && iteration < solution.iterations.length) {
      set({ currentIteration: iteration });
    }
  },
}));
