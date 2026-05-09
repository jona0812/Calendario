import express, { Router } from "express";
import salaCtr from "../controllers/sala.controllers";
const router = express.Router()

router.post('/post-sala', salaCtr.postSala)
router.get('/get-salas',  salaCtr.getSalas)
router.get('/get-sala/:_id',  salaCtr.getSala)
router.put('/put-sala', salaCtr.updateSala)
router.delete('/delete-sala/:_id', salaCtr.deleteSala)

export default router