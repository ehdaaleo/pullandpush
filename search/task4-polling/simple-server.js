const http = require('http');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, '../users.json');
let clients = [];
let lastVersion = 0;

function ensureUsersFile() {
    if (!fs.existsSync(USERS_FILE)) {
        fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
    }
}

function loadUsers() {
    try {
        return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')) || [];
    } catch (err) {
        return [];
    }
}

function getFileVersion() {
    try {
        return fs.statSync(USERS_FILE).mtimeMs;
    } catch (err) {
        return 0;
    }
}

function sendUpdate(res, users, version) {
    res.writeHead(200, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({ version, users }));
}

function notifyClients() {
    const users = loadUsers();
    const version = getFileVersion();
    clients.forEach(res => sendUpdate(res, users, version));
    clients = [];
}

ensureUsersFile();
lastVersion = getFileVersion();
setInterval(() => {
    const currentVersion = getFileVersion();

    if (currentVersion > lastVersion) {
        lastVersion = currentVersion;
        notifyClients();
    }
}, 1000);

http.createServer((req, res) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
    };

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    if (req.url.startsWith('/poll')) {
        const urlParts = new URL(req.url, 'http://localhost:3000');
        const clientVersion = Number(urlParts.searchParams.get('lastVersion')) || 0;
        const currentVersion = getFileVersion();

        if (currentVersion > clientVersion) {
            const users = loadUsers();
            sendUpdate(res, users, currentVersion);
            return;
        }

        clients.push(res);
        req.on('close', () => {
            clients = clients.filter(c => c !== res);
        });
    } else if (req.url === '/users') {
        const users = loadUsers();
        sendUpdate(res, users, getFileVersion());
    } else {
        res.writeHead(404, headers);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
}).listen(3000, () => {
    console.log('Long polling server running at http://localhost:3000');
});
