// importa el módulo logger
const logger = require('./logger')

// middleware que muestra en consola la información de cada request
const requestLogger = (req, res, next) => {
  logger.info('Method: ', req.method) // métodos HTTP (GET, POST, ETC)
  logger.info('Path: ', req.path) // la ruta solicitada
  logger.info('Body: ', req.body) // el cuerpo de la solicitud
  logger.info('---')
  next() // se libera el flujo de la petición
}


// Middleware para manejar rutas desconocidas
const unknowEndpoint = (req, res) => {
  // responde con código 404 con un json de error
  res.status(404).send({ error: 'unknow endpoint' })
}

// Middleware para manejo de errores
const errorHandler = (error, req, res, next) => {
  logger.error(error.message)
  // error de formato de ID
  if (error.name === 'CastError') {
    return res.status(400).send({ error: 'malformatted id' })
    // error en la validación de mongoose
  } else if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message })
    // error de índice único
  } else if (error.name === 'MongoServerError' && error.message.includes('E11000 duplicate key error')) {
    return res.status(400).json({ error: 'expected `username` to be unique' })
    // token inválido al verificar validación
  } else if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'token invalid' })
    // token jwt expirado
  } else if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'token expired'
    })
  }
  // pasa el error a express para que lo maneje por defecto
  next(error)
}

// exporta los middlewares
module.exports = {
  requestLogger,
  unknowEndpoint,
  errorHandler
}