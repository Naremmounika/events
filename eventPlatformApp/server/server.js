const express = require('express')
const bcrypt = require('bcryptjs')
const cors = require('cors')
require('dotenv').config()
const dbPromise = require('./db')
const meetingRoutes = require('./routes/meetingRoutes')
const jwt = require('jsonwebtoken')

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3000

// Initialize tables
const initializeDB = async () => {
  const db = await dbPromise

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT
    )
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      location TEXT,
      date TEXT,
      organizer TEXT,
      capacity INTEGER
    )
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      meeting_id INTEGER,
      UNIQUE(user_id, meeting_id)
    )
  `)
}

initializeDB()

// ✅ Login & Signup routes must be BEFORE /api
app.post('/signup', async (req, res) => {
  const db = await dbPromise
  const { name, email, password } = req.body

  if (!name || !email || !password) return res.status(400).json({ error_msg: "All fields required" })

  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    await db.run(`INSERT INTO users (name, email, password) VALUES (?, ?, ?)`, [name, email, hashedPassword])
    res.json({ message: "User created successfully" })
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      res.status(400).json({ error_msg: "User already exists" })
    } else {
      res.status(500).json({ error_msg: "Server error" })
    }
  }
})

app.post('/login', async (req, res) => {
  const db = await dbPromise
  const { email, password } = req.body

  if (!email || !password) return res.status(400).json({ error_msg: "Email and password required" })

  try {
    const user = await db.get(`SELECT * FROM users WHERE email = ?`, [email])
    if (!user) return res.status(400).json({ error_msg: "Invalid user" })

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) return res.status(400).json({ error_msg: "Invalid password" })

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" })
    res.json({ jwt_token: token })
  } catch (e) {
    res.status(500).json({ error_msg: "Server error" })
  }
})

// Now mount meeting routes
app.use('/api', meetingRoutes)

app.get('/', (req, res) => res.send('API running'))

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`))
