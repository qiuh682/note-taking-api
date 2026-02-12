class ApiError extends Error {
  constructor(statusCode, message) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
  }
}

class NotFoundError extends ApiError {
  constructor(resource = 'Resource') {
    super(404, `${resource} not found`)
  }
}

class ValidationError extends ApiError {
  constructor(message) {
    super(400, message)
  }
}

module.exports = { ApiError, NotFoundError, ValidationError }
