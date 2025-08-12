import { Database } from 'bun:sqlite'

async function migrate() {
  console.log('Creating tables...')
  
  const sqlite = new Database('chat.db')
  
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at INTEGER NOT NULL
    )
  `)

  sqlite.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      guest_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `)

  sqlite.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id),
      content TEXT NOT NULL,
      sender TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `)

  sqlite.close()
  console.log('Tables created successfully!')
}

migrate().catch(console.error)