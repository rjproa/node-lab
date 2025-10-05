// librería para generar y verificar tokens JWT (jsonwebtoken)
const jwt = require('jsonwebtoken')

// librería para comparar contraseñas encriptadas
const bcrypt = require('bcrypt')

// crea un router express
const loginRouter = require('express').Router()

// improta el modelo de usuario desde mongoose
const User = require('../models/user')



// Configuramos la ruta. Responderá a la solicitud POST en /api/login
loginRouter.post('/', async (req, res) => {

  // extrae el usuario y contraseña del cuerpo de la petición
  const { username, password } = req.body

  // busca algun usuario en MongoDB con el username recibido
  const user = await User.findOne({ username })

  const passwordCorrect = user === null ? false : await bcrypt.compare(password, user.passwordHash)

  // maneja login inválido
  if (!(user && passwordCorrect)) {
    return res.status(401).json({
      error: 'username o password invalido'
    })
  }

  // define que datos se guardarán en el JWT
  const userForToken = {
    username: user.username,
    id: user._id
  }

  // Se crea un token JWT
  const token = jwt.sign(
    userForToken,
    process.env.SECRET,
    // el token expira in 60*5 segundos, eso es, 5 minutos
    { expiresIn: 60 * 5 }
  )

  // responde con una okey y enviame el token, username y user
  res.status(200).send({ token, username: user.username, name: user.name })
})

// exporta el router
module.exports = loginRouter