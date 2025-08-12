import { db } from './db'
import { users } from './db/schema'

async function createAdmin() {
  try {
    const result = await db.insert(users).values({
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date()
    })
    
    console.log('管理员账户创建成功！')
    console.log('用户名: admin')
    console.log('密码: admin123')
    console.log('用户ID:', result.lastInsertRowid)
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed')) {
      console.log('管理员账户已存在')
    } else {
      console.error('创建管理员账户失败:', error)
    }
  }
}

createAdmin()