// ____________________Part1 
const http = require("http");
const fs = require("fs");
const path = require("path");
const webSocket = require("ws");

const port = 8090;
const host = "127.0.0.1";
const server = http.createServer((req, res) => {
    const fileName = req.url === "/" ? "chat.html" : req.url.slice(1);
    const allowedFiles = ["chat.html", "chat_front.js"];

    if (!allowedFiles.includes(fileName)) {
        res.writeHead(404);
        res.end("Not found");
        return;
    }

    const filePath = path.join(__dirname, fileName);
    const contentType = fileName.endsWith(".js") ? "text/javascript" : "text/html";

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(500);
            res.end("Server error");
            return;
        }

        res.writeHead(200, {
            "Content-Type": contentType,
            "Cache-Control": "no-store"
        });
        res.end(content);
    });
});

const wss = new webSocket.Server({ server });

server.listen(port, host, () => {
    console.log(`Chat server running at http://${host}:${port}/chat.html`);
});
// _____________________Part2
let clients = [];
let userId = 0;
const users = ["ahmed", "mohamed", "ali"];
const privateRooms = {
    "ahmed-mohamed": ["ahmed", "mohamed"]
};

function getOnlineUsers() {
    return clients
        .map((client) => client.username)
        .filter(Boolean);
}

function sendToAll(data, excludeClient = null) {
    clients.forEach((client) => {
        if (client !== excludeClient && client.readyState === webSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

function sendToUsers(usernames, data, excludeClient = null) {
    clients.forEach((client) => {
        if (
            client !== excludeClient &&
            usernames.includes(client.username) &&
            client.readyState === webSocket.OPEN
        ) {
            client.send(JSON.stringify(data));
        }
    });
}

function sendError(ws, message) {
    ws.send(JSON.stringify({
        type: "error",
        message
    }));
}
// _____________________Part3
wss.on("connection", (ws) => {
    userId++;
    ws.id = userId;
    clients.push(ws);
    console.log(`User ${ws.id} connected`);

    ws.on("message", (message) => {
        const receivedData = JSON.parse(message);
        if(receivedData.login && receivedData.username) {
            const requestedUsername = receivedData.username.toLowerCase().trim();

            if (!users.includes(requestedUsername)) {
                sendError(ws, "Only ahmed, mohamed, and ali can join this chat.");
                return;
            }

            ws.username = requestedUsername;
            const data  = {
                type: "login",
                message: `${ws.username} has joined the chat`,
                onlineUsers: getOnlineUsers()
            }
            console.log(data);
            sendToAll(data);
            ws.send(JSON.stringify({
                onlineUsers: getOnlineUsers(),
                rooms: getRoomsForUser(ws.username)
            }));
        }else if(receivedData.body) {
            if (!ws.username) {
                sendError(ws, "Please login before sending messages.");
                return;
            }

            const room = receivedData.room || "group";
            const data = {
                type: "chat",
                room,
                message: receivedData.body
            }

            if (room === "group") {
                sendToAll(data, ws);
                return;
            }

            const roomMembers = privateRooms[room];
            if (!roomMembers || !roomMembers.includes(ws.username)) {
                sendError(ws, "You are not allowed to send messages to this private room.");
                return;
            }

            sendToUsers(roomMembers, data, ws);
        }
    })

    ws.on("close", () => {
        console.log(`User ${ws.id} disconnected`);
        clients = clients.filter(client => client.id !== ws.id);
        if (ws.username) {
            const data = {
                type: "logout",
                message: `${ws.username} has left the chat`,
                onlineUsers: getOnlineUsers()
            };
            sendToAll(data);
        }
    });


})

function getRoomsForUser(username) {
    const rooms = [{ id: "group", name: "Group chat" }];

    Object.keys(privateRooms).forEach((roomId) => {
        if (privateRooms[roomId].includes(username)) {
            rooms.push({
                id: roomId,
                name: "Private: ahmed & mohamed"
            });
        }
    });

    return rooms;
}
