import React, { Component } from 'react'
import { Redirect } from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = { email: '', password: '', error: '' }

  onSubmitSuccess = (jwtToken) => {
    localStorage.setItem('token', jwtToken)  // store token
    const { history } = this.props
    history.replace('/events')
  }

  onChangeEmail = (event) => this.setState({ email: event.target.value })
  onChangePassword = (event) => this.setState({ password: event.target.value })

  onSubmitForm = async (event) => {
    event.preventDefault()
    const { email, password } = this.state
    const userDetails = { email, password }

    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userDetails),
      })

      const data = await response.json()

      if (response.ok) {
        this.onSubmitSuccess(data.jwt_token)
      } else {
        this.setState({ error: data.error_msg }) // show error
      }
    } catch (err) {
      this.setState({ error: 'Something went wrong. Please try again.' })
    }
  }

  render() {
    const { email, password, error } = this.state
    const token = localStorage.getItem('token')  // use localStorage

    if (token) {
      return <Redirect to="/events" />
    }

    return (
      <div className="login-form-container">
        <form onSubmit={this.onSubmitForm} className="form-container">
          <h2>Login</h2>
          <input type="email" placeholder="Email" value={email} onChange={this.onChangeEmail} required />
          <input type="password" placeholder="Password" value={password} onChange={this.onChangePassword} required />
          <button type="submit">Login</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    )
  }
}

export default Login
