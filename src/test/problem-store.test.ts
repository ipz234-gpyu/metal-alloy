import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useProblemStore, validateProblem } from '../store/problem-store';
import { create as createFraction } from '../shared/math/fraction';
import type { LPProblem } from '../types/problem';

describe('validateProblem', () => {
  it('валідує коректну задачу', () => {
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1), createFraction(2)],
        optimization: 'maximize',
      },
      constraints: [
        {
          coefficients: [createFraction(1), createFraction(1)],
          type: 'lessOrEqual',
          rhs: createFraction(10),
        },
      ],
      variableCount: 2,
    };

    const result = validateProblem(problem);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('знаходить помилку при нульовій кількості змінних', () => {
    const problem: LPProblem = {
      objective: {
        coefficients: [],
        optimization: 'maximize',
      },
      constraints: [],
      variableCount: 0,
    };

    const result = validateProblem(problem);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('знаходить помилку при невідповідності кількості коефіцієнтів', () => {
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1)],
        optimization: 'maximize',
      },
      constraints: [],
      variableCount: 2,
    };

    const result = validateProblem(problem);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.field === 'objective')).toBe(true);
  });

  it('знаходить помилку при відсутності обмежень', () => {
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1)],
        optimization: 'maximize',
      },
      constraints: [],
      variableCount: 1,
    };

    const result = validateProblem(problem);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.field === 'constraints')).toBe(true);
  });

  it('знаходить помилку при невідповідності кількості коефіцієнтів в обмеженні', () => {
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1), createFraction(2)],
        optimization: 'maximize',
      },
      constraints: [
        {
          coefficients: [createFraction(1)],
          type: 'lessOrEqual',
          rhs: createFraction(10),
        },
      ],
      variableCount: 2,
    };

    const result = validateProblem(problem);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.field.startsWith('constraints'))).toBe(true);
  });
});

describe('useProblemStore', () => {
  beforeEach(() => {
    useProblemStore.getState().clearProblem();
  });

  it('має початковий стан', () => {
    const { result } = renderHook(() => useProblemStore());
    expect(result.current.problem).toBeNull();
    expect(result.current.validationErrors).toHaveLength(0);
  });

  it('встановлює задачу', () => {
    const { result } = renderHook(() => useProblemStore());
    
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1), createFraction(2)],
        optimization: 'maximize',
      },
      constraints: [
        {
          coefficients: [createFraction(1), createFraction(1)],
          type: 'lessOrEqual',
          rhs: createFraction(10),
        },
      ],
      variableCount: 2,
    };

    act(() => {
      result.current.setProblem(problem);
    });

    expect(result.current.problem).toEqual(problem);
    expect(result.current.validationErrors).toHaveLength(0);
  });

  it('очищує задачу', () => {
    const { result } = renderHook(() => useProblemStore());
    
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1)],
        optimization: 'maximize',
      },
      constraints: [
        {
          coefficients: [createFraction(1)],
          type: 'lessOrEqual',
          rhs: createFraction(5),
        },
      ],
      variableCount: 1,
    };

    act(() => {
      result.current.setProblem(problem);
    });

    expect(result.current.problem).not.toBeNull();

    act(() => {
      result.current.clearProblem();
    });

    expect(result.current.problem).toBeNull();
  });

  it('валідує та встановлює коректну задачу', () => {
    const { result } = renderHook(() => useProblemStore());
    
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1), createFraction(2)],
        optimization: 'maximize',
      },
      constraints: [
        {
          coefficients: [createFraction(1), createFraction(1)],
          type: 'lessOrEqual',
          rhs: createFraction(10),
        },
      ],
      variableCount: 2,
    };

    let success = false;
    act(() => {
      success = result.current.setProblemWithValidation(problem);
    });

    expect(success).toBe(true);
    expect(result.current.problem).toEqual(problem);
    expect(result.current.validationErrors).toHaveLength(0);
  });

  it('не встановлює некоректну задачу', () => {
    const { result } = renderHook(() => useProblemStore());
    
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1)],
        optimization: 'maximize',
      },
      constraints: [],
      variableCount: 2,
    };

    let success = true;
    act(() => {
      success = result.current.setProblemWithValidation(problem);
    });

    expect(success).toBe(false);
    expect(result.current.problem).toBeNull();
    expect(result.current.validationErrors.length).toBeGreaterThan(0);
  });

  it('очищує помилки валідації', () => {
    const { result } = renderHook(() => useProblemStore());
    
    const problem: LPProblem = {
      objective: {
        coefficients: [createFraction(1)],
        optimization: 'maximize',
      },
      constraints: [],
      variableCount: 2,
    };

    act(() => {
      result.current.setProblemWithValidation(problem);
    });

    expect(result.current.validationErrors.length).toBeGreaterThan(0);

    act(() => {
      result.current.clearValidationErrors();
    });

    expect(result.current.validationErrors).toHaveLength(0);
  });
});
