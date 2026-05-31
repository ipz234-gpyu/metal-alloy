import {
  type Fraction,
  create as createFraction,
  add as addFraction,
  subtract as subtractFraction,
  multiply as multiplyFraction,
  negate as negateFraction,
  compare as compareFraction,
  equals as equalsFraction,
  isZero as isZeroFraction,
  isPositive as isPositiveFraction,
  isNegative as isNegativeFraction,
  ZERO as FRACTION_ZERO,
  ONE as FRACTION_ONE,
  toString as fractionToString,
} from '../fraction';

export type BigMNumber = {
  readonly mCoefficient: Fraction;
  readonly constant: Fraction;
};

export function create(
  mCoefficient: Fraction | bigint | number,
  constant: Fraction | bigint | number = 0n
): BigMNumber {
  const mCoeff = typeof mCoefficient === 'object' 
    ? mCoefficient 
    : createFraction(mCoefficient);
  const constPart = typeof constant === 'object' 
    ? constant 
    : createFraction(constant);
  
  return {
    mCoefficient: mCoeff,
    constant: constPart,
  };
}

export function fromFraction(f: Fraction): BigMNumber {
  return {
    mCoefficient: FRACTION_ZERO,
    constant: f,
  };
}

export function fromNumber(n: number | bigint): BigMNumber {
  return fromFraction(createFraction(n));
}

export function fromM(mCoefficient: Fraction | bigint | number = 1n): BigMNumber {
  const mCoeff = typeof mCoefficient === 'object' 
    ? mCoefficient 
    : createFraction(mCoefficient);
  return {
    mCoefficient: mCoeff,
    constant: FRACTION_ZERO,
  };
}

export const ZERO: BigMNumber = {
  mCoefficient: FRACTION_ZERO,
  constant: FRACTION_ZERO,
};

export const M: BigMNumber = {
  mCoefficient: FRACTION_ONE,
  constant: FRACTION_ZERO,
};

export const NEGATIVE_M: BigMNumber = {
  mCoefficient: createFraction(-1n),
  constant: FRACTION_ZERO,
};

export function add(a: BigMNumber, b: BigMNumber): BigMNumber {
  return {
    mCoefficient: addFraction(a.mCoefficient, b.mCoefficient),
    constant: addFraction(a.constant, b.constant),
  };
}

export function subtract(a: BigMNumber, b: BigMNumber): BigMNumber {
  return {
    mCoefficient: subtractFraction(a.mCoefficient, b.mCoefficient),
    constant: subtractFraction(a.constant, b.constant),
  };
}

export function multiplyByFraction(a: BigMNumber, f: Fraction): BigMNumber {
  return {
    mCoefficient: multiplyFraction(a.mCoefficient, f),
    constant: multiplyFraction(a.constant, f),
  };
}

export function multiplyByNumber(a: BigMNumber, n: number | bigint): BigMNumber {
  return multiplyByFraction(a, createFraction(n));
}

export function multiply(a: BigMNumber, b: BigMNumber): BigMNumber {
  const hasM_a = !isZeroFraction(a.mCoefficient);
  const hasM_b = !isZeroFraction(b.mCoefficient);
  
  if (hasM_a && hasM_b) {
    throw new Error('Cannot multiply two BigMNumber with M coefficients (M^2 not supported)');
  }
  
  if (hasM_a) {
    return {
      mCoefficient: multiplyFraction(a.mCoefficient, b.constant),
      constant: multiplyFraction(a.constant, b.constant),
    };
  }
  
  if (hasM_b) {
    return {
      mCoefficient: multiplyFraction(a.constant, b.mCoefficient),
      constant: multiplyFraction(a.constant, b.constant),
    };
  }
  
  return {
    mCoefficient: FRACTION_ZERO,
    constant: multiplyFraction(a.constant, b.constant),
  };
}

export function negate(a: BigMNumber): BigMNumber {
  return {
    mCoefficient: negateFraction(a.mCoefficient),
    constant: negateFraction(a.constant),
  };
}

