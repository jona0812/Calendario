import express, { Router } from "express";
import trasmitirCtr from "../controllers/trasmitir.controllers";
const router = express.Router()

router.post('/post-trasmitir', trasmitirCtr.validarCodigo)

export default router