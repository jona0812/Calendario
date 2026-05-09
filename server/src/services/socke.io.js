export default (io) => {
  io.on("connection", (socket) => {
    socket.on("disconnect", () => {
      console.log(socket.id, "desconectado");
    });

    // Manejo del evento 'emisor-ready' enviado por el emisor
    socket.on("send-message", (data) => {
      console.log("ID de emisor:", data);
      // Enviar la ID del emisor al receptor
      io.emit("message", data);
    });

    // Manejo del evento 'receptor-ready' enviado por el receptor
    socket.on("receptor-ready", (data) => {
      console.log("ID de receptor:", socket.id);
      // Enviar la ID del receptor al emisor
      io.emit("receptor-ready", { roomId: socket.id });
    });
  });
};
