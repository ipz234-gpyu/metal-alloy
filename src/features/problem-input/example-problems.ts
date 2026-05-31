import type { OptimizationType, ConstraintType } from '../../types/problem';

export type ExampleProblem = {
  name: string;
  description: string;
  data: {
    optimization: OptimizationType;
    variableCount: number;
    objectiveCoefficients: string[];
    constraints: {
      coefficients: string[];
      type: ConstraintType;
      rhs: string;
    }[];
  };
};

export const exampleProblems: ExampleProblem[] = [
  {
    name: 'Задача про дієту',
    description: 'F = 5x₁ + 30x₂ → min',
    data: {
      optimization: 'minimize',
      variableCount: 2,
      objectiveCoefficients: ['5', '30'],
      constraints: [
        { coefficients: ['1', '2'], type: 'greaterOrEqual', rhs: '50' },
        { coefficients: ['0', '1'], type: 'greaterOrEqual', rhs: '5' },
        { coefficients: ['5', '2'], type: 'greaterOrEqual', rhs: '150' },
      ],
    },
  },
  {
    name: 'Задача максимізації',
    description: 'F = 3x₁ + 2x₂ → max',
    data: {
      optimization: 'maximize',
      variableCount: 2,
      objectiveCoefficients: ['3', '2'],
      constraints: [
        { coefficients: ['4', '2'], type: 'greaterOrEqual', rhs: '12' },
        { coefficients: ['1', '2'], type: 'lessOrEqual', rhs: '10' },
        { coefficients: ['2', '2'], type: 'equal', rhs: '6' },
      ],
    },
  },
  {
    name: 'Задача про сплави',
    description: 'F = 8x₁ + 17x₂ + 10x₃ + 12x₄ + 15x₅ → min',
    data: {
      optimization: 'minimize',
      variableCount: 5,
      objectiveCoefficients: ['8', '17', '10', '12', '15'],
      constraints: [
        { coefficients: ['1', '1', '1', '1', '1'], type: 'equal', rhs: '1' },
        { coefficients: ['0.45', '0.10', '0.40', '0.35', '0.20'], type: 'greaterOrEqual', rhs: '0.40' },
        { coefficients: ['0.45', '0.10', '0.40', '0.35', '0.20'], type: 'lessOrEqual', rhs: '0.60' },
        { coefficients: ['0.40', '0.80', '0.30', '0.25', '0.70'], type: 'greaterOrEqual', rhs: '0.30' },
        { coefficients: ['0.40', '0.80', '0.30', '0.25', '0.70'], type: 'lessOrEqual', rhs: '0.40' },
      ],
    },
  },
];
