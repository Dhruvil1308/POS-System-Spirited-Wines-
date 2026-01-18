<?php
require_once __DIR__ . '/config.php';

function get_db(): PDO {
    global $CONFIG;
    static $pdo = null;
    if ($pdo) return $pdo;

    $host = $CONFIG['db']['host'];
    $port = $CONFIG['db']['port'];
    $dbname = $CONFIG['db']['name'];
    $user = $CONFIG['db']['user'];
    $pass = $CONFIG['db']['pass'];
    $charset = $CONFIG['db']['charset'];

    try {
        // First try connecting to the database directly
        $dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=$charset";
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    } catch (PDOException $e) {
        // If connection fails, it might be because the database doesn't exist
        // Try connecting to the server without a database name to create it
        $dsnWithoutDb = "mysql:host=$host;port=$port;charset=$charset";
        $pdoTemp = new PDO($dsnWithoutDb, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]);
        $pdoTemp->exec("CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET $charset");
        
        // Now try connecting with the database name
        $dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=$charset";
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }

    return $pdo;
}

function pdo_try(callable $fn) {
    try {
        return $fn();
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Server error', 'detail' => $e->getMessage()]);
        exit;
    }
}
