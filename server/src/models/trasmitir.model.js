import { Schema, model } from 'mongoose';

const trasmitir = new Schema({
    sala_id: { type: Schema.Types.ObjectId, ref: "salas" },
    evento: { type: String, require: true },
    estado: { type: Number, default: 0 },
    fecha_creacion: { type: Date, default: Date.now() },
    fecha_modificacion: { type: Date, default: null }
});

export default model('trasmitir', trasmitir);