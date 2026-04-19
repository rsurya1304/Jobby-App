import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'

import {BsStarFill} from 'react-icons/bs'
import {MdLocationOn, MdWork} from 'react-icons/md'
import {FiExternalLink} from 'react-icons/fi'

import Header from '../Header'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    skills: [],
    lifeAtCompany: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {id} = match.params

    const apiUrl = `https://apis.ccbp.in/jobs/${id}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(apiUrl, options)

    if (response.ok) {
      const data = await response.json()
      const job = data.job_details

      const updatedJobDetails = {
        companyLogoUrl: job.company_logo_url,
        companyWebsiteUrl: job.company_website_url,
        employmentType: job.employment_type,
        id: job.id,
        jobDescription: job.job_description,
        location: job.location,
        packagePerAnnum: job.package_per_annum,
        rating: job.rating,
        title: job.title,
      }

      this.setState({
        jobDetails: updatedJobDetails,
        skills: job.skills,
        lifeAtCompany: job.life_at_company,
        similarJobs: data.similar_jobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderFailureView = () => (
    <div className="failure-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button
        type="button"
        className="retry-button"
        onClick={this.getJobDetails}
      >
        Retry
      </button>
    </div>
  )

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderSimilarJobs = () => {
    const {similarJobs} = this.state

    return (
      <>
        <h1 className="similar-title">Similar Jobs</h1>

        <ul className="similar-jobs">
          {similarJobs.map(job => (
            <li key={job.id} className="similar-card">
              <div className="job-header">
                <img
                  src={job.company_logo_url}
                  alt="similar job company logo"
                  className="company-logo"
                />

                <div className="title-rating-container">
                  <h1 className="job-title">{job.title}</h1>

                  <div className="rating-container">
                    <BsStarFill className="star-icon" />
                    <p className="rating">{job.rating}</p>
                  </div>
                </div>
              </div>

              <h1 className="job-title">Description</h1>
              <p>{job.job_description}</p>

              <div className="location-type">
                <div className="icon-text">
                  <MdLocationOn className="icon" />
                  <p>{job.location}</p>
                </div>

                <div className="icon-text">
                  <MdWork className="icon" />
                  <p>{job.employment_type}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </>
    )
  }

  renderJobDetails = () => {
    const {jobDetails, skills, lifeAtCompany} = this.state

    const {
      companyLogoUrl,
      title,
      rating,
      location,
      employmentType,
      packagePerAnnum,
      jobDescription,
      companyWebsiteUrl,
    } = jobDetails

    return (
      <>
        <div className="job-details-card">
          <div className="job-header">
            <img
              src={companyLogoUrl}
              alt="job details company logo"
              className="company-logo"
            />

            <div>
              <h1 className="job-title">{title}</h1>

              <div className="rating-container">
                <BsStarFill className="star-icon" />
                <p>{rating}</p>
              </div>
            </div>
          </div>

          <div className="job-meta">
            <div className="meta-left">
              <div className="icon-text">
                <MdLocationOn />
                <p>{location}</p>
              </div>

              <div className="icon-text">
                <MdWork />
                <p>{employmentType}</p>
              </div>
            </div>

            <p className="package">{packagePerAnnum}</p>
          </div>

          <hr />

          <div className="description-header">
            <h1>Description</h1>

            <a
              href={companyWebsiteUrl}
              target="_blank"
              rel="noreferrer"
              className="visit-link"
            >
              Visit <FiExternalLink />
            </a>
          </div>

          <p className="description">{jobDescription}</p>

          <h1 className="section-title">Skills</h1>

          <ul className="skills-list">
            {skills.map(skill => (
              <li key={skill.name} className="skill-item">
                <img
                  src={skill.image_url}
                  alt={skill.name}
                  className="skill-icon"
                />
                <p>{skill.name}</p>
              </li>
            ))}
          </ul>

          <h1 className="section-title">Life at Company</h1>

          <div className="life-container">
            <p>{lifeAtCompany.description}</p>

            <img
              src={lifeAtCompany.image_url}
              alt="life at company"
              className="life-image"
            />
          </div>
        </div>

        {this.renderSimilarJobs()}
      </>
    )
  }

  render() {
    const {apiStatus} = this.state

    let content

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        content = this.renderLoader()
        break
      case apiStatusConstants.success:
        content = this.renderJobDetails()
        break
      case apiStatusConstants.failure:
        content = this.renderFailureView()
        break
      default:
        content = null
    }

    return (
      <>
        <Header />

        <div className="job-details-container">{content}</div>
      </>
    )
  }
}

export default JobItemDetails
