import jsonServer from 'json-server'
import path from 'path'
import { fileURLToPath } from 'url'

function parseMoney(amount) {
  const cleaned = amount.replace(/[^\d.,]/g, '').replace(/\s/g, '').replace(',', '.')
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const middlewares = jsonServer.defaults()

server.use(middlewares)
server.use((req, res, next) => {
  setTimeout(next, 500)
})

server.get('/coItems/_totals', (req, res) => {
  const items = router.db.get('coItems').value()
  const total = items.reduce((s, i) => s + parseMoney(i.sum), 0)
  const statusCounts = {}
  const unreadCounts = {}
  for (const item of items) {
    const st = item.status || 'unknown'
    statusCounts[st] = (statusCounts[st] || 0) + 1
    if (item.unread) {
      unreadCounts[st] = (unreadCounts[st] || 0) + 1
    }
  }
  res.json({ count: items.length, sum: total, statusCounts, unreadCounts })
})

server.get('/orders/_totals', (req, res) => {
  const items = router.db.get('orders').value()
  const total = items.reduce((s, i) => s + parseMoney(i.sum), 0)
  const statusCounts = {}
  for (const item of items) {
    const st = item.status || 'unknown'
    statusCounts[st] = (statusCounts[st] || 0) + 1
  }
  res.json({ count: items.length, sum: total, statusCounts })
})

server.get('/docs/_totals', (req, res) => {
  const items = router.db.get('docs').value()
  const total = items.reduce((s, i) => s + parseMoney(i.sum), 0)
  const typeCounts = {}
  for (const item of items) {
    const type = item.type || 'unknown'
    typeCounts[type] = (typeCounts[type] || 0) + 1
  }
  res.json({ count: items.length, sum: total, typeCounts })
})

server.use(router)

server.listen(3001, () => {
  console.log('JSON Server is running on port 3001')
})