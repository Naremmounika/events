import React from 'react'
import { BrowserRouter as Router, Switch, Route, Redirect } from 'react-router-dom'
import Login from './components/Login'
import Events from './components/Events'
import Dashboard from './components/Dashboard'

function App() {
  const isLoggedIn = localStorage.getItem('token') // JWT token

  return (
    <Router>
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/events" render={() => (isLoggedIn ? <Events /> : <Redirect to="/login" />)} />
        <Route path="/dashboard" render={() => (isLoggedIn ? <Dashboard /> : <Redirect to="/login" />)} />
        <Route exact path="/" render={() => <Redirect to="/events" />} />
      </Switch>
    </Router>
  )
}

export default App
