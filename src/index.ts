import { Hono } from 'hono'
import { serveStatic } from 'hono/bun'
import { WebSocketServer } from 'ws'
import auth from './routes/auth'
import chat from './routes/chat'
import { WebSocketManager } from './websocket'

const app = new Hono()
const wsManager = new WebSocketManager()

app.use('/public/*', serveStatic({ root: './' }))
app.route('/api/auth', auth)
app.route('/api/chat', chat)

app.get('/', (c) => {
  return c.redirect('/public/chat/')
})

const server = Bun.serve({
  port: 3000,
  fetch: app.fetch,
  websocket: {
    message(ws, message) {
      
    },
    open(ws) {
      
    },
    close(ws) {
      
    }
  }
})

const wss = new WebSocketServer({ port: 3001 })

wss.on('connection', (ws, req) => {
  const url = new URL(req.url!, `http://${req.headers.host}`)
  const type = url.searchParams.get('type') as 'guest' | 'admin' || 'guest'
  
  wsManager.handleConnection(ws, type)
})

console.log(`Server running on http://localhost:${server.port}`)
console.log(`WebSocket server running on ws://localhost:3001`)

export default app
