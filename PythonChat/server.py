import asyncio
import json

import websockets


clients = []
user_id = 0


def get_online_users():
    return [
        client.username
        for client in clients
        if hasattr(client, "username")
    ]


async def send_to_all(data, exclude_client=None):
    for client in clients:
        if client != exclude_client:
            await client.send(json.dumps(data))


async def chat_server(websocket):
    global user_id

    user_id += 1
    websocket.id = user_id
    clients.append(websocket)
    print(f"User {websocket.id} connected")

    try:
        async for message in websocket:
            received_data = json.loads(message)

            if received_data.get("login") and received_data.get("username"):
                websocket.username = received_data["username"]
                data = {
                    "type": "login",
                    "message": f"{websocket.username} has joined the chat",
                    "onlineUsers": get_online_users()
                }
                print(data)
                await send_to_all(data)

            elif received_data.get("body"):
                data = {
                    "type": "chat",
                    "message": received_data["body"]
                }
                await send_to_all(data, websocket)

    finally:
        print(f"User {websocket.id} disconnected")
        clients.remove(websocket)

        if hasattr(websocket, "username"):
            data = {
                "type": "logout",
                "message": f"{websocket.username} has left the chat",
                "onlineUsers": get_online_users()
            }
            await send_to_all(data)


async def main():
    async with websockets.serve(chat_server, "127.0.0.1", 8095):
        print("Python WebSocket server running on ws://127.0.0.1:8095")
        await asyncio.Future()


asyncio.run(main())
