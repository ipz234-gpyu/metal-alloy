import { Box, TextField, Select, MenuItem } from '@mui/material';
import { formatVariableWithIndex } from '../../shared/math/subscript';

type ObjectiveFunctionInputProps = {
  coefficients: string[];
  optimization: 'minimize' | 'maximize';
  onCoefficientsChange: (coefficients: string[]) => void;
  onOptimizationChange: (optimization: 'minimize' | 'maximize') => void;
};

export function ObjectiveFunctionInput({ 
  coefficients, 
  optimization, 
  onCoefficientsChange,
  onOptimizationChange,
}: ObjectiveFunctionInputProps) {
  const handleChange = (index: number, value: string) => {
    const newCoeffs = [...coefficients];
    newCoeffs[index] = value;
    onCoefficientsChange(newCoeffs);
  };

  const getInputWidth = (value: string) => {
    const len = Math.max(value.length, 1);
    return Math.max(40, len * 10 + 24);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      flexWrap: 'wrap',
      gap: 0.75,
      py: 2,
      px: 3,
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
    }}>
      <Box component="span" sx={{ 
        fontFamily: 'monospace', 
        fontWeight: 700, 
        fontSize: '1.25rem',
      }}>
        F =
      </Box>
      
      {coefficients.map((coeff, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {i > 0 && (
            <Box component="span" sx={{ 
              color: 'text.secondary', 
              fontSize: '1rem',
            }}>
              +
            </Box>
          )}
          
          <TextField
            size="small"
            value={coeff}
            onChange={(e) => handleChange(i, e.target.value)}
            sx={{ 
              width: getInputWidth(coeff),
              minWidth: 40,
              '& .MuiInputBase-input': { 
                textAlign: 'center',
                fontFamily: 'monospace',
                fontSize: '1rem',
                fontWeight: 500,
                py: 0.5,
                px: 1,
              },
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />
          
          <Box component="span" sx={{ 
            fontFamily: 'monospace', 
            fontStyle: 'italic',
            fontSize: '1rem',
          }}>
            {formatVariableWithIndex(i)}
          </Box>
        </Box>
      ))}
      
      <Box sx={{ mx: 1, color: 'text.secondary', fontSize: '1.25rem' }}>→</Box>
      
      <Select
        value={optimization}
        onChange={(e) => onOptimizationChange(e.target.value as 'minimize' | 'maximize')}
        size="small"
        sx={{ 
          minWidth: 80,
          fontWeight: 600,
          borderRadius: 1.5,
          '& .MuiSelect-select': {
            py: 0.5,
          },
        }}
      >
        <MenuItem value="maximize" sx={{ fontWeight: 600 }}>Max</MenuItem>
        <MenuItem value="minimize" sx={{ fontWeight: 600 }}>Min</MenuItem>
      </Select>
    </Box>
  );
}
