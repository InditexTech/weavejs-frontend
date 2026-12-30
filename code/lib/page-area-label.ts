// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const greatestDivisor = (a: number, b: number): number =>
  b === 0 ? a : greatestDivisor(b, a % b);

/** The size of the page and, when it is a familiar one, its ratio. */
export function getPageSizeLabel({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  const size = `${width} × ${height}`;
  const divisor = greatestDivisor(width, height);
  const ratio = [width / divisor, height / divisor];

  // a ratio such as 620:877 says nothing
  return ratio.every((side) => side <= 32)
    ? `${size} · ${ratio.join(":")}`
    : size;
}
