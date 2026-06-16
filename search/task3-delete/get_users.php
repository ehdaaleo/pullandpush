<?php
header('Content-Type: application/json');

$storageFile = __DIR__ . '/../users.json';
$users = [];

if (file_exists($storageFile)) {
    $users = json_decode(file_get_contents($storageFile), true);
}

if (!is_array($users)) {
    $users = [];
}

$output = [];
foreach ($users as $user) {
    $output[] = [
        'id' => $user['id'] ?? 0,
        'name' => $user['name'] ?? '',
        'email' => $user['email'] ?? '',
    ];
}

echo json_encode($output);
