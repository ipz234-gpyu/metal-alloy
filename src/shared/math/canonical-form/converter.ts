import type { Fraction } from '../fraction';
import type { BigMNumber } from '../big-m';
import { ZERO as FRACTION_ZERO, ONE as FRACTION_ONE, create as createFraction } from '../fraction';
import { fromFraction, NEGATIVE_M } from '../big-m';
import type { LPProblem, Variable } from '../../../types/problem';
import type { CanonicalForm, CanonicalConstraint, CanonicalizationResult, TransformationStep } from '../../../types/canonical';
import { convertMinToMax } from './min-to-max';
import { normalizeAllConstraints } from './rhs-normalization';
import { createSlackVariable } from './slack-variables';
import { createSurplusVariable } from './surplus-variables';
import { createArtificialVariable } from './artificial-variables';

type ExpandedConstraint = {
  coefficients: BigMNumber[];
  rhs: Fraction;
  basisVariableIndex: number | null;
  originalIndex: number;
};

export function toCanonicalForm(problem: LPProblem): CanonicalizationResult {
  const transformationSteps: TransformationStep[] = [];
  const variables: Variable[] = [];
  
  for (let i = 0; i < problem.variableCount; i++) {
    variables.push({
      index: i,
      name: `x${i + 1}`,
      type: 'decision',
    });
  }

  const { objective: maxObjective, step: minToMaxStep } = convertMinToMax(problem);
  if (minToMaxStep) {
    transformationSteps.push(minToMaxStep);
  }

  const { constraints: normalizedConstraints, steps: normalizationSteps } = normalizeAllConstraints(problem.constraints);
  transformationSteps.push(...normalizationSteps);

  const expandedConstraints: ExpandedConstraint[] = normalizedConstraints.map((c, i) => ({
    coefficients: c.coefficients.map(coeff => fromFraction(coeff)),
    rhs: c.rhs,
    basisVariableIndex: null,
    originalIndex: i,
  }));

  const objectiveCoefficients: BigMNumber[] = maxObjective.coefficients.map(c => fromFraction(c));

  let nextVariableIndex = problem.variableCount;

  for (let i = 0; i < normalizedConstraints.length; i++) {
    const constraint = normalizedConstraints[i];
    const expanded = expandedConstraints[i];

    if (constraint.type === 'lessOrEqual') {
      const slackVar = createSlackVariable(nextVariableIndex);
      variables.push(slackVar);
      
      for (const ec of expandedConstraints) {
        ec.coefficients.push(fromFraction(FRACTION_ZERO));
      }
      expanded.coefficients[expanded.coefficients.length - 1] = fromFraction(FRACTION_ONE);
      expanded.basisVariableIndex = slackVar.index;
      
      objectiveCoefficients.push(fromFraction(FRACTION_ZERO));
      
      transformationSteps.push({
        description: `Додано slack змінну ${slackVar.name} для обмеження ${i + 1} (≤)`,
        type: 'addSlack',
        affectedConstraintIndex: i,
        addedVariable: slackVar,
      });
      
      nextVariableIndex++;
    }
  }

  for (let i = 0; i < normalizedConstraints.length; i++) {
    const constraint = normalizedConstraints[i];
    const expanded = expandedConstraints[i];

    if (constraint.type === 'greaterOrEqual') {
      const surplusVar = createSurplusVariable(nextVariableIndex);
      variables.push(surplusVar);
      
      for (const ec of expandedConstraints) {
        ec.coefficients.push(fromFraction(FRACTION_ZERO));
      }
      expanded.coefficients[expanded.coefficients.length - 1] = fromFraction(createFraction(-1n));
      
      objectiveCoefficients.push(fromFraction(FRACTION_ZERO));
      
      transformationSteps.push({
        description: `Додано surplus змінну ${surplusVar.name} для обмеження ${i + 1} (≥)`,
        type: 'addSurplus',
        affectedConstraintIndex: i,
        addedVariable: surplusVar,
      });
      
      nextVariableIndex++;
    }
  }

  for (let i = 0; i < normalizedConstraints.length; i++) {
    const constraint = normalizedConstraints[i];
    const expanded = expandedConstraints[i];

    if (constraint.type === 'greaterOrEqual' || constraint.type === 'equal') {
      const artificialVar = createArtificialVariable(nextVariableIndex);
      variables.push(artificialVar);
      
      for (const ec of expandedConstraints) {
        ec.coefficients.push(fromFraction(FRACTION_ZERO));
      }
      expanded.coefficients[expanded.coefficients.length - 1] = fromFraction(FRACTION_ONE);
      expanded.basisVariableIndex = artificialVar.index;
      
      objectiveCoefficients.push(NEGATIVE_M);
      
      transformationSteps.push({
        description: `Додано штучну змінну ${artificialVar.name} для обмеження ${i + 1} (${constraint.type === 'equal' ? '=' : '≥'})`,
        type: 'addArtificial',
        affectedConstraintIndex: i,
        addedVariable: artificialVar,
      });
      
      nextVariableIndex++;
    }
  }

  const canonicalConstraints: CanonicalConstraint[] = expandedConstraints.map(ec => ({
    coefficients: ec.coefficients,
    rhs: ec.rhs,
    basisVariableIndex: ec.basisVariableIndex,
  }));

  const canonicalForm: CanonicalForm = {
    objectiveCoefficients,
    constraints: canonicalConstraints,
    variables,
    optimization: 'maximize',
    wasMinConverted: problem.objective.optimization === 'minimize',
  };

  return {
    canonicalForm,
    transformationSteps,
    originalConstraints: problem.constraints,
  };
}
