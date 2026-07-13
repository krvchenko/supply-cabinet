
export function parseMoney(amount: string): number {
  const cleaned = amount.replace(/[^\d.,]/g, '').replace(/\s/g, '').replace(',', '.')
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}


export function formatMoney(value: number): string {
  return value.toLocaleString('ru-RU') + ' ₽'
}