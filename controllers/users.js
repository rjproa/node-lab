// importa libreria encriptar contraseñas y compararlas
const bcrypt = require('bcrypt')

// se crea un router express
const usersRouter = require('express').Router()

// se importa el modelo de usuario usuario de MongoDB
const User = require('../models/user')

// Configuramos el router 
usersRouter.post('/', async (req, res) => {
  
  // extrae el username, name y password del cuerpo de la petición
  const { username, name, password } = req.body
  
  // número de iteraciones de encriptacion, más alto más seguro pero también más lento
  const saltRounds = 10

  // se encripta la contraseña
  const passwordHash = await bcrypt.hash(password, saltRounds)

  // se crea un nuevo documento User con el username, name, passwordHash
  const user = new User({
    username,
    name,
    passwordHash,
  })

  // se guarda el documento en la BD 
  const savedUser = await user.save()

  // devuelve el usuario creado con el codigo 201
  res.status(201).json(savedUser)

})

// Configuramos otro router para buscar todos los usuarios en la BD
usersRouter.get('/', async (req, res) => {
  // User.fin({}) : busca todos los usuarios de la BD
  // populate('notes', {content: 1, important: 1}) : trae los documentos completos de la colección "note", pero solo los campos content e important
  const users = await User.find({}).populate('notes', { content: 1, important: 1 })

  // devuelve todos los usuarios en formato JSON
  res.json(users)
})


module.exports = usersRouter