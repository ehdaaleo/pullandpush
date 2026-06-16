<?php
header('Content-Type: application/json');

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$storageFile = __DIR__ . '/../users.json';

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID']);
    exit;
}

if (!file_exists($storageFile)) {
    echo json_encode(['success' => false, 'message' => 'No users found']);
    exit;
}

$users = json_decode(file_get_contents($storageFile), true);
if (!is_array($users)) {
    $users = [];
}

$found = false;
$remaining = [];
foreach ($users as $user) {
    if (isset($user['id']) && intval($user['id']) === $id) {
        $found = true;
        continue;
    }
    $remaining[] = $user;
}

if (!$found) {
    echo json_encode(['success' => false, 'message' => 'User not found']);
    exit;
}

file_put_contents($storageFile, json_encode($remaining, JSON_PRETTY_PRINT));

echo json_encode(['success' => true, 'message' => 'User deleted']);
