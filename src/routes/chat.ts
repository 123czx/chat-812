import { Hono } from 'hono'
import { db } from '../db'
import { sessions, messages } from '../db/schema'
import { eq, desc } from 'drizzle-orm'

const chat = new Hono()

chat.get('/sessions', async (c) => {
  try {
    const sessionList = await db.select().from(sessions)
      .where(eq(sessions.status, 'active'))
      .orderBy(desc(sessions.updatedAt))

    return c.json({ sessions: sessionList })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

chat.get('/sessions/:sessionId/messages', async (c) => {
  try {
    const sessionId = c.req.param('sessionId')
    
    const messageHistory = await db.select().from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt)

    return c.json({ messages: messageHistory })
  } catch (error) {
    console.error('Error fetching messages:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export default chat