// crea un router express
const notesRouter = require('express').Router()

// importa el modelo note de Mongo DB
const Note = require('../models/note')

// importa el modelo user de mongo db
const User = require('../models/user')

// importa la librería jwt para configurar y usar token de autenticación
const jwt = require('jsonwebtoken')

// METODO GET 
// configura un router oara obtener todas las notas
notesRouter.get('/', async (req, res) => {
  // guarda todas las notas de la coleccion Note
  // populate obtiene el usernam y name asosiado a la note de la coleccion de user
  const notes = await Note.find({}).populate('user', { username: 1, name: 1 })

  // devuelve un JSON con las notas
  res.json(notes)
})



// METODO GET/ID
notesRouter.get('/:id', (req, res, next) => {
  Note.findById(req.params.id)
    .then(note => {
      if (note) {
        res.json(note)
      } else {
        res.status(404).end()
      }
    })
    .catch(error => next(error))
})


// esta función extrae el token de la cabecera de solicitud
const getTokenFrom = request => {
  // lee la autorización
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer')) {
    return authorization.replace('Bearer ', '')
  }
  return null
}


// METODO POST 
notesRouter.post('/', async (req, res, next) => {
  const body = req.body

  // verifica que la solicitud trae consigo un token autorizado
  const decodedToken = jwt.verify(getTokenFrom(req), process.env.SECRET)

  // si no tiene un id válido responde con 401
  if (!decodedToken.id) {
    return res.status(401).json({ error: 'token invalido' })
  }

  // busca en MongoDB el usuario 
  const user = await User.findById(decodedToken.id)

  // crea un documento de nota con el contenido, importancia y id del usuario que lo creó
  const note = new Note({
    content: body.content,
    important: body.important === undefined ? false : body.important,
    user: user.id
  })

  // guarda la nota en la BD
  const savedNote = await note.save()
  
  // actualiza la lista de notas del usuario con el id de la nueva nota creada
  user.notes = user.notes.concat(savedNote._id)

  // guarda el usuario actualizado
  await user.save()

  // devuelve la nota guardad con el codigo 201
  res.status(201).json(savedNote)
})




// METODO DELETE
// configura un router
notesRouter.delete('/:id', (req, res, next) => {
  Note.findByIdAndDelete(req.params.id)
    .then(() => {
      res.status(204).end()
    })
    .catch(error => next(error))
})




// METODO UPDATE
notesRouter.put('/:id', (request, response, next) => {
  // extrae el contenido del cuerpo de la solicitud
  const { content, important } = request.body


  Note.findByIdAndUpdate(
    request.params.id,
    { content, important },
    // new: true -> devuelve la nota actualizada
    // runValitors: true -> respeta las validaciones del esquema de note
    // context: query -> asegura que las validaciones funcionen
    { new: true, runValidators: true, context: 'query' })
    .then(updatedNote => {
      // devuelve la nota actualizada
      response.json(updatedNote)
    })
    .catch(error => next(error))
})

// exporta el router de notas
module.exports = notesRouter