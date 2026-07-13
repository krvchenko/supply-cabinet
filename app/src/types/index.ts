export interface RequestRow {
  id: number
  n: string
  st: string
  bill: string
  paid: string
  pct: number
  upd: string
  mgr: string
  kp: string
  valid: string
  delivery: string
  item: string
  qty: number
  sum: string
  acc: string
}

export interface COItem {
  id: number
  requestId?: number
  request: string
  offerNo: string
  item: string
  brand: string
  qty: number
  sum: string
  delivery: string
  status: string
  unread: boolean
  requestDate: string
  offerDate: string
  pdf?: boolean
  expand?: COExpand
  card?: boolean
}

export interface COExpand {
  totalCount: number
  total: string
  rub: string
  srok: string
  items: COExpandItem[]
}

export interface COExpandItem {
  t: string
  b: string
  art: string
  qty: number
  price: string
  sum: string
}

export interface Order {
  id: number
  request: string
  inv: string
  invDate: string
  item: string
  brand: string
  qty: number
  sum: string
  delivery: string
  status: string
  dateOrder: string
  plan: string
  remain: string
  overdue: boolean
  upd: boolean
  expand?: OrderExpand
}

export interface OrderExpand {
  items: OrderExpandItem[]
  total: string
}

export interface OrderExpandItem {
  name: string
  brand: string
  qty: number
  price: string
  sum?: string
}

export interface Doc {
  id: number
  name: string
  type: string
  typeLabel: string
  cls: string
  date: string
  request: string
  item: string
  brand: string
  qty: number
  sum: string
}

export interface Chat {
  id: number | string
  name: string
  info: string
  unread: number
}

export interface Message {
  type: 'out' | 'in' | 'sep'
  text?: string
  time?: string
  sep?: string
}