import React, { Component } from 'react'
import './index.css'

class Events extends Component {
  state = { events: [], search: '' }

  componentDidMount() {
    this.fetchEvents()
  }

  fetchEvents = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('You are not logged in!')
      this.props.history.replace('/login')
      return
    }

    const { search } = this.state
    let url = 'http://localhost:3000/api/meetings'
    if (search) url += `?search=${search}`

    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        this.setState({ events: data })
      } else {
        const msg = await response.text()
        alert(`Error fetching events: ${msg}`)
      }
    } catch (err) {
      alert('Failed to fetch events. Try again.')
    }
  }

  handleSearchChange = (e) => this.setState({ search: e.target.value }, this.fetchEvents)

  handleRegister = async (id) => {
    const token = localStorage.getItem('token')
    try {
      const response = await fetch(`http://localhost:3000/api/register-event/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) alert('Registered successfully')
      else {
        const msg = await response.text()
        alert(msg)
      }
    } catch (err) {
      alert('Registration failed. Try again.')
    }
  }

  render() {
    const { events, search } = this.state
    return (
      <div className="events-container">
        <h2>Events</h2>
        <input type="text" placeholder="Search" value={search} onChange={this.handleSearchChange} />
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <p>Location: {event.location}</p>
              <p>Date: {event.date}</p>
              <button onClick={() => this.handleRegister(event.id)}>Register</button>
            </li>
          ))}
        </ul>
      </div>
    )
  }
}

export default Events
