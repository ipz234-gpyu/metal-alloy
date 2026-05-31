import { Box } from '@mui/material';
import type { BigMNumber } from '../../shared/math/big-m';
import { FractionDisplay } from '../FractionDisplay';
import { isZero, equals, create as createFraction } from '../../shared/math/fraction';

type BigMDisplayProps = {
  value: BigMNumber;
  size?: 'small' | 'medium' | 'large';
};

const sizeMap = {
  small: '0.75rem',
  medium: '0.875rem',
  large: '1.25rem',
};

export function BigMDisplay({ value, size = 'medium' }: BigMDisplayProps) {
  const hasMPart = !isZero(value.mCoefficient);
  const hasConstantPart = !isZero(value.constant);
  const fontSize = sizeMap[size];
  
  if (!hasMPart && !hasConstantPart) {
    return (
      <Box component="span" sx={{ fontFamily: 'monospace', fontSize }}>
        0
      </Box>
    );
  }
  
  const ONE = createFraction(1n);
  const NEGATIVE_ONE = createFraction(-1n);
  
  return (
    <Box 
      component="span" 
      sx={{ 
        display: 'inline-flex', 
        alignItems: 'center',
        verticalAlign: 'middle',
        fontFamily: 'monospace',
        fontSize,
      }}
    >
      {hasMPart && (
        <>
          {equals(value.mCoefficient, ONE) && (
            <Box component="span" sx={{ fontStyle: 'italic' }}>M</Box>
          )}
          {equals(value.mCoefficient, NEGATIVE_ONE) && (
            <Box component="span" sx={{ fontStyle: 'italic' }}>−M</Box>
          )}
          {!equals(value.mCoefficient, ONE) && !equals(value.mCoefficient, NEGATIVE_ONE) && (
            <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
              <FractionDisplay value={value.mCoefficient} size={size} />
              <Box component="span" sx={{ fontStyle: 'italic', ml: '1px' }}>M</Box>
            </Box>
          )}
        </>
      )}
      
      {hasConstantPart && (
        <>
          {hasMPart && (
            <Box component="span" sx={{ mx: '3px' }}>
              {value.constant.numerator > 0n ? '+' : '−'}
            </Box>
          )}
          {!hasMPart ? (
            <FractionDisplay value={value.constant} size={size} />
          ) : (
            <FractionDisplay 
              value={{ 
                numerator: value.constant.numerator > 0n ? value.constant.numerator : -value.constant.numerator, 
                denominator: value.constant.denominator 
              }} 
              size={size} 
            />
          )}
        </>
      )}
    </Box>
  );
}
