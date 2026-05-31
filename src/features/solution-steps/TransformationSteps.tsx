import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Chip,
  Paper,
  Stack,
  Divider,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { CanonicalizationResult, TransformationStep } from '../../types/canonical';
import type { BigMNumber } from '../../shared/math/big-m';
import type { Fraction } from '../../shared/math/fraction';
import { formatVariableName } from '../../shared/math/subscript';
import { toString as bigMToString } from '../../shared/math/big-m';
import { toString as fractionToString, create as createFraction } from '../../shared/math/fraction';

type TransformationStepsProps = {
  result: CanonicalizationResult;
};

function formatObjective(objCoeffs: readonly BigMNumber[], vars: readonly { name: string }[]): string {
  const terms: string[] = [];
  objCoeffs.forEach((c, i) => {
    if (c.mCoefficient.numerator === 0n && c.constant.numerator === 0n) return;
    const varName = formatVariableName(vars[i]?.name || `x${i + 1}`);
    const cStr = bigMToString(c);
    if (terms.length === 0) {
      terms.push(`${cStr}${varName}`);
    } else {
      terms.push(`${cStr.startsWith('-') ? '−' : '+'} ${cStr.startsWith('-') ? cStr.slice(1) : cStr}${varName}`);
    }
  });
  return `F = ${terms.join(' ')}`;
}

function formatConstraint(coeffs: readonly BigMNumber[], vars: readonly { name: string }[], rhs: Fraction): string {
  const terms: string[] = [];
  coeffs.forEach((c, j) => {
    if (c.mCoefficient.numerator === 0n && c.constant.numerator === 0n) return;
    const varName = formatVariableName(vars[j]?.name || `x${j + 1}`);
    const cStr = bigMToString(c);
    if (terms.length === 0) {
      terms.push(`${cStr}${varName}`);
    } else {
      terms.push(`${cStr.startsWith('-') ? '−' : '+'} ${cStr.startsWith('-') ? cStr.slice(1) : cStr}${varName}`);
    }
  });
  return `${terms.join(' ')} = ${fractionToString(rhs)}`;
}

function StepDetails({ step, result }: { step: TransformationStep; result: CanonicalizationResult }) {
  const vars = result.canonicalForm.variables.filter(v => v.type === 'decision');
  const objCoeffs = result.canonicalForm.objectiveCoefficients;
  
  if (step.type === 'minToMax') {
    const decisionCoeffs = objCoeffs.slice(0, vars.length);
    const originalCoeffs = decisionCoeffs.map(c => ({
      mCoefficient: { numerator: -c.mCoefficient.numerator, denominator: c.mCoefficient.denominator } as Fraction,
      constant: { numerator: -c.constant.numerator, denominator: c.constant.denominator } as Fraction,
    })) as unknown as BigMNumber[];
    
    return (
      <Stack spacing={1.5}>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            Симплекс-алгоритм завжди шукає максимум.
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            За правилом математики: <strong>min F = max (-F)</strong>
          </Typography>
          <Typography variant="body2">
            Множимо цільову функцію на -1:
          </Typography>
        </Box>
        
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Було:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {formatObjective(originalCoeffs, vars)} → min
          </Box>
        </Box>
        
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'success.main' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Стало:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {formatObjective(decisionCoeffs, vars)} → max
          </Box>
        </Box>
      </Stack>
    );
  }
  
  if (step.type === 'rhsNormalization') {
    return (
      <Stack spacing={1.5}>
        <Typography variant="body2">
          Вільний член (RHS) від'ємний.
        </Typography>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          Помножуємо весь рядок на -1 та змінюємо знак нерівності:
        </Box>
        <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem', p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'warning.main' }}>
          ≤ → ≥  або  ≥ → ≤
        </Box>
      </Stack>
    );
  }
  
  if (step.type === 'addSlack' && step.addedVariable) {
    const constraintIdx = step.affectedConstraintIndex ?? 0;
    const origCoeffs = result.canonicalForm.constraints[constraintIdx]?.coefficients ?? [];
    const rhs = result.canonicalForm.constraints[constraintIdx]?.rhs ?? createFraction(0n);
    
    return (
      <Stack spacing={1.5}>
        <Typography variant="body2">
          Для обмеження з типом <Chip label="≤" size="small" sx={{ mx: 0.5 }} />
          додаємо slack змінну з коефіцієнтом +1:
        </Typography>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Додаємо:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            + {formatVariableName(step.addedVariable.name)}
          </Box>
        </Box>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'success.main' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Результат:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {formatConstraint(origCoeffs, vars, rhs)} + {formatVariableName(step.addedVariable.name)}
          </Box>
        </Box>
      </Stack>
    );
  }
  
  if (step.type === 'addSurplus' && step.addedVariable) {
    const constraintIdx = step.affectedConstraintIndex ?? 0;
    const origCoeffs = result.canonicalForm.constraints[constraintIdx]?.coefficients ?? [];
    const rhs = result.canonicalForm.constraints[constraintIdx]?.rhs ?? createFraction(0n);
    
    return (
      <Stack spacing={1.5}>
        <Typography variant="body2">
          Для обмеження з типом <Chip label="≥" size="small" sx={{ mx: 0.5 }} />
          додаємо surplus змінну з коефіцієнтом -1:
        </Typography>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Додаємо:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            − {formatVariableName(step.addedVariable.name)}
          </Box>
        </Box>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'success.main' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Результат:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {formatConstraint(origCoeffs, vars, rhs)} − {formatVariableName(step.addedVariable.name)}
          </Box>
        </Box>
      </Stack>
    );
  }
  
  if (step.type === 'addArtificial' && step.addedVariable) {
    return (
      <Stack spacing={1.5}>
        <Typography variant="body2">
          Для отримання початкового базису додаємо штучну змінну:
        </Typography>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Додаємо змінну:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            {formatVariableName(step.addedVariable.name)} з коефіцієнтом +1
          </Box>
        </Box>
        <Box sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            В цільовій функції:
          </Typography>
          <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
            додаємо <strong>−M</strong> · {formatVariableName(step.addedVariable.name)}
          </Box>
        </Box>
      </Stack>
    );
  }
  
  return <Typography variant="body2">{step.description}</Typography>;
}

