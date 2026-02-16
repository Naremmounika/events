import React, { Component } from 'react'
import './index.css'

class Dashboard extends Component {
  state = { registrations: [] }

  componentDidMount() {
    this.fetchRegistrations()
  }

  fetchRegistrations = async () => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await fetch('http://localhost:3000/api/my-registrations', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        this.setState({ registrations: data })
      }
    } catch (err) {
      alert('Failed to fetch registrations.')
    }
  }

  handleCancel = async (id) => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      await fetch(`http://localhost:3000/api/cancel-registration/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      this.fetchRegistrations()
    } catch (err) {
      alert('Cancel failed.')
    }
  }

  render() {
    const { registrations } = this.state
    return (
      <div className="dashboard-container">
        <h2>My Registrations</h2>
        <ul>
          {registrations.map((event) => (
            <li key={event.id}>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <p>Date: {event.date}</p>
              <button onClick={() => this.handleCancel(event.id)}>Cancel</button>
            </li>
          ))}
        </ul>
      </div>
    )
  }
}

export default Dashboard
