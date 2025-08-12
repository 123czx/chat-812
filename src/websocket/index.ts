import { WebSocket } from 'ws'
import { v4 as uuidv4 } from 'uuid'
import { db } from '../db'
import { sessions, messages } from '../db/schema'
import { eq, desc } from 'drizzle-orm'

interface Client {
  id: string
  ws: WebSocket
  type: 'guest' | 'admin'
  sessionId?: string
}

export class WebSocketManager {
  private clients = new Map<string, Client>()

  handleConnection(ws: WebSocket, type: 'guest' | 'admin') {
    const clientId = uuidv4()
    const client: Client = { id: clientId, ws, type }
    
    this.clients.set(clientId, client)

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString())
        await this.handleMessage(client, message)
      } catch (error) {
        console.error('Error handling message:', error)
      }
    })

    ws.on('close', () => {
      this.clients.delete(clientId)
    })

    if (type === 'guest') {
      this.initGuestSession(client)
    } else {
      this.sendSessionList(client)
    }
  }

  private async initGuestSession(client: Client) {
    const sessionId = uuidv4()
    
    await db.insert(sessions).values({
      id: sessionId,
      guestId: client.id,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    })

    client.sessionId = sessionId
    
    client.ws.send(JSON.stringify({
      type: 'session_created',
      sessionId
    }))

    this.notifyAdmins()
  }

  private async handleMessage(client: Client, message: any) {
    switch (message.type) {
      case 'guest_message':
        if (client.type === 'guest' && client.sessionId) {
          await this.handleGuestMessage(client, message)
        }
        break
      case 'admin_message':
        if (client.type === 'admin') {
          await this.handleAdminMessage(client, message)
        }
        break
      case 'join_session':
        if (client.type === 'admin') {
          client.sessionId = message.sessionId
          await this.sendMessageHistory(client, message.sessionId)
        }
        break
      case 'get_sessions':
        if (client.type === 'admin') {
          await this.sendSessionList(client)
        }
        break
    }
  }

  private async handleGuestMessage(client: Client, message: any) {
    const sessionId = client.sessionId!
    
    await db.insert(messages).values({
      sessionId,
      content: message.content,
      sender: client.id,
      senderType: 'guest',
      createdAt: new Date()
    })

    // 更新会话的 updatedAt 时间
    await db.update(sessions)
      .set({ updatedAt: new Date() })
      .where(eq(sessions.id, sessionId))

    const messageData = {
      type: 'message',
      content: message.content,
      sender: 'guest',
      timestamp: new Date().toISOString(),
      sessionId
    }

    client.ws.send(JSON.stringify(messageData))

    this.broadcastToAdmins(messageData, sessionId)
    
    // 通知所有管理员更新会话列表（重新排序）
    this.notifyAdmins()
  }

  private async handleAdminMessage(client: Client, message: any) {
    const sessionId = message.sessionId
    
    await db.insert(messages).values({
      sessionId,
      content: message.content,
      sender: 'admin',
      senderType: 'admin',
      createdAt: new Date()
    })

    // 更新会话的 updatedAt 时间
    await db.update(sessions)
      .set({ updatedAt: new Date() })
      .where(eq(sessions.id, sessionId))

    const messageData = {
      type: 'message',
      content: message.content,
      sender: 'admin',
      timestamp: new Date().toISOString(),
      sessionId
    }

    client.ws.send(JSON.stringify(messageData))

    this.broadcastToGuest(messageData, sessionId)
  }

  private async sendMessageHistory(client: Client, sessionId: string) {
    const messageHistory = await db.select().from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt)

    client.ws.send(JSON.stringify({
      type: 'message_history',
      messages: messageHistory.map(msg => ({
        content: msg.content,
        sender: msg.senderType,
        timestamp: msg.createdAt.toISOString()
      }))
    }))
  }

  private async sendSessionList(client: Client) {
    const sessionList = await db.select().from(sessions)
      .where(eq(sessions.status, 'active'))
      .orderBy(desc(sessions.updatedAt))

    client.ws.send(JSON.stringify({
      type: 'sessions',
      sessions: sessionList.map(session => ({
        id: session.id,
        guestId: session.guestId,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString()
      }))
    }))
  }

  private broadcastToAdmins(messageData: any, sessionId: string) {
    this.clients.forEach(client => {
      if (client.type === 'admin' && client.sessionId === sessionId) {
        client.ws.send(JSON.stringify(messageData))
      }
    })
  }

  private broadcastToGuest(messageData: any, sessionId: string) {
    this.clients.forEach(client => {
      if (client.type === 'guest' && client.sessionId === sessionId) {
        client.ws.send(JSON.stringify(messageData))
      }
    })
  }

  private notifyAdmins() {
    this.clients.forEach(client => {
      if (client.type === 'admin') {
        this.sendSessionList(client)
      }
    })
  }
}