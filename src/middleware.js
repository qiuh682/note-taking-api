const { ApiError } = require('./errors')

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const message = result.error.issues.map(e => e.message).join('; ')
      return res.status(400).json({ success: false, error: message })
    }
    req.validated = result.data
    next()
  }
}

function parseId(req, res, next) {
  const { idParamSchema } = require('./validators')
  const result = idParamSchema.safeParse(req.params.id)
  if (!result.success) {
    return res.status(400).json({ success: false, error: 'ID must be a positive integer' })
  }
  req.resourceId = result.data
  next()
}

function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ success: false, error: err.message })
  }
  return res.status(500).json({ success: false, error: 'Internal server error' })
}

module.exports = { validate, parseId, errorHandler }
