const WebSocket = require("ws");

const server = new WebSocket.Server({
    port: 8080
});

console.log("WebSocket server running on ws://localhost:8080");

server.on("connection", (socket) => {
    console.log("Client connected");

    socket.send(JSON.stringify({
        type: "system",
        text: "Connected to communication server",
        timestamp: new Date().toISOString()
    }));

    socket.on("message", (message) => {
        console.log("Received:", message.toString());

        // Send message to all connected clients
        server.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message.toString());
            }
        });
    });

    socket.on("close", () => {
        console.log("Client disconnected");
    });
});
