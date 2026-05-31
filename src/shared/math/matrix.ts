import type { Fraction } from './fraction';
import { add as addFraction, subtract as subtractFraction, multiply as multiplyFraction } from './fraction';

export type Matrix<T> = T[][];

export function createMatrix<T>(rows: number, cols: number, defaultValue: T): Matrix<T> {
  return Array.from({ length: rows }, () => Array(cols).fill(defaultValue));
}

export function fromArray<T>(array: T[][]): Matrix<T> {
  return array.map(row => [...row]);
}

export function rows<T>(matrix: Matrix<T>): number {
  return matrix.length;
}

export function cols<T>(matrix: Matrix<T>): number {
  return matrix[0]?.length ?? 0;
}

export function getRow<T>(matrix: Matrix<T>, rowIndex: number): T[] {
  return [...matrix[rowIndex]];
}

export function setRow<T>(matrix: Matrix<T>, rowIndex: number, row: T[]): Matrix<T> {
  const result = matrix.map(r => [...r]);
  result[rowIndex] = [...row];
  return result;
}

export function getColumn<T>(matrix: Matrix<T>, colIndex: number): T[] {
  return matrix.map(row => row[colIndex]);
}

export function multiplyRowByScalar(row: Fraction[], scalar: Fraction): Fraction[] {
  return row.map(cell => multiplyFraction(cell, scalar));
}

export function addRows(row1: Fraction[], row2: Fraction[]): Fraction[] {
  return row1.map((cell, i) => addFraction(cell, row2[i]));
}

export function subtractRows(row1: Fraction[], row2: Fraction[]): Fraction[] {
  return row1.map((cell, i) => subtractFraction(cell, row2[i]));
}

export function multiplyRowAndAdd(target: Fraction[], source: Fraction[], scalar: Fraction): Fraction[] {
  return target.map((cell, i) => addFraction(cell, multiplyFraction(source[i], scalar)));
}

export function subtractScaledRow(target: Fraction[], source: Fraction[], scalar: Fraction): Fraction[] {
  return target.map((cell, i) => subtractFraction(cell, multiplyFraction(source[i], scalar)));
}

export function identityMatrix(size: number): Matrix<Fraction> {
  return Array.from({ length: size }, (_, i) => 
    Array.from({ length: size }, (_, j) => 
      i === j ? { numerator: 1n, denominator: 1n } : { numerator: 0n, denominator: 1n }
    )
  );
}

export function determinant2x2(matrix: Matrix<Fraction>): Fraction {
  if (matrix.length !== 2 || matrix[0].length !== 2) {
    throw new Error('Determinant requires a 2x2 matrix');
  }
  return subtractFraction(
    multiplyFraction(matrix[0][0], matrix[1][1]),
    multiplyFraction(matrix[0][1], matrix[1][0])
  );
}
