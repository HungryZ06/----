import express from 'express'
import * as db from '../db.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const categories = await db.getAllCategories()
    res.json(categories)
  } catch (err) {
    res.status(500).json({ message: '获取分类失败' })
  }
})

export default router