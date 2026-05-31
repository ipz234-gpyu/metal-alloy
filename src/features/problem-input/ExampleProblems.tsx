import { Box, Button, Typography } from '@mui/material';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { exampleProblems, type ExampleProblem } from './example-problems';

type ExampleProblemsProps = {
  onSelect: (example: ExampleProblem) => void;
};

export function ExampleProblems({ onSelect }: ExampleProblemsProps) {
  return (
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: 2,
      py: 1.5,
      px: 2,
      borderRadius: 2,
      bgcolor: 'background.paper',
      border: '1px dashed',
      borderColor: 'divider',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.primary' }}>
        <LightbulbIcon fontSize="small" />
        <Typography variant="caption" sx={{ fontWeight: 500, background: 'background.paper' }}>
          Приклади:
        </Typography>
      </Box>
      
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {exampleProblems.map((example, i) => (
          <Button
            key={i}
            size="small"
            variant="text"
            onClick={() => onSelect(example)}
            sx={{ 
              textTransform: 'none',
              fontFamily: 'monospace',
              fontSize: '0.8125rem',
              color: 'primary.main',
              '&:hover': {
                bgcolor: 'primary.50',
              },
            }}
          >
            {example.name}
          </Button>
        ))}
      </Box>
    </Box>
  );
}
