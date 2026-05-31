import { Box, Typography, IconButton, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { ConstraintType } from '../../types/problem';
import { ConstraintRow, type ConstraintFormData } from './ConstraintRow';

type ConstraintsListProps = {
  constraints: ConstraintFormData[];
  variableCount: number;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onCoefficientsChange: (index: number, coefficients: string[]) => void;
  onTypeChange: (index: number, type: ConstraintType) => void;
  onRhsChange: (index: number, rhs: string) => void;
};

export function ConstraintsList({
  constraints,
  variableCount,
  onAdd,
  onRemove,
  onCoefficientsChange,
  onTypeChange,
  onRhsChange,
}: ConstraintsListProps) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Typography variant="subtitle2">Обмеження:</Typography>
        <IconButton size="small" onClick={onAdd}>
          <AddIcon />
        </IconButton>
      </Box>
      
      <Stack spacing={1}>
        {constraints.map((constraint, i) => (
          <ConstraintRow
            key={i}
            constraint={constraint}
            index={i}
            variableCount={variableCount}
            canDelete={constraints.length > 1}
            onCoefficientsChange={onCoefficientsChange}
            onTypeChange={onTypeChange}
            onRhsChange={onRhsChange}
            onDelete={onRemove}
          />
        ))}
      </Stack>
    </Box>
  );
}
