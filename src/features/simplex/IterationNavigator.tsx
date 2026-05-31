import { Typography, Paper, IconButton, Box, Tooltip } from '@mui/material';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

type IterationNavigatorProps = {
  currentIteration: number;
  totalIterations: number;
  onPrevious: () => void;
  onNext: () => void;
};

export function IterationNavigator({
  currentIteration,
  totalIterations,
  onPrevious,
  onNext,
}: IterationNavigatorProps) {
  return (
    <Paper 
      variant="outlined" 
      sx={{ 
        p: 2, 
        mb: 3,
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        gap: 2,
        bgcolor: 'background.paper',
      }}
    >
      <Tooltip title="Попередня (←)">
        <span>
          <IconButton
            onClick={onPrevious}
            disabled={currentIteration <= 0}
            color="primary"
            sx={{ 
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { bgcolor: 'primary.50' },
            }}
          >
            <KeyboardArrowLeftIcon />
          </IconButton>
        </span>
      </Tooltip>
      
      <Box sx={{ textAlign: 'center', minWidth: 120 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.25 }}>
          Ітерація
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1 }}>
          {currentIteration + 1} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>з {totalIterations}</Box>
        </Typography>
      </Box>
      
      <Tooltip title="Наступна (→)">
        <span>
          <IconButton
            onClick={onNext}
            disabled={currentIteration >= totalIterations - 1}
            color="primary"
            sx={{ 
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { bgcolor: 'primary.50' },
            }}
          >
            <KeyboardArrowRightIcon />
          </IconButton>
        </span>
      </Tooltip>
      
      <Box sx={{ ml: 2, display: 'flex', gap: 0.5 }}>
        {Array.from({ length: totalIterations }, (_, i) => (
          <Box
            key={i}
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: i === currentIteration ? 'primary.main' : 'grey.300',
              transition: 'all 0.2s',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: i === currentIteration ? 'primary.dark' : 'grey.400',
              },
            }}
          />
        ))}
      </Box>
    </Paper>
  );
}
