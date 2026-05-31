import { Box, TextField, FormControl, Select, MenuItem, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { ConstraintType } from '../../types/problem';
import { formatVariableWithIndex } from '../../shared/math/subscript';

export type ConstraintFormData = {
  coefficients: string[];
  type: ConstraintType;
  rhs: string;
};

type ConstraintRowProps = {
  constraint: ConstraintFormData;
  index: number;
  variableCount: number;
  canDelete: boolean;
  onCoefficientsChange: (index: number, coefficients: string[]) => void;
  onTypeChange: (index: number, type: ConstraintType) => void;
  onRhsChange: (index: number, rhs: string) => void;
  onDelete: (index: number) => void;
};

const constraintTypeLabels: Record<ConstraintType, string> = {
  lessOrEqual: '≤',
  greaterOrEqual: '≥',
  equal: '=',
};

export function ConstraintRow({
  constraint,
  index,
  canDelete,
  onCoefficientsChange,
  onTypeChange,
  onRhsChange,
  onDelete,
}: ConstraintRowProps) {
  const handleCoefficientChange = (coeffIndex: number, value: string) => {
    const newCoeffs = [...constraint.coefficients];
    newCoeffs[coeffIndex] = value;
    onCoefficientsChange(index, newCoeffs);
  };

  const getInputWidth = (value: string) => {
    const len = Math.max(value.length, 1);
    return Math.max(36, len * 10 + 20);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      flexWrap: 'wrap',
      gap: 0.5,
      py: 1,
      px: 1.5,
      borderRadius: 1.5,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
    }}>
      {constraint.coefficients.map((coeff, j) => (
        <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {j > 0 && (
            <Box component="span" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
              {coeff.startsWith('-') ? '−' : '+'}
            </Box>
          )}
          <TextField
            size="small"
            value={coeff.startsWith('-') ? coeff.slice(1) : coeff}
            onChange={(e) => {
              const val = e.target.value;
              handleCoefficientChange(j, coeff.startsWith('-') ? `-${val}` : val);
            }}
            onDoubleClick={() => {
              if (!coeff.startsWith('-') && coeff !== '0') {
                handleCoefficientChange(j, `-${coeff}`);
              } else if (coeff.startsWith('-')) {
                handleCoefficientChange(j, coeff.slice(1));
              }
            }}
            sx={{ 
              width: getInputWidth(coeff.startsWith('-') ? coeff.slice(1) : coeff),
              minWidth: 36,
              '& .MuiInputBase-input': { 
                textAlign: 'center',
                fontFamily: 'monospace',
                fontSize: '0.875rem',
                py: 0.5,
                px: 0.5,
              },
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />
          <Box component="span" sx={{ 
            fontFamily: 'monospace', 
            fontStyle: 'italic', 
            fontSize: '0.875rem',
          }}>
            {formatVariableWithIndex(j)}
          </Box>
        </Box>
      ))}
      
      <FormControl size="small" sx={{ minWidth: 45 }}>
        <Select
          value={constraint.type}
          onChange={(e) => onTypeChange(index, e.target.value as ConstraintType)}
          sx={{ 
            fontSize: '0.875rem',
            borderRadius: 1.5,
            '& .MuiSelect-select': { py: 0.5 },
          }}
        >
          {(Object.keys(constraintTypeLabels) as ConstraintType[]).map(type => (
            <MenuItem key={type} value={type} sx={{ fontFamily: 'monospace' }}>
              {constraintTypeLabels[type]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      <TextField
        size="small"
        value={constraint.rhs}
        onChange={(e) => onRhsChange(index, e.target.value)}
        sx={{ 
          width: getInputWidth(constraint.rhs),
          minWidth: 36,
          '& .MuiInputBase-input': { 
            textAlign: 'center',
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            py: 0.5,
            px: 0.5,
          },
          '& .MuiOutlinedInput-root': {
            borderRadius: 1.5,
          },
        }}
      />
      
      <IconButton 
        size="small" 
        onClick={() => onDelete(index)} 
        disabled={!canDelete}
        color="inherit"
        sx={{ ml: 0.5 }}
      >
        <DeleteIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
