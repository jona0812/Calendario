import { Schema, model } from 'mongoose';

const salasModels = new Schema({
    nombre: { type: String, require: true },
    ubicacion: { type: String, require: true },
    estado: { type: Number, default: 0 },
    fecha_creacion: { type: Date, default: Date.now() },
    fecha_modificacion: { type: Date, default: null }
});

export default model('salas', salasModels);
