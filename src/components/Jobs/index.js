import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'

import Header from '../Header'
import JobItem from '../JobItem'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  failure: 'FAILURE',
  success: 'SUCCESS',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    profileDetails: {},
    jobsList: [],
    profileApiStatus: apiStatusConstants.initial,
    jobsApiStatus: apiStatusConstants.initial,
    searchInput: '',
    employmentType: [],
    minimumPackage: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch('https://apis.ccbp.in/profile', options)

    if (response.ok) {
      const data = await response.json()

      const updatedProfile = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }

      this.setState({
        profileDetails: updatedProfile,
        profileApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({profileApiStatus: apiStatusConstants.failure})
    }
  }

  getJobs = async () => {
    this.setState({jobsApiStatus: apiStatusConstants.inProgress})

    const {employmentType, minimumPackage, searchInput} = this.state

    const jwtToken = Cookies.get('jwt_token')
    const employmentTypeValue = employmentType.join(',')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypeValue}&minimum_package=${minimumPackage}&search=${searchInput}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(apiUrl, options)

    if (response.ok) {
      const data = await response.json()

      const updatedJobsList = data.jobs.map(each => ({
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        id: each.id,
        jobDescription: each.job_description,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
        rating: each.rating,
        title: each.title,
      }))

      this.setState({
        jobsApiStatus: apiStatusConstants.success,
        jobsList: updatedJobsList,
      })
    } else {
      this.setState({jobsApiStatus: apiStatusConstants.failure})
    }
  }

  renderProfileSuccessView = () => {
    const {profileDetails} = this.state
    const {name, profileImageUrl, shortBio} = profileDetails

    return (
      <div className="profile-container">
        <img src={profileImageUrl} className="profile-image" alt="profile" />
        <h1 className="profile-name">{name}</h1>
        <p className="bio">{shortBio}</p>
      </div>
    )
  }

  onChangeSalary = event => {
    this.setState({minimumPackage: event.target.value}, this.getJobs)
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onChangeEmploymentType = event => {
    const {employmentType} = this.state
    const {value, checked} = event.target

    if (checked) {
      this.setState({employmentType: [...employmentType, value]}, this.getJobs)
    } else {
      this.setState(
        {
          employmentType: employmentType.filter(each => each !== value),
        },
        this.getJobs,
      )
    }
  }

  renderSideBar = () => (
    <div className="side-bar">
      {this.renderProfileViews()}
      <hr />

      <h1 className="side-heading">Type of Employment</h1>

      <ul className="employment-list">
        <li className="options-container">
          <input
            type="checkbox"
            id="fullTime"
            value="FULLTIME"
            onChange={this.onChangeEmploymentType}
          />
          <label htmlFor="fullTime">Full Time</label>
        </li>

        <li className="options-container">
          <input
            type="checkbox"
            id="parttime"
            value="PARTTIME"
            onChange={this.onChangeEmploymentType}
          />
          <label htmlFor="parttime">Part Time</label>
        </li>

        <li className="options-container">
          <input
            type="checkbox"
            id="freelance"
            value="FREELANCE"
            onChange={this.onChangeEmploymentType}
          />
          <label htmlFor="freelance">Freelance</label>
        </li>

        <li className="options-container">
          <input
            type="checkbox"
            id="internship"
            value="INTERNSHIP"
            onChange={this.onChangeEmploymentType}
          />
          <label htmlFor="internship">Internship</label>
        </li>
      </ul>

      <h1 className="side-heading">Salary Range</h1>
      <hr />

      <ul className="salary-list">
        <li className="options-container">
          <input
            id="10"
            type="radio"
            name="salary"
            value="1000000"
            onChange={this.onChangeSalary}
          />
          <label htmlFor="10">10 LPA and above</label>
        </li>

        <li className="options-container">
          <input
            id="20"
            type="radio"
            name="salary"
            value="2000000"
            onChange={this.onChangeSalary}
          />
          <label htmlFor="20">20 LPA and above</label>
        </li>

        <li className="options-container">
          <input
            id="30"
            type="radio"
            name="salary"
            value="3000000"
            onChange={this.onChangeSalary}
          />
          <label htmlFor="30">30 LPA and above</label>
        </li>

        <li className="options-container">
          <input
            id="40"
            type="radio"
            name="salary"
            value="4000000"
            onChange={this.onChangeSalary}
          />
          <label htmlFor="40">40 LPA and above</label>
        </li>
      </ul>
    </div>
  )

  renderProfileViews = () => {
    const {profileApiStatus} = this.state

    switch (profileApiStatus) {
      case apiStatusConstants.success:
        return this.renderProfileSuccessView()
      case apiStatusConstants.inProgress:
        return this.renderLoaderView()
      case apiStatusConstants.failure:
        return (
          <div className="side-bar">
            <button type="button" onClick={this.getProfile}>
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  renderSearchContainer = () => {
    const {searchInput} = this.state

    return (
      <div className="search-container">
        <input
          type="search"
          className="search-input"
          placeholder="Search"
          value={searchInput}
          onChange={this.onChangeSearchInput}
        />
        <button type="button" className="search-button" onClick={this.getJobs}>
          <BsSearch className="search-icon" />
        </button>
      </div>
    )
  }

  renderLoaderView = () => (
    <Loader type="ThreeDots" color="#ffffff" height={50} width={50} />
  )

  renderJobsList = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return <p>No Jobs Found</p>
    }

    return (
      <ul>
        {jobsList.map(job => (
          <JobItem key={job.id} jobDetails={job} />
        ))}
      </ul>
    )
  }

  renderJobsSection = () => {
    const {jobsApiStatus} = this.state

    switch (jobsApiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoaderView()
      case apiStatusConstants.success:
        return this.renderJobsList()
      case apiStatusConstants.failure:
        return (
          <button onClick={this.getJobs} type="button">
            Retry
          </button>
        )
      default:
        return null
    }
  }

  render() {
    return (
      <>
        <Header />
        <div className="jobs-container">
          {this.renderSideBar()}
          <div className="jobs-section">
            {this.renderSearchContainer()}
            {this.renderJobsSection()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
