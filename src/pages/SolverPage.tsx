import { useEffect, useCallback } from 'react';
import { Typography, Box, Divider, Alert, CircularProgress, Paper, Fade } from '@mui/material';
import InputIcon from '@mui/icons-material/Input';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CalculateIcon from '@mui/icons-material/Calculate';
import { ProblemInputForm } from '../features/problem-input';
import { SimplexTableView, IterationNavigator, IterationDetails, SolutionSummary } from '../features/simplex';
import { TransformationSteps } from '../features/solution-steps';
import { useProblemStore, useSolutionStore } from '../store';

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
      <Box sx={{ color: 'primary.main' }}>{icon}</Box>
      <Typography variant="h5">{title}</Typography>
    </Box>
  );
}

export function SolverPage() {
  const problem = useProblemStore((state) => state.problem);
  const solution = useSolutionStore((state) => state.solution);
  const canonicalResult = useSolutionStore((state) => state.canonicalResult);
  const currentIteration = useSolutionStore((state) => state.currentIteration);
  const isSolving = useSolutionStore((state) => state.isSolving);
  const error = useSolutionStore((state) => state.error);
  const solve = useSolutionStore((state) => state.solve);
  const selectIteration = useSolutionStore((state) => state.selectIteration);

  useEffect(() => {
    if (problem) {
      solve();
    }
  }, [problem, solve]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!solution) return;
    
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      selectIteration(currentIteration - 1);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      selectIteration(currentIteration + 1);
    }
  }, [solution, currentIteration, selectIteration]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const currentIterationData = solution?.iterations[currentIteration];

  return (
    <Box>
      <Fade in timeout={300}>
        <Paper 
          elevation={0} 
          sx={{ 
            p: 3, 
            mb: 4,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <SectionHeader icon={<InputIcon />} title="Введення задачі" />
          <ProblemInputForm />
        </Paper>
      </Fade>

      {error && (
        <Fade in timeout={200}>
          <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
        </Fade>
      )}

      {isSolving && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 6, gap: 2 }}>
          <CircularProgress size={48} />
          <Typography color="text.secondary">Обчислення...</Typography>
        </Box>
      )}

      {canonicalResult && !isSolving && (
        <Fade in timeout={400}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              mb: 4,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <SectionHeader icon={<AutoFixHighIcon />} title="Перетворення задачі" />
            <TransformationSteps result={canonicalResult} />
          </Paper>
        </Fade>
      )}

      {solution && !isSolving && (
        <Fade in timeout={400}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              mb: 4,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <SectionHeader icon={<CalculateIcon />} title="Симплекс-метод" />

            {solution.iterations.length > 1 && (
              <IterationNavigator
                currentIteration={currentIteration}
                totalIterations={solution.iterations.length}
                onPrevious={() => selectIteration(currentIteration - 1)}
                onNext={() => selectIteration(currentIteration + 1)}
              />
            )}

            {currentIterationData && (
              <>
                <SimplexTableView
                  table={currentIterationData.table}
                  pivotColumn={currentIterationData.pivotColumn}
                  pivotRow={currentIterationData.pivotRow}
                  title={`Таблиця ${currentIterationData.iterationNumber}`}
                />
                <IterationDetails iteration={currentIterationData} />
              </>
            )}

            <Divider sx={{ my: 3 }} />
            <SolutionSummary solution={solution} />
          </Paper>
        </Fade>
      )}
    </Box>
  );
}
