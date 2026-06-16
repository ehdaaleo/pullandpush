

const username = prompt("Enter your name:"); 
document.getElementById("title").textContent = username;

const chatbox = document.getElementById("chatbox");
const onlineList = document.getElementById("online");
const sendBtn = document.getElementById("send");
const messageInput = document.getElementById("msg");
const roomSelect = document.getElementById("room");
// __________________________Part1
const socket = new WebSocket("ws://127.0.0.1:8090"); 


socket.onopen = () => {
    console.log("Connected to the server");
    socket.send(JSON.stringify({ login: true, username: username }));
}

sendBtn.addEventListener("click", () => {
    const message = messageInput.value.trim();
    const room = roomSelect.value;

    if (!message) {
        return;
    }

    socket.send(JSON.stringify({
        body: `${username}: ${message}`, // ahmed: hello
        room: room
    }));
    chatbox.innerHTML += `<p><strong>Me (${getRoomName(room)}):</strong> ${message}</p>`;
    messageInput.value = "";
})

socket.onmessage = (event) => {
    console.log("Received message:", event.data);
    const data = JSON.parse(event.data);
    if (data.type === "chat") {
        chatbox.innerHTML += `<p><strong>${getRoomName(data.room)}:</strong> ${data.message}</p>`;
    }else if (data.type === "login") {
        chatbox.innerHTML += `<p style="color: green;">${data.message}</p>`;
    }else if(data.type === "logout") {
        chatbox.innerHTML += `<p style="color: red;">${data.message}</p>`;
    }else if(data.type === "error") {
        chatbox.innerHTML += `<p style="color: red;">${data.message}</p>`;
    }


    if(data.onlineUsers) {
        onlineList.innerHTML = "";
        data.onlineUsers.forEach((user) => {
            onlineList.innerHTML += `<li>${user}</li>`;
        });
    }

    if(data.rooms) {
        roomSelect.innerHTML = "";
        data.rooms.forEach((room) => {
            roomSelect.innerHTML += `<option value="${room.id}">${room.name}</option>`;
        });
    }
}

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendBtn.click();
    }
});

function getRoomName(roomId) {
    const selectedRoom = Array.from(roomSelect.options).find((option) => {
        return option.value === roomId;
    });

    return selectedRoom ? selectedRoom.textContent : "Group chat";
}
