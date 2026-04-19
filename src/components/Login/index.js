import Cookies from 'js-cookie'
import {Component} from 'react'
import {Redirect} from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    showSubmitError: false,
    errorMsg: '',
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onSubmitSuccess = jwtToken => {
    const {history} = this.props
    Cookies.set('jwt_token', jwtToken, {expires: 30})
    history.replace('/')
  }

  onSubmitFailure = errorMsg => {
    this.setState({showSubmitError: true, errorMsg})
  }

  onSubmitForm = async event => {
    event.preventDefault()
    const {username, password} = this.state
    const userDetails = {username, password}
    const url = 'https://apis.ccbp.in/login'
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }
    const response = await fetch(url, options)
    const data = await response.json()
    if (response.ok) {
      this.onSubmitSuccess(data.jwt_token)
    } else {
      this.onSubmitFailure(data.error_msg)
    }
  }

  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    const {username, password, showSubmitError, errorMsg} = this.state
    return (
      <div className="login-container">
        <form className="form" onSubmit={this.onSubmitForm}>
          <div className="logo-container">
            <img
              src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
              className="login-logo"
              alt="website logo"
            />
          </div>
          <div className="input-container">
            <label className="label" htmlFor="username">
              USERNAME
            </label>
            <input
              id="username"
              type="text"
              placeholder="Username"
              className="input"
              onChange={this.onChangeUsername}
              value={username}
            />
          </div>

          <div className="input-container">
            <label className="label" htmlFor="password">
              PASSWORD
            </label>
            <input
              id="password"
              type="password"
              placeholder="Password"
              className="input"
              onChange={this.onChangePassword}
              value={password}
            />
          </div>
          <button className="login-button" type="submit">
            Login
          </button>
          {showSubmitError && <p className="error">*{errorMsg}</p>}
        </form>
      </div>
    )
  }
}

export default Login
