import sqlite3 from 'sqlite3'

const db = new sqlite3.Database('./data.db')

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      type TEXT NOT NULL
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS records (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      createdAt TEXT NOT NULL
    )
  `)

  const defaultCategories = [
    { id: 'food', name: '餐饮', icon: 'Food', type: 'expense' },
    { id: 'transport', name: '交通', icon: 'Van', type: 'expense' },
    { id: 'shopping', name: '购物', icon: 'ShoppingBag', type: 'expense' },
    { id: 'entertainment', name: '娱乐', icon: 'Film', type: 'expense' },
    { id: 'housing', name: '居住', icon: 'House', type: 'expense' },
    { id: 'medical', name: '医疗', icon: 'FirstAidKit', type: 'expense' },
    { id: 'education', name: '教育', icon: 'Reading', type: 'expense' },
    { id: 'other-expense', name: '其他支出', icon: 'More', type: 'expense' },
    { id: 'salary', name: '工资', icon: 'Money', type: 'income' },
    { id: 'bonus', name: '奖金', icon: 'Present', type: 'income' },
    { id: 'investment', name: '投资', icon: 'TrendCharts', type: 'income' },
    { id: 'other-income', name: '其他收入', icon: 'MoreFilled', type: 'income' },
  ]

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO categories (id, name, icon, type)
    VALUES (?, ?, ?, ?)
  `)

  defaultCategories.forEach(cat => {
    stmt.run(cat.id, cat.name, cat.icon, cat.type)
  })

  stmt.finalize()
})

export function getAllRecords() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM records ORDER BY date DESC', (err, rows) => {
      if (err) reject(err)
      else resolve(rows || [])
    })
  })
}

export function getRecordById(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM records WHERE id = ?', [id], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

export function createRecord(record) {
  return new Promise((resolve, reject) => {
    const id = Date.now().toString()
    const createdAt = new Date().toISOString()
    db.run(
      'INSERT INTO records (id, type, amount, category, date, note, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, record.type, record.amount, record.category, record.date, record.note || '', createdAt],
      (err) => {
        if (err) reject(err)
        else resolve({ id, ...record, createdAt })
      }
    )
  })
}

export function updateRecord(id, updates) {
  return new Promise((resolve, reject) => {
    const fields = []
    const values = []
    Object.keys(updates).forEach(key => {
      fields.push(`${key} = ?`)
      values.push(updates[key])
    })
    values.push(id)

    db.run(
      `UPDATE records SET ${fields.join(', ')} WHERE id = ?`,
      values,
      (err) => {
        if (err) reject(err)
        else resolve({ id, ...updates })
      }
    )
  })
}

export function deleteRecord(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM records WHERE id = ?', [id], (err) => {
      if (err) reject(err)
      else resolve({ success: true })
    })
  })
}

export function getAllCategories() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM categories', (err, rows) => {
      if (err) reject(err)
      else resolve(rows || [])
    })
  })
}

export function getCategoryById(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM categories WHERE id = ?', [id], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}