import salaModel from "../models/sala.model";

const WebSockets = {};

WebSockets.connection = (client) => {
  client.on("unsubscribe-room", (data) => {
    console.log(data);

    client.leave(data.roomId);
  });

  client.on("disconnect", () => {
    io.emit("userDisconnected", client.id);
  });

  client.on("subscribe-room", async (data) => {
    console.log(data);
    const room = await salaModel.findOne({ _id: data.roomId });

    if (room != null) {
      client.join(data.roomId);

      console.log(data.roomId);

      global.io.to(data.roomId).emit("subcribed-room", data);
    }
  });

  client.on('remoteStream', data => {
    console.log(data)
    global.io.emit('screenData', {data});
  });
  
  client.on('iceCandidate', data => {
    console.log(data)
    global.io.emit('iceCandidateRecept', {data});
  });


};

module.exports = WebSockets;
