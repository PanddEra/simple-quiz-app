<?php
header('Content-Type: application/json');
require_once 'connect_db.php';

$json = file_get_contents('php://input');
$requestData = json_decode($json, true);

$usernameValue = is_array($requestData) ? ($requestData['username'] ?? '') : '';
$username = is_string($usernameValue) ? trim($usernameValue) : '';
$attemptId = is_array($requestData)
    ? filter_var($requestData['attempt_id'] ?? null, FILTER_VALIDATE_INT)
    : false;

if ($username === '' || $attemptId === false) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "A username and attempt ID are required."]);
    exit;
}

try {
    $stmt = $conn->prepare("
        SELECT score, total
        FROM quiz_attempts
        WHERE attempt_id = ? AND username = ?
    ");
    $stmt->bind_param("is", $attemptId, $username);
    $stmt->execute();
    $result = $stmt->get_result();
    $score = $result->fetch_assoc();
    $stmt->close();

    if (!$score) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Quiz result not found."]);
    } else {
        echo json_encode($score);
    }
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Unable to load quiz results."]);
}

$conn->close();