import { Box } from '@mui/material';
import type { Fraction } from '../../shared/math/fraction';

type FractionDisplayProps = {
  value: Fraction;
  size?: 'small' | 'medium' | 'large';
};

const sizeMap = {
  small: { fontSize: '0.75rem', lineHeight: '1.2', gap: '1px' },
  medium: { fontSize: '0.875rem', lineHeight: '1.2', gap: '2px' },
  large: { fontSize: '2.25rem', lineHeight: '1.2', gap: '3px' },
};

export function FractionDisplay({ value, size = 'medium' }: FractionDisplayProps) {
  const styles = sizeMap[size];
  
  if (value.denominator === 1n) {
    return (
      <Box component="span" sx={{ fontSize: styles.fontSize, fontFamily: 'monospace' }}>
        {value.numerator.toString()}
      </Box>
    );
  }
  
  const isNegative = value.numerator < 0n;
  const absNumerator = isNegative ? -value.numerator : value.numerator;
  
  return (
    <Box 
      component="span" 
      sx={{ 
        display: 'inline-flex', 
        alignItems: 'center',
        verticalAlign: 'middle',
        mx: '2px',
      }}
    >
      {isNegative && (
        <Box component="span" sx={{ fontSize: styles.fontSize, fontFamily: 'monospace', mr: '2px' }}>
          −
        </Box>
      )}
      <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box component="span" sx={{ fontSize: styles.fontSize, fontFamily: 'monospace', lineHeight: styles.lineHeight }}>
          {absNumerator.toString()}
        </Box>
        <Box sx={{ width: '100%', height: '1px', bgcolor: 'currentColor', my: '1px' }} />
        <Box component="span" sx={{ fontSize: styles.fontSize, fontFamily: 'monospace', lineHeight: styles.lineHeight }}>
          {value.denominator.toString()}
        </Box>
      </Box>
    </Box>
  );
}
