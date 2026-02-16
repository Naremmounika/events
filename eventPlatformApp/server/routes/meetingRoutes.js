const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const dbPromise = require('../db')

// Create meeting
router.post('/meetings', authMiddleware, async (req, res) => {
  const db = await dbPromise
  const { title, description, location, date, organizer, capacity } = req.body

  try {
    await db.run(
      `INSERT INTO meetings (title, description, location, date, organizer, capacity) VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, location, date, organizer, capacity]
    )
    res.json({ message: "Meeting created successfully" })
  } catch (e) {
    res.status(500).json({ error_msg: "Server error" })
  }
})

// Get all meetings
router.get('/meetings', authMiddleware, async (req, res) => {
  const db = await dbPromise
  const { search, location } = req.query

  try {
    let query = `SELECT * FROM meetings WHERE 1=1`
    const params = []

    if (search) {
      query += ` AND title LIKE ?`
      params.push(`%${search}%`)
    }
    if (location) {
      query += ` AND location = ?`
      params.push(location)
    }

    const meetings = await db.all(query, params)
    res.json(meetings)
  } catch (e) {
    res.status(500).json({ error_msg: "Server error" })
  }
})

// Register for a meeting
router.post('/register-event/:id', authMiddleware, async (req, res) => {
  const db = await dbPromise
  const meetingId = req.params.id
  const userId = req.user.id

  try {
    const meeting = await db.get(`SELECT * FROM meetings WHERE id = ?`, [meetingId])
    if (!meeting) return res.status(404).json({ error_msg: "Meeting not found" })

    const count = await db.get(
      `SELECT COUNT(*) as total FROM registrations WHERE meeting_id = ?`,
      [meetingId]
    )
    if (count.total >= meeting.capacity) return res.status(400).json({ error_msg: "Meeting full" })

    await db.run(
      `INSERT INTO registrations (user_id, meeting_id) VALUES (?, ?)`,
      [userId, meetingId]
    )

    res.json({ message: "Registered successfully" })
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      res.status(400).json({ error_msg: "Already registered" })
    } else {
      res.status(500).json({ error_msg: "Server error" })
    }
  }
})

// Get logged-in user registrations
router.get('/my-registrations', authMiddleware, async (req, res) => {
  const db = await dbPromise
  const userId = req.user.id

  try {
    const myMeetings = await db.all(
      `SELECT meetings.* FROM meetings
       JOIN registrations ON meetings.id = registrations.meeting_id
       WHERE registrations.user_id = ?`,
      [userId]
    )
    res.json(myMeetings)
  } catch (e) {
    res.status(500).json({ error_msg: "Server error" })
  }
})

// Cancel registration
router.delete('/cancel-registration/:id', authMiddleware, async (req, res) => {
  const db = await dbPromise
  const meetingId = req.params.id
  const userId = req.user.id

  try {
    await db.run(
      `DELETE FROM registrations WHERE user_id = ? AND meeting_id = ?`,
      [userId, meetingId]
    )
    res.json({ message: "Registration cancelled" })
  } catch (e) {
    res.status(500).json({ error_msg: "Server error" })
  }
})

module.exports = router
