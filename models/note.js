// Se importa la libreria de mongoose
const mongoose = require('mongoose')

// se define el esquema de las notas
const noteSchema = new mongoose.Schema({
  content: {
    type: String,
    minLength: 5, // mínimo de caracteres
    required: true // obligatorio
  },
  important: Boolean, // dato booleano
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
})

// Se convierte el documento a formato JSON
noteSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

// Se crea el modelo Note basado en el esquema noteShema y se exporta
module.exports = mongoose.model('Note', noteSchema)