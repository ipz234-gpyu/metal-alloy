import { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Stack,
  Alert,
  TextField,
  IconButton,
  Tooltip,
  Paper,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { create as createFraction } from '../../shared/math/fraction';
import { parseDecimalOrFraction } from '../../shared/math/decimal-converter';
import type { LPProblem, Constraint, ConstraintType, OptimizationType } from '../../types/problem';
import { useProblemStore } from '../../store';
import { ObjectiveFunctionInput } from './ObjectiveFunctionInput';
import { ConstraintsList } from './ConstraintsList';
import { ExampleProblems } from './ExampleProblems';
import type { ExampleProblem } from './example-problems';
import type { ConstraintFormData } from './ConstraintRow';

type FormState = {
  variableCount: number;
  optimization: OptimizationType;
  objectiveCoefficients: string[];
  constraints: ConstraintFormData[];
};

const initialFormState: FormState = {
  variableCount: 2,
  optimization: 'minimize',
  objectiveCoefficients: ['5', '30'],
  constraints: [
    { coefficients: ['1', '2'], type: 'greaterOrEqual', rhs: '50' },
    { coefficients: ['5', '2'], type: 'greaterOrEqual', rhs: '150' },
  ],
};

export function ProblemInputForm() {
  const { setProblem, validationErrors, clearValidationErrors } = useProblemStore();
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [error, setError] = useState<string | null>(null);

  const updateForm = (updates: Partial<FormState>) => {
    setFormState(prev => ({ ...prev, ...updates }));
  };

  const handleVariableCountChange = (newCount: number) => {
    if (newCount < 1 || newCount > 20) return;
    
    const newCoeffs = [...formState.objectiveCoefficients];
    while (newCoeffs.length < newCount) newCoeffs.push('0');
    while (newCoeffs.length > newCount) newCoeffs.pop();
    
    const newConstraints = formState.constraints.map(c => {
      const newCoeffs = [...c.coefficients];
      while (newCoeffs.length < newCount) newCoeffs.push('0');
      while (newCoeffs.length > newCount) newCoeffs.pop();
      return { ...c, coefficients: newCoeffs };
    });
    
    updateForm({ 
      variableCount: newCount, 
      objectiveCoefficients: newCoeffs,
      constraints: newConstraints,
    });
  };

  const addConstraint = () => {
    updateForm({
      constraints: [
        ...formState.constraints,
        { coefficients: Array(formState.variableCount).fill('0'), type: 'lessOrEqual', rhs: '0' },
      ],
    });
  };

  const removeConstraint = (index: number) => {
    updateForm({
      constraints: formState.constraints.filter((_, i) => i !== index),
    });
  };

  const updateConstraintCoefficients = (index: number, coefficients: string[]) => {
    updateForm({
      constraints: formState.constraints.map((c, i) => 
        i === index ? { ...c, coefficients } : c
      ),
    });
  };

  const updateConstraintType = (index: number, type: ConstraintType) => {
    updateForm({
      constraints: formState.constraints.map((c, i) => 
        i === index ? { ...c, type } : c
      ),
    });
  };

  const updateConstraintRhs = (index: number, rhs: string) => {
    updateForm({
      constraints: formState.constraints.map((c, i) => 
        i === index ? { ...c, rhs } : c
      ),
    });
  };

  const handleSubmit = () => {
    setError(null);
    clearValidationErrors();
    
    const parsedObjective = formState.objectiveCoefficients.map(parseDecimalOrFraction);
    if (parsedObjective.some(c => c === null)) {
      setError('Некоректні коефіцієнти цільової функції');
      return;
    }
    
    const parsedConstraints: Constraint[] = [];
    for (let i = 0; i < formState.constraints.length; i++) {
      const c = formState.constraints[i];
      const coeffs = c.coefficients.map(parseDecimalOrFraction);
      if (coeffs.some(co => co === null)) {
        setError(`Некоректні коефіцієнти в обмеженні ${i + 1}`);
        return;
      }
      const rhs = parseDecimalOrFraction(c.rhs);
      if (rhs === null) {
        setError(`Некоректне RHS в обмеженні ${i + 1}`);
        return;
      }
      parsedConstraints.push({
        coefficients: coeffs as ReturnType<typeof createFraction>[],
        type: c.type,
        rhs,
      });
    }
    
    const problem: LPProblem = {
      objective: {
        coefficients: parsedObjective as ReturnType<typeof createFraction>[],
        optimization: formState.optimization,
      },
      constraints: parsedConstraints,
      variableCount: formState.variableCount,
    };
    
    setProblem(problem);
  };

  const handleClear = () => {
    setFormState({
      variableCount: 2,
      optimization: 'minimize',
      objectiveCoefficients: ['0', '0'],
      constraints: [{ coefficients: ['0', '0'], type: 'lessOrEqual', rhs: '0' }],
    });
    setError(null);
    clearValidationErrors();
  };

  const loadExample = (example: ExampleProblem) => {
    setFormState({
      variableCount: example.data.variableCount,
      optimization: example.data.optimization,
      objectiveCoefficients: [...example.data.objectiveCoefficients],
      constraints: example.data.constraints.map(c => ({
        coefficients: [...c.coefficients],
        type: c.type,
        rhs: c.rhs,
      })),
    });
    setError(null);
    clearValidationErrors();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <ExampleProblems onSelect={loadExample} />
        <Tooltip title="Очистити форму">
          <IconButton size="small" onClick={handleClear} color="inherit">
            <RestartAltIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      
      <Stack spacing={2}>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              Змінних:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton 
                size="small" 
                onClick={() => handleVariableCountChange(formState.variableCount - 1)}
                disabled={formState.variableCount <= 1}
                sx={{ border: '1px solid', borderColor: 'divider', width: 32, height: 32 }}
              >
                <RemoveIcon fontSize="small" />
              </IconButton>
              <TextField
                size="small"
                type="number"
                value={formState.variableCount}
                onChange={(e) => handleVariableCountChange(parseInt(e.target.value, 10) || 1)}
                slotProps={{ htmlInput: { min: 1, max: 20, readOnly: true } }}
                sx={{ 
                  width: 60, 
                  '& .MuiInputBase-input': { textAlign: 'center', fontWeight: 700 },
                }}
              />
              <IconButton 
                size="small" 
                onClick={() => handleVariableCountChange(formState.variableCount + 1)}
                disabled={formState.variableCount >= 20}
                sx={{ border: '1px solid', borderColor: 'divider', width: 32, height: 32 }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Paper>
        
        <ObjectiveFunctionInput
          coefficients={formState.objectiveCoefficients}
          optimization={formState.optimization}
          onCoefficientsChange={(coefficients) => updateForm({ objectiveCoefficients: coefficients })}
          onOptimizationChange={(optimization) => updateForm({ optimization })}
        />
        
        <ConstraintsList
          constraints={formState.constraints}
          variableCount={formState.variableCount}
          onAdd={addConstraint}
          onRemove={removeConstraint}
          onCoefficientsChange={updateConstraintCoefficients}
          onTypeChange={updateConstraintType}
          onRhsChange={updateConstraintRhs}
        />
        
        {error && (
          <Alert severity="error">{error}</Alert>
        )}
        
        {validationErrors.length > 0 && (
          <Alert severity="error">
            {validationErrors.map((e, i) => (
              <div key={i}>{e.message}</div>
            ))}
          </Alert>
        )}
        
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          sx={{ 
            py: 1.5,
            fontWeight: 600,
            fontSize: '1rem',
          }}
        >
          Розв'язати задачу
        </Button>
      </Stack>
    </Box>
  );
}
