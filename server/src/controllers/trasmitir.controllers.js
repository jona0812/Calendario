import trasmitirModel from "../models/trasmitir.model";
import calendarioModel from "../models/calendario.model";

const trasmitirCtr = {};

trasmitirCtr.validarCodigo = async (req, res) => {
  const body = req.body;

  try {
    const evento = await calendarioModel.findOne({
      codigoPresentar: body.codigo,
      estado: 0,
    });

    if (!evento) {
      return res.status(404).json({
        status: 404,
        body: { message: "El código no existe" },
        error: false,
      });
    }

    let data = {
      sala_id: evento.sala_id,
      evento: 'Trasmitiendo',
    };

    const newEvent = new trasmitirModel(data);

    const storageEvent = await newEvent.save();

    if (!storageEvent) {
      return res.status(404).json({
        status: 404,
        body: { message: "No se pudo trasmitir" },
        error: false,
      });
    }

    return res.status(200).json({
      status: 200,
      body: storageEvent,
      error: false,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};


export default trasmitirCtr