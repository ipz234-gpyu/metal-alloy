import { Box, Typography, Alert, Chip, Divider, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import type { Solution } from '../../types/simplex';
import { FractionDisplay } from '../../components/FractionDisplay';
import { formatVariableName } from '../../shared/math/subscript';

type SolutionSummaryProps = {
  solution: Solution;
};

const statusLabels: Record<string, string> = {
  optimal: 'Оптимальний розв\'язок знайдено',
  unbounded: 'Задача необмежена',
  infeasible: 'Задача не має розв\'язку',
};

const statusColors: Record<string, 'success' | 'warning' | 'error'> = {
  optimal: 'success',
  unbounded: 'warning',
  infeasible: 'error',
};

const statusIcons: Record<string, React.ReactNode> = {
  optimal: <CheckCircleIcon />,
  unbounded: <WarningIcon />,
  infeasible: <ErrorIcon />,
};

export function SolutionSummary({ solution }: SolutionSummaryProps) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Typography variant="h6">
          Результат
        </Typography>
        <Chip 
          icon={statusIcons[solution.status] as React.ReactElement}
          label={statusLabels[solution.status]}
          color={statusColors[solution.status]}
          size="medium"
          sx={{ fontWeight: 600 }}
        />
      </Box>
      
      {solution.status === 'optimal' && (
        <>
          <Paper 
            variant="outlined"
            sx={{ 
              mb: 3, 
              p: 3, 
              background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
              borderColor: 'success.main',
              color: 'success.dark',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontSize: '1rem' }}>
              {solution.wasMinConverted ? 'Мінімальне' : 'Максимальне'} значення цільової функції:
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.dark' }}>
              F = <FractionDisplay value={solution.originalObjectiveValue} size="large" />
            </Typography>
          </Paper>
          
          <Divider sx={{ my: 3 }} />
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom sx={{ mb: 1.5 }}>
              Значення змінних:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {Array.from(solution.variableValues.entries())
                .filter(([name]) => name.startsWith('x'))
                .sort(([a], [b]) => {
                  const numA = parseInt(a.slice(1), 10);
                  const numB = parseInt(b.slice(1), 10);
                  return numA - numB;
                })
                .map(([name, value]) => (
                  <Paper
                    key={name}
                    variant="outlined"
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      bgcolor: Number(value.numerator) > 0 ? 'primary.50' : 'background.paper',
                      borderColor: Number(value.numerator) > 0 ? 'primary.main' : 'divider',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {formatVariableName(name)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">=</Typography>
                    <FractionDisplay value={value} size="small" />
                  </Paper>
                ))}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, color: 'text.secondary' }}>
            <Typography variant="body2">
              Кількість ітерацій: <strong>{solution.iterations.length}</strong>
            </Typography>
          </Box>
        </>
      )}
      
      {solution.status === 'unbounded' && (
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Задача не має кінцевого оптимального розв'язку. Цільова функція може збільшуватися безмежно.
        </Alert>
      )}
      
      {solution.status === 'infeasible' && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          Задача не має допустимого розв'язку. Обмеження суперечливі.
        </Alert>
      )}
    </Box>
  );
}
