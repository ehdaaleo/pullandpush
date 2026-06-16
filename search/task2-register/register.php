<?php
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
$storageFile = __DIR__ . '/../users.json';

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit;
}

$username = trim($data['username'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (strlen($username) < 3) {
    echo json_encode(['success' => false, 'message' => 'Username must have at least 3 characters']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}
if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must have at least 6 characters']);
    exit;
}

$users = [];
if (file_exists($storageFile)) {
    $users = json_decode(file_get_contents($storageFile), true);
    if (!is_array($users)) {
        $users = [];
    }
}

foreach ($users as $user) {
    if (isset($user['email']) && strcasecmp($user['email'], $email) === 0) {
        echo json_encode(['success' => false, 'message' => 'Email is already registered']);
        exit;
    }
    if (isset($user['name']) && strcasecmp($user['name'], $username) === 0) {
        echo json_encode(['success' => false, 'message' => 'Username is already taken']);
        exit;
    }
}

$newId = 1;
foreach ($users as $user) {
    if (isset($user['id']) && intval($user['id']) >= $newId) {
        $newId = intval($user['id']) + 1;
    }
}

$users[] = [
    'id' => $newId,
    'name' => $username,
    'email' => $email,
    'password' => $password
];

if (file_put_contents($storageFile, json_encode($users, JSON_PRETTY_PRINT)) === false) {
    echo json_encode(['success' => false, 'message' => 'Unable to save registration data. Check file permissions.']);
    exit;
}

echo json_encode(['success' => true, 'message' => 'Registration successful']);
