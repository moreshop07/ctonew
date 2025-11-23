import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { optionsRouter } from './routes/options.js'
import { sceneCombosRouter } from './routes/sceneCombos.js'
import { generationsRouter } from './routes/generations.js'
import { getQueue } from './queue/inProcessQueue.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Initialize queue
const queue = getQueue()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/options', optionsRouter)
app.use('/api/scene-combos', sceneCombosRouter)
app.use('/api/generations', generationsRouter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong!' })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📚 API documentation: http://localhost:${PORT}/health`)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...')
  server.close(() => {
    console.log('Server closed')
  })
  await queue.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...')
  server.close(() => {
    console.log('Server closed')
  })
  await queue.close()
  process.exit(0)
})