import { Box, Typography, Chip, Paper, Divider } from '@mui/material';
import type { SimplexIteration } from '../../types/simplex';
import { FractionDisplay } from '../../components/FractionDisplay';
import { BigMDisplay } from '../../components/BigMDisplay';
import { formatVariableName } from '../../shared/math/subscript';

type IterationDetailsProps = {
  iteration: SimplexIteration;
};

export function IterationDetails({ iteration }: IterationDetailsProps) {
  const hasPivot = iteration.pivotColumn !== null && iteration.pivotRow !== null && iteration.pivotElement !== null;
  
  const pivotColName = hasPivot ? formatVariableName(iteration.table.variables[iteration.pivotColumn!]?.name || '') : null;
  const pivotRowName = hasPivot ? formatVariableName(iteration.table.rows[iteration.pivotRow!]?.basisVariable.name || '') : null;
  
  return (
    <Paper variant="outlined" sx={{ mt: 2, overflow: 'hidden' }}>
      <Box sx={{ p: 2, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Деталі ітерації {iteration.iterationNumber}
        </Typography>
      </Box>
      
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 4, mb: 3, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Значення цільової функції:
            </Typography>
            <BigMDisplay value={iteration.objectiveValue} size="medium" />
          </Box>
          
          {hasPivot && (
            <>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Напрямний стовпець
                </Typography>
                <Chip 
                  label={pivotColName} 
                  size="small" 
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Напрямний рядок
                </Typography>
                <Chip 
                  label={pivotRowName} 
                  size="small" 
                  color="secondary"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Напрямний елемент
                </Typography>
                <Chip 
                  label={<FractionDisplay value={iteration.pivotElement!} size="small" />}
                  size="small" 
                  color="error"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
            </>
          )}
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Базисні змінні:
          </Typography>
          <Box sx={{ display: 'flex', bgcolor: 'background.paper', gap: 0.5, flexWrap: 'wrap' }}>
            {iteration.basisVariables.map((variable, i) => (
              <Chip 
                key={i} 
                label={variable.name} 
                size="small"
                color={
                  variable.type === 'artificial' ? 'error' : 
                  variable.type === 'slack' ? 'info' : 
                  variable.type === 'surplus' ? 'warning' : 
                  'default'
                }
                variant="outlined"
              />
            ))}
          </Box>
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ 
          bgcolor: 'background.paper', 
          p: 2, 
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
        }}>
          <Typography 
            variant="body2" 
            sx={{ 
              whiteSpace: 'pre-wrap', 
              fontFamily: 'monospace', 
              fontSize: '0.8125rem',
              lineHeight: 1.6,
              color: 'text.secondary',
            }}
          >
            {iteration.explanation}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
