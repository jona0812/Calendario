// Importa Express
import 'dotenv/config';
import express from 'express';
import{ success, error } from "consola";
import morgan from 'morgan';
import cors from 'cors';
import http from 'http';

/* SOCKET IO */

import { Server as WebSocketServer } from "socket.io";
import Socket from "./services/socke.io";
import webSocket from "./services/webSocke.service"

// Crea una instancia de Express
const app = express();

/* INICIAR */

import "./db/db"

// Inicia el servidor en el puerto 3000
app.set('port', process.env.PORT || 3000);
const server = http.createServer(app);
//Inicio del servidor
const httpServer = server.listen(app.get('port'), () => {

    success({ message: `El servidor esta  http://localhost:${app.get('port')}`, badge: true })

})

global.io = new WebSocketServer(httpServer, {
    cors: {
        origin: '*',
        credentials: true,
        methods: ["GET", "POST"],
    },
    connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
        skipMiddlewares: true
    }

})
Socket(io)
global.io.on('connection', webSocket.connection);

//middlewaress
app.use(morgan('dev'));

app.use(express.urlencoded({ extended: false }));
app.use(cors());
app.use(express.json());


/* RUTAS */

import salaRoutes from "./routes/sala.routes";
import eventCalendarioRoutes from "./routes/eventCalendario.routes";
import trasmitirRoutes from "./routes/trasmitir.routes";

app.use('/v1/api', salaRoutes)
app.use('/v1/api', eventCalendarioRoutes)
app.use('/v1/api', trasmitirRoutes)