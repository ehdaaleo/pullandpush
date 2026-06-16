const username = prompt("Enter your name:");
document.getElementById("title").textContent = username;

const chatbox = document.getElementById("chatbox");
const onlineList = document.getElementById("online");
const sendBtn = document.getElementById("send");
const messageInput = document.getElementById("msg");

const socket = new WebSocket("ws://127.0.0.1:8095");

socket.onopen = () => {
    console.log("Connected to the Python server");
    socket.send(JSON.stringify({ login: true, username: username }));
};

sendBtn.addEventListener("click", () => {
    const message = messageInput.value.trim();

    if (!message) {
        return;
    }

    socket.send(JSON.stringify({
        body: `${username}: ${message}`
    }));

    chatbox.innerHTML += `<p>Me: ${message}</p>`;
    messageInput.value = "";
});

socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "chat") {
        chatbox.innerHTML += `<p>${data.message}</p>`;
    } else if (data.type === "login") {
        chatbox.innerHTML += `<p style="color: green;">${data.message}</p>`;
    } else if (data.type === "logout") {
        chatbox.innerHTML += `<p style="color: red;">${data.message}</p>`;
    }

    if (data.onlineUsers) {
        onlineList.innerHTML = "";
        data.onlineUsers.forEach((user) => {
            onlineList.innerHTML += `<li>${user}</li>`;
        });
    }
};

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendBtn.click();
    }
});