export function TransformationSteps({ result }: TransformationStepsProps) {
  if (result.transformationSteps.length === 0) {
    return null;
  }

  const variablesByType = {
    decision: result.canonicalForm.variables.filter(v => v.type === 'decision'),
    slack: result.canonicalForm.variables.filter(v => v.type === 'slack'),
    surplus: result.canonicalForm.variables.filter(v => v.type === 'surplus'),
    artificial: result.canonicalForm.variables.filter(v => v.type === 'artificial'),
  };

  return (
    <Box>
      <Stack spacing={1.5}>
        {result.transformationSteps.map((step, index) => (
          <Accordion 
            key={index} 
            defaultExpanded={index < 2}
            sx={{ 
              '&::before': { display: 'none' },
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <AccordionSummary 
              expandIcon={<ExpandMoreIcon />}
              sx={{ minHeight: 48, '&.Mui-expanded': { minHeight: 48 } }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                <Chip 
                  label={step.description.split(':')[0]} 
                  size="small"
                  color={
                    step.type === 'minToMax' ? 'info' :
                    step.type === 'rhsNormalization' ? 'warning' :
                    step.type === 'addSlack' ? 'info' :
                    step.type === 'addSurplus' ? 'warning' : 'error'
                  }
                  sx={{ fontWeight: 600, minWidth: 140 }}
                />
                {step.addedVariable && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">+</Typography>
                    <Chip 
                      label={formatVariableName(step.addedVariable.name)} 
                      size="small" 
                      color={
                        step.addedVariable.type === 'slack' ? 'info' :
                        step.addedVariable.type === 'surplus' ? 'warning' : 'error'
                      }
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>
                )}
                {step.affectedConstraintIndex !== undefined && (
                  <Chip 
                    label={`#${step.affectedConstraintIndex + 1}`} 
                    size="small" 
                    variant="outlined"
                    sx={{ ml: 'auto' }}
                  />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0 }}>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                <StepDetails step={step} result={result} />
              </Paper>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
      
      <Accordion sx={{ mt: 2 }} defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" sx={{ fontSize: '1rem' }}>Канонічна форма</Typography>
          <Chip label={`${result.canonicalForm.variables.length} змінних`} size="small" sx={{ ml: 1 }} />
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 220 }}>
              <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>Змінні:</Typography>
              
              {variablesByType.decision.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Початкові змінні</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {variablesByType.decision.map((v) => (
                      <Chip key={v.index} label={formatVariableName(v.name)} size="small" variant="outlined" sx={{ fontFamily: 'monospace' }} />
                    ))}
                  </Box>
                </Box>
              )}
              
              {variablesByType.slack.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: 'info.main' }}>Вільні змінні (slack)</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {variablesByType.slack.map((v) => (
                      <Chip key={v.index} label={formatVariableName(v.name)} size="small" color="info" sx={{ fontFamily: 'monospace' }} />
                    ))}
                  </Box>
                </Box>
              )}
              
              {variablesByType.surplus.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: 'warning.main' }}>Вільні змінні (surplus)</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {variablesByType.surplus.map((v) => (
                      <Chip key={v.index} label={formatVariableName(v.name)} size="small" color="warning" sx={{ fontFamily: 'monospace' }} />
                    ))}
                  </Box>
                </Box>
              )}
              
              {variablesByType.artificial.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: 'error.main' }}>Штучні змінні</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {variablesByType.artificial.map((v) => (
                      <Chip key={v.index} label={formatVariableName(v.name)} size="small" color="error" sx={{ fontFamily: 'monospace' }} />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
            
            <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' } }} />
            
            <Box sx={{ flex: 2, minWidth: 300 }}>
              <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>Цільова функція:</Typography>
              <Box sx={{ fontFamily: 'monospace', fontSize: '1rem', p: 1.5, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider', mb: 2 }}>
                {formatObjective(result.canonicalForm.objectiveCoefficients, result.canonicalForm.variables)}
              </Box>
              
              <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>Обмеження:</Typography>
              <Stack spacing={0.5}>
                {result.canonicalForm.constraints.map((c, i) => (
                  <Box key={i} sx={{ fontFamily: 'monospace', fontSize: '0.875rem', p: 1, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                    {formatConstraint(c.coefficients, result.canonicalForm.variables, c.rhs)}
                  </Box>
                ))}
              </Stack>
            </Box>
          </Box>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
