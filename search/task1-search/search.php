<?php
header('Content-Type: application/json');

$items = [
    ['id' => 1, 'name' => 'Laptop', 'description' => 'Fast laptop'],
    ['id' => 2, 'name' => 'Phone', 'description' => 'Smart phone'],
    ['id' => 3, 'name' => 'Tablet', 'description' => 'Small tablet'],
    ['id' => 4, 'name' => 'Headphones', 'description' => 'Noise cancelling'],
    ['id' => 5, 'name' => 'Mouse', 'description' => 'Wireless mouse'],
];

$query = isset($_GET['q']) ? strtolower(trim($_GET['q'])) : '';

$results = [];
if ($query !== '') {
    foreach ($items as $item) {
        if (strpos(strtolower($item['name']), $query) !== false || strpos(strtolower($item['description']), $query) !== false) {
            $results[] = $item;
        }
    }
}

echo json_encode($results);
