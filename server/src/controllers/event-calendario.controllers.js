import calendarioModel from "../models/calendario.model";
import moment from "moment";

const calendarioCtr = {};

function generarNumeroDeSeisDigitos() {
  const min = 100000; // El número más pequeño de 6 dígitos
  const max = 999999; // El número más grande de 6 dígitos
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

calendarioCtr.postEvent = async (req, res) => {
  const body = req.body;
  try {
/*     const validarEvento = await calendarioModel.findOne({
      sala_id: body.sala_id,
      fecha: body.fecha,
      hora_inicial: body.hora_inicial,
      estado: 0,
    });

    if (validarEvento) {
      return res.status(400).json({
        status: 400,
        body: { message: "Hay una reunion ya registrada a este hora" },
        error: false,
      });
    } */
    let data = {
      ...body,
      codigoPresentar: generarNumeroDeSeisDigitos(),
    };

    const newEvent = new calendarioModel(data);

    const storageEvent = await newEvent.save();

    if (!storageEvent) {
      return res.status(404).json({
        status: 404,
        body: { message: "No se guardó el evento" },
        error: false,
      });
    }
    global.io.to(data.sala_id).emit("new-event", { update: true });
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

calendarioCtr.getEventos = async (req, res) => {
  try {
    const { sala_id } = req.params;

    const eventos = await calendarioModel.find({ estado: 0, sala_id: sala_id });

    if (eventos.length === 0) {
      res.status(404).json({
        status: 404,
        body: { message: "No se encontraron eventos" },
        error: false,
      });
    } else {
      let data = [];

      for (let item of eventos) {
        let dataFormat = {
          _id: item._id,
          title: item.titulo,
          date: item.fecha,
          imgUser: item.imgUser,
          hora_inicial: item.hora_inicial,
          hora_final: item.hora_final,
        };
        data.push(dataFormat);
      }

      res.status(200).json({
        status: 200,
        body: data,
        error: false,
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

function convertirHoraFormato24(hora) {
  const [horaStr, amPm] = hora.split(" ");
  const [horaNum, minutos] = horaStr.split(":");
  let hora24;
  if (amPm === "PM") {
    hora24 = parseInt(horaNum, 10) + 12; // Sumar 12 horas para PM
    if (hora24 === 24) {
      hora24 = "12"; // Corregir el valor si es 12 PM
    }
  } else {
    hora24 = horaNum;
    if (hora24 === "12") {
      hora24 = "00"; // Corregir el valor si es 12 AM
    }
  }
  return `${hora24}:${minutos}`;
}

calendarioCtr.getEventosScreen = async (req, res) => {
  try {
    const { sala_id, fecha } = req.params;

    const eventos = await calendarioModel
      .find({ estado: 0, sala_id: sala_id, fecha, fecha })
      .populate("sala_id");

    if (eventos.length === 0) {
      res.status(404).json({
        status: 404,
        body: { message: "No se encontraron eventos" },
        error: false,
      });
    } else {
      let data = [];

      for (let item of eventos) {
        const horaInicial = convertirHoraFormato24(item.hora_inicial);
        const horaFinal = convertirHoraFormato24(item.hora_final);

        // Crear las fechas y horas completas
        const fechaInicio = moment(
          `${item.fecha} ${horaInicial}`
        ).toISOString();
        const fechaFinal = moment(`${item.fecha} ${horaFinal}`).toISOString();

        // Crear el objeto de evento con las fechas formateadas
        const eventoFormateado = {
          title: item.titulo,
          titulo: item.titulo,
          start: fechaInicio,
          end: fechaFinal,
          hora_inicial: item.hora_inicial,
          hora_final: item.hora_final,
          imgUser: item.imgUser,
          codigoPresentar: item.codigoPresentar,
          nombre_persona: item.nombre_persona,
          descripcion: item.descripcion,
          sala_id: item.sala_id,
          fecha: item.fecha,
        };

        data.push(eventoFormateado);
      }

      res.status(200).json({
        status: 200,
        body: data,
        error: false,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

calendarioCtr.getEvento = async (req, res) => {
  try {
    const { _id } = req.params;

    const evento = await calendarioModel.findOne({ _id });

    if (!evento) {
      res.status(404).json({
        status: 404,
        body: { message: "No se encontró el evento" },
        error: false,
      });
      return;
    }

    res.status(200).json({
      status: 200,
      body: evento,
      error: false,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

calendarioCtr.updateEvento = async (req, res) => {
  const body = req.body;

  try {
    const validarEvento = await calendarioModel.findOne({
      sala_id: body.sala_id,
      fecha_inicial: body.fecha_inicial,
      hora_inicial: body.hora_inicial,
      estado: 0,
    });

/*     if (validarEvento && body._id != validarEvento._id) {
      return res.status(400).json({
        status: 400,
        body: { message: "Hay una reunion ya registrada a este hora" },
        error: false,
      });
    }
 */
    const evento = await calendarioModel
      .findByIdAndUpdate({ _id: body._id }, body, { new: true })
      .exec();

    if (!evento) {
      return res.status(404).json({
        status: 404,
        body: { message: "No se pudo actualizar el evento" },
        error: false,
      });
    }

    return res.status(200).json({ status: 200, body: evento, error: false });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

calendarioCtr.deleteEvento = async (req, res) => {
  try {
    const { _id } = req.params;

    const result = await calendarioModel.findByIdAndDelete(
      { _id }
    );

    if (!result) {
      res.status(404).json({
        status: 404,
        body: { message: "No se pudo eliminar el evento" },
        error: false,
      });
    }

    res.status(200).json({
      status: 200,
      body: result,
      error: false,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

calendarioCtr.validarEventoLapsoTiempo = async (req, res) => {
  try {
    const { fecha, horaInicioLapso, horaFinLapso, salaId } = req.body;

    const reuniones = await calendarioModel.find({
      fecha: fecha,
      sala_id: salaId,
    });

    const hayReunion = reuniones.some((reunion) => {
      // Convertir las horas de inicio y fin de las reuniones a minutos
      const horaInicioReunion = horaAMinutos(reunion.hora_inicial);
      const horaFinReunion = horaAMinutos(reunion.hora_final);
      const horaInicioLapsoMinutos = horaAMinutos(horaInicioLapso);
      const horaFinLapsoMinutos = horaAMinutos(horaFinLapso);

      // Verificar si hay superposición de tiempos
      return (
        horaInicioReunion < horaFinLapsoMinutos &&
        horaFinReunion > horaInicioLapsoMinutos
      );
    });

/*     if (hayReunion) {
      return res.status(404).json({
        status: 404,
        body: { hayReunion: true },
        error: false,
      });
    }
 */
    res.status(200).json({
      status: 200,
      body: { message: "No hay reuniones" },
      error: false,
    });
  } catch (error) {
    console.error("Error al validar evento en lapso de tiempo:", error);
    res.status(500).json({
      status: 500,
      body: { message: "Hay un error en el servidor" },
      error: true,
    });
  }
};

// Función para convertir la hora en formato de 12 horas a minutos desde la medianoche
function horaAMinutos(horaString) {
  const [hora, minutos, periodo] = horaString.split(/[:\s]/);
  let horasEnMinutos = parseInt(hora) * 60;
  if (periodo === "PM" && hora !== "12") {
    horasEnMinutos += 12 * 60; // Sumar 12 horas si es PM y no es medianoche
  }
  return horasEnMinutos + parseInt(minutos);
}

export default calendarioCtr;
