import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import recordsRouter from './routes/records.js'
import categoriesRouter from './routes/categories.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.use('/api/records', recordsRouter)
app.use('/api/categories', categoriesRouter)

app.use(express.static(path.resolve(__dirname, '../dist')))

app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, '../dist/index.html'))
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})