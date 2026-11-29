/** Client-safe currency formatting (no db imports). */
export function money(cents: number, symbol = "$") {
  const value = (Number(cents) || 0) / 100;
  return `${symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function plainPrice(cents: number) {
  return (Number(cents) || 0) / 100;
}
