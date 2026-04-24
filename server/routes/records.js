import express from 'express'
import * as db from '../db.js'

const router = express.Router()

function validateRecord(record) {
  const errors = []

  if (!record.type || (record.type !== 'income' && record.type !== 'expense')) {
    errors.push('type 必须是 income 或 expense')
  }

  if (!record.amount || typeof record.amount !== 'number' || record.amount <= 0) {
    errors.push('amount 必须为正数')
  }

  if (!record.category) {
    errors.push('category 必须存在')
  }

  if (!record.date || !Date.parse(record.date)) {
    errors.push('date 必须是可解析的日期')
  }

  return errors
}

router.get('/', async (req, res) => {
  try {
    const records = await db.getAllRecords()
    res.json(records)
  } catch (err) {
    res.status(500).json({ message: '获取记录失败' })
  }
})

router.post('/', async (req, res) => {
  const errors = validateRecord(req.body)
  if (errors.length > 0) {
    return res.status(400).json({ message: errors.join(', ') })
  }

  try {
    const category = await db.getCategoryById(req.body.category)
    if (!category) {
      return res.status(400).json({ message: '分类不存在' })
    }

    const record = await db.createRecord(req.body)
    res.json(record)
  } catch (err) {
    res.status(500).json({ message: '创建记录失败' })
  }
})

router.put('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const existing = await db.getRecordById(id)
    if (!existing) {
      return res.status(404).json({ message: '记录不存在' })
    }

    if (req.body.category) {
      const category = await db.getCategoryById(req.body.category)
      if (!category) {
        return res.status(400).json({ message: '分类不存在' })
      }
    }

    const record = await db.updateRecord(id, req.body)
    res.json(record)
  } catch (err) {
    res.status(500).json({ message: '更新记录失败' })
  }
})

router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const existing = await db.getRecordById(id)
    if (!existing) {
      return res.status(404).json({ message: '记录不存在' })
    }

    await db.deleteRecord(id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ message: '删除记录失败' })
  }
})

export default router