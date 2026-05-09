import { Schema, model } from "mongoose";

const calendarioModel = new Schema({
  titulo: { type: String, require: true },
  fecha: { type: String, require: true },
  imgUser: { type: String, require: true },
  codigoPresentar: { type: Number },
  hora_inicial: { type: String, require: true },
  hora_final: { type: String, require: true },
  nombre_persona: { type: String, require: true },
  descripcion: { type: String, require: true },
  sala_id: { type: Schema.Types.ObjectId, ref: "salas" },
  estado: { type: Number, default: 0 },
  fecha_creacion: { type: Date, default: Date.now() },
  fecha_modificacion: { type: Date, default: null },
});

export default model("event-calendario", calendarioModel);