export function compare(a: BigMNumber, b: BigMNumber): -1 | 0 | 1 {
  const mCompare = compareFraction(a.mCoefficient, b.mCoefficient);
  if (mCompare !== 0) return mCompare;
  return compareFraction(a.constant, b.constant);
}

export function equals(a: BigMNumber, b: BigMNumber): boolean {
  return compare(a, b) === 0;
}

export function isZero(a: BigMNumber): boolean {
  return isZeroFraction(a.mCoefficient) && isZeroFraction(a.constant);
}

export function isPositive(a: BigMNumber): boolean {
  if (isPositiveFraction(a.mCoefficient)) return true;
  if (isNegativeFraction(a.mCoefficient)) return false;
  return isPositiveFraction(a.constant);
}

export function isNegative(a: BigMNumber): boolean {
  if (isNegativeFraction(a.mCoefficient)) return true;
  if (isPositiveFraction(a.mCoefficient)) return false;
  return isNegativeFraction(a.constant);
}

export function hasM(a: BigMNumber): boolean {
  return !isZeroFraction(a.mCoefficient);
}

export function toString(a: BigMNumber): string {
  const hasMPart = !isZeroFraction(a.mCoefficient);
  const hasConstantPart = !isZeroFraction(a.constant);
  
  if (!hasMPart && !hasConstantPart) {
    return '0';
  }
  
  let result = '';
  
  if (hasMPart) {
    const mCoeff = a.mCoefficient;
    if (equalsFraction(mCoeff, FRACTION_ONE)) {
      result = 'M';
    } else if (equalsFraction(mCoeff, createFraction(-1n))) {
      result = '-M';
    } else {
      result = `${fractionToString(mCoeff)}M`;
    }
  }
  
  if (hasConstantPart) {
    if (hasMPart) {
      if (isPositiveFraction(a.constant)) {
        result += ` + ${fractionToString(a.constant)}`;
      } else {
        result += ` - ${fractionToString(negateFraction(a.constant))}`;
      }
    } else {
      result = fractionToString(a.constant);
    }
  }
  
  return result;
}

export function toLatex(a: BigMNumber): string {
  const hasMPart = !isZeroFraction(a.mCoefficient);
  const hasConstantPart = !isZeroFraction(a.constant);
  
  if (!hasMPart && !hasConstantPart) {
    return '0';
  }
  
  let result = '';
  
  if (hasMPart) {
    const mCoeff = a.mCoefficient;
    if (equalsFraction(mCoeff, FRACTION_ONE)) {
      result = 'M';
    } else if (equalsFraction(mCoeff, createFraction(-1n))) {
      result = '-M';
    } else {
      const mStr = mCoeff.denominator === 1n 
        ? mCoeff.numerator.toString()
        : `\\frac{${mCoeff.numerator < 0n ? -mCoeff.numerator : mCoeff.numerator}}{${mCoeff.denominator}}`;
      if (mCoeff.numerator < 0n && mCoeff.denominator !== 1n) {
        result = `-${mStr}M`;
      } else {
        result = `${mStr}M`;
      }
    }
  }
  
  if (hasConstantPart) {
    if (hasMPart) {
      if (isPositiveFraction(a.constant)) {
        const constStr = a.constant.denominator === 1n
          ? a.constant.numerator.toString()
          : `\\frac{${a.constant.numerator}}{${a.constant.denominator}}`;
        result += ` + ${constStr}`;
      } else {
        const negConst = negateFraction(a.constant);
        const constStr = negConst.denominator === 1n
          ? negConst.numerator.toString()
          : `\\frac{${negConst.numerator}}{${negConst.denominator}}`;
        result += ` - ${constStr}`;
      }
    } else {
      result = a.constant.denominator === 1n
        ? a.constant.numerator.toString()
        : `\\frac{${a.constant.numerator}}{${a.constant.denominator}}`;
    }
  }
  
  return result;
}
