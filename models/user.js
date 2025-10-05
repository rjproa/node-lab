// Modelo de usuario en MongoDB usando Mongoose 

// importar moongose (mongoose es una librería de Nodejs que se usa para modelar datos y trabajar con MongoDB)
const mongoose = require('mongoose')

// definimos el esquema de cómo se guardarán los usuarios en la DB
const userShema = new mongoose.Schema({
  username: {
    type: String, // tipo texto
    required: true, // es obligatorio
    unique: true // no puede repetirse 
  },
  name: String,
  passwordHash: String,
  // este esquema define que cada usuario puede tener varias notas, pero en la base de datos solo se guardan sus IDs, y con populate() podemos obtener la información completa fácilmente. 
  notes: [
    {
      type: mongoose.Schema.Types.ObjectId, // identificador de mongodb
      ref: 'Note', // cada id hace referencia a un documento de la colección "note"
    }
  ],
})

// Se convierte el documento a JSON antes de ser enviado
userShema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString() // Crea un campo id a partir de _id (que es un ObjectId de MongoDB) convertido a string.
    delete returnedObject._id // elimina el campo _id original
    delete returnedObject.__v // elimina el campo __v que usa mongoose para control de versiones
    delete returnedObject.passwordHash // elimina el passwordhash para no enviar contraseñas
  }
})

// se crea el modelo (User) basado en el esquema userShema.
// MongoDB genera una colección users por defecto.
const User = mongoose.model('User', userShema)

// Se exporta el modelo
module.exports = User