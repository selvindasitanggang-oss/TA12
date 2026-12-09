<?php

$pdo = new PDO(
    'mysql:host=127.0.0.1;port=3306;dbname=db_sipustaka',
    'root',
    '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION],
);

$tokens = $pdo->prepare(
    'DELETE FROM personal_access_tokens
     WHERE tokenable_id IN (SELECT id FROM users WHERE email LIKE ?)'
);
$tokens->execute(['codex-qa-%']);

$users = $pdo->prepare('DELETE FROM users WHERE email LIKE ?');
$users->execute(['codex-qa-%']);

echo 'Test users removed: '.$users->rowCount().PHP_EOL;
