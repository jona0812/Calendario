import express, { Router } from "express";
import eventCalendarioCtr from "../controllers/event-calendario.controllers";
const router = express.Router()

router.post('/post-evento', eventCalendarioCtr.postEvent)
router.get('/get-eventos/:sala_id',  eventCalendarioCtr.getEventos)
router.get('/screen/get-eventos/:sala_id/:fecha',  eventCalendarioCtr.getEventosScreen)
router.get('/get-evento/:_id',  eventCalendarioCtr.getEvento)
router.put('/put-evento', eventCalendarioCtr.updateEvento)
router.delete('/delete-evento/:_id', eventCalendarioCtr.deleteEvento)
router.post('/post-validar-disponibilidad', eventCalendarioCtr.validarEventoLapsoTiempo)


export default router