const subscriptMap: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
};

const superscriptMap: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};

export function toSubscript(n: number | string): string {
  return n.toString().split('').map(d => subscriptMap[d] || d).join('');
}

export function toSuperscript(n: number | string): string {
  return n.toString().split('').map(d => superscriptMap[d] || d).join('');
}

export function formatVariableName(name: string): string {
  const match = name.match(/^(x)(\d+)$/);
  if (match) {
    return `${match[1]}${toSubscript(parseInt(match[2], 10))}`;
  }
  return name;
}

export function formatVariableWithIndex(index: number): string {
  return `x${toSubscript(index + 1)}`;
}

export function formatConstraintSide(coefficients: { value: string; varIndex: number }[]): string {
  if (coefficients.length === 0) return '0';
  
  let result = '';
  coefficients.forEach((coeff, i) => {
    if (i > 0 && coeff.value.startsWith('-')) {
      result += ` - ${coeff.value.slice(1)}${formatVariableWithIndex(coeff.varIndex)}`;
    } else if (i > 0) {
      result += ` + ${coeff.value}${formatVariableWithIndex(coeff.varIndex)}`;
    } else {
      result = `${coeff.value}${formatVariableWithIndex(coeff.varIndex)}`;
    }
  });
  
  return result;
}

