const sqlite3 = require('sqlite3')
const { open } = require('sqlite')
const path = require('path')
require('dotenv').config()

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database/events.db')

const dbPromise = open({
  filename: dbPath,
  driver: sqlite3.Database
})

module.exports = dbPromise
