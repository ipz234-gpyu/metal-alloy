import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import type { SimplexTable } from '../../types/simplex';
import { FractionDisplay } from '../../components/FractionDisplay';
import { BigMDisplay } from '../../components/BigMDisplay';
import { formatVariableName } from '../../shared/math/subscript';

type SimplexTableViewProps = {
  table: SimplexTable;
  pivotColumn?: number | null;
  pivotRow?: number | null;
  title?: string;
};

export function SimplexTableView({ 
  table, 
  pivotColumn = null, 
  pivotRow = null,
  title 
}: SimplexTableViewProps) {
  const isHighlighted = (rowIdx: number, colIdx: number): boolean => {
    return rowIdx === pivotRow && colIdx === pivotColumn;
  };

  const isColumnHighlighted = (colIdx: number): boolean => {
    return colIdx === pivotColumn;
  };

  const isRowHighlighted = (rowIdx: number): boolean => {
    return rowIdx === pivotRow;
  };

  return (
    <Box sx={{ mb: 3 }}>
      {title && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant="h6" sx={{ fontSize: '1rem' }}>
            {title}
          </Typography>
          {pivotColumn !== null && pivotRow !== null && (
            <Chip 
              size="small" 
              label={`Pivot: ${table.rows[pivotRow]?.basisVariable.name || '?'} × ${table.variables[pivotColumn]?.name || '?'}`}
              color="primary"
              sx={{ fontWeight: 600 }}
            />
          )}
        </Box>
      )}
      <TableContainer 
        sx={{ 
          overflowX: 'auto',
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Table size="small" sx={{ minWidth: 400 }}>
          <TableHead>
            <TableRow>
              <TableCell 
                sx={{ 
                  fontWeight: 700, 
                  bgcolor: 'background.default',
                  borderBottom: '2px solid',
                  borderBottomColor: 'divider',
                  minWidth: 40,
                  position: 'sticky',
                  left: 0,
                  zIndex: 1,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700 }}>C</Typography>
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 700, 
                  bgcolor: 'background.default',
                  borderBottom: '2px solid',
                  borderBottomColor: 'divider',
                  minWidth: 40,
                  position: 'sticky',
                  left: 40,
                  zIndex: 1,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700 }}>B</Typography>
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 700, 
                  bgcolor: 'background.default',
                  borderBottom: '2px solid',
                  borderBottomColor: 'divider',
                  minWidth: 60,
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700 }}>A₀</Typography>
              </TableCell>
              {table.variables.map((variable, j) => (
                <TableCell 
                  key={j}
                  sx={{ 
                    fontWeight: 700, 
                    bgcolor: isColumnHighlighted(j) ? 'primary.light' : 'background.default',
                    color: isColumnHighlighted(j) ? 'white' : 'inherit',
                    borderBottom: '2px solid',
                    borderBottomColor: 'divider',
                    textAlign: 'center',
                    minWidth: 60,
                    transition: 'background-color 0.2s',
                    boxShadow: isColumnHighlighted(j) 
                      ? 'inset 2px 0 0 #1d4ed8, inset -2px 0 0 #1d4ed8' 
                      : 'none',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>
                    {formatVariableName(variable.name)}
                  </Typography>
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell 
                colSpan={2}
                sx={{ 
                  position: 'sticky',
                  left: 0,
                  zIndex: 1,
                  bgcolor: 'background.paper',
                  borderBottom: '1px solid',
                  borderBottomColor: 'divider',
                }}
              />
              <TableCell 
                sx={{ 
                  bgcolor: 'background.paper',
                  borderBottom: '1px solid',
                  borderBottomColor: 'divider',
                }}
              />
              {table.objectiveCoefficients.map((coeff, j) => (
                <TableCell 
                  key={j}
                  sx={{ 
                    bgcolor: isColumnHighlighted(j) ? 'primary.light' : 'background.paper',
                    color: isColumnHighlighted(j) ? 'white' : 'text.secondary',
                    borderBottom: '1px solid',
                    borderBottomColor: 'divider',
                    textAlign: 'center',
                    transition: 'background-color 0.2s',
                    boxShadow: isColumnHighlighted(j) 
                      ? 'inset 2px 0 0 #1d4ed8, inset -2px 0 0 #1d4ed8' 
                      : 'none',
                  }}
                >
                  <BigMDisplay value={coeff} size="small" />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {table.rows.map((row, i) => (
              <TableRow 
                key={i}
                sx={{ 
                  bgcolor: isRowHighlighted(i) ? 'primary.50' : 'background.paper',
                  transition: 'background-color 0.2s',
                  '&:hover': {
                    bgcolor: isRowHighlighted(i) ? 'primary.50' : 'action.hover',
                  },
                }}
              >
                <TableCell
                  sx={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    bgcolor: isRowHighlighted(i) ? 'primary.50' : 'background.paper',
                    borderBottom: '1px solid',
                    borderBottomColor: 'divider',
                    transition: 'background-color 0.2s',
                    boxShadow: isRowHighlighted(i) 
                      ? 'inset 0 2px 0 #1d4ed8, inset 0 -2px 0 #1d4ed8' 
                      : 'none',
                  }}
                >
                  <BigMDisplay value={row.basisCoefficient} size="small" />
                </TableCell>
                <TableCell 
                  sx={{ 
                    fontWeight: 700,
                    position: 'sticky',
                    left: 40,
                    zIndex: 1,
                    bgcolor: isRowHighlighted(i) ? 'primary.50' : 'background.paper',
                    borderBottom: '1px solid',
                    borderBottomColor: 'divider',
                    transition: 'background-color 0.2s',
                    boxShadow: isRowHighlighted(i) 
                      ? 'inset 0 2px 0 #1d4ed8, inset 0 -2px 0 #1d4ed8' 
                      : 'none',
                  }}
                >
                  {formatVariableName(row.basisVariable.name)}
                </TableCell>
                <TableCell
                  sx={{
                    borderBottom: '1px solid',
                    borderBottomColor: 'divider',
                    textAlign: 'center',
                    bgcolor: isRowHighlighted(i) ? 'primary.50' : 'transparent',
                    transition: 'background-color 0.2s',
                    boxShadow: isRowHighlighted(i) 
                      ? 'inset 0 2px 0 #2563eb, inset 0 -2px 0 #2563eb' 
                      : 'none',
                  }}
                >
                  <FractionDisplay value={row.rhs} size="small" />
                </TableCell>
                {row.coefficients.map((coeff, j) => (
                  <TableCell 
                    key={j}
                    sx={{ 
                      bgcolor: isHighlighted(i, j) 
                        ? 'error.main' 
                        : isColumnHighlighted(j) 
                          ? 'primary.50' 
                          : 'transparent',
                      color: isHighlighted(i, j) ? 'white' : 'inherit',
                      fontWeight: isHighlighted(i, j) ? 700 : 400,
                      textAlign: 'center',
                      borderBottom: '1px solid',
                      borderBottomColor: 'divider',
                      transition: 'all 0.2s',
                      boxShadow: [
                        isColumnHighlighted(j) ? 'inset 2px 0 0 #2563eb, inset -2px 0 0 #2563eb' : '',
                        isRowHighlighted(i) ? 'inset 0 2px 0 #2563eb, inset 0 -2px 0 #2563eb' : '',
                      ].filter(Boolean).join(', ') || 'none',
                      ...(isHighlighted(i, j) && {
                        outline: '2px solid #b91c1c',
                        outlineOffset: '-2px',
                      }),
                    }}
                  >
                    <FractionDisplay value={coeff} size="small" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            <TableRow sx={{ bgcolor: 'background.default' }}>
              <TableCell 
                colSpan={2} 
                sx={{ 
                  fontWeight: 700,
                  position: 'sticky',
                  left: 0,
                  zIndex: 1,
                  bgcolor: 'background.default',
                  borderBottom: 'none',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700 }}>Δ</Typography>
              </TableCell>
              <TableCell 
                sx={{ 
                  bgcolor: 'background.default',
                  borderBottom: 'none',
                  textAlign: 'center',
                }}
              >
                <BigMDisplay value={table.objectiveValue} size="small" />
              </TableCell>
              {table.deltaValues.map((delta, j) => (
                <TableCell 
                  key={j}
                  sx={{ 
                    bgcolor: isColumnHighlighted(j) ? 'primary.light' : 'background.default',
                    color: isColumnHighlighted(j) ? 'white' : 'inherit',
                    textAlign: 'center',
                    borderBottom: 'none',
                    transition: 'all 0.2s',
                    boxShadow: isColumnHighlighted(j) 
                      ? 'inset 2px 0 0 #1d4ed8, inset -2px 0 0 #1d4ed8' 
                      : 'none',
                  }}
                >
                  <BigMDisplay value={delta} size="small" />
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
