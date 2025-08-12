import { Hono } from 'hono'
import { db } from '../db'
import { users } from '../db/schema'
import { eq } from 'drizzle-orm'

const auth = new Hono()

auth.post('/register', async (c) => {
  try {
    const { username, password } = await c.req.json()
    
    if (!username || !password) {
      return c.json({ error: 'Username and password are required' }, 400)
    }

    const existingUser = await db.select().from(users)
      .where(eq(users.username, username))
      .limit(1)

    if (existingUser.length > 0) {
      return c.json({ error: 'Username already exists' }, 400)
    }

    const result = await db.insert(users).values({
      username,
      password,
      role: 'admin',
      createdAt: new Date()
    })

    return c.json({ message: 'User registered successfully', userId: result.lastInsertRowid })
  } catch (error) {
    console.error('Registration error:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

auth.post('/login', async (c) => {
  try {
    const { username, password } = await c.req.json()
    
    if (!username || !password) {
      return c.json({ error: 'Username and password are required' }, 400)
    }

    const user = await db.select().from(users)
      .where(eq(users.username, username))
      .limit(1)

    if (user.length === 0 || user[0].password !== password) {
      return c.json({ error: 'Invalid credentials' }, 401)
    }

    return c.json({ 
      message: 'Login successful',
      user: {
        id: user[0].id,
        username: user[0].username,
        role: user[0].role
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export default auth