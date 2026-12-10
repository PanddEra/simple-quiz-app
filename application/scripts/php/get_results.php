<?php
header('Content-Type: application/json');
require_once 'connect_db.php';

$requestData = json_decode(file_get_contents('php://input'), true);
$usernameValue = is_array($requestData) ? ($requestData['username'] ?? '') : '';
$username = is_string($usernameValue) ? trim($usernameValue) : '';

if ($username === '') {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "A username is required."]);
    exit;
}

try {
    $stmt = $conn->prepare("
        SELECT attempt_id, score, total, submitted_at
        FROM quiz_attempts
        WHERE username = ?
        UNION ALL
        SELECT NULL AS attempt_id,
               SUM(CASE WHEN ur.selected_option = q.correct_option THEN 1 ELSE 0 END) AS score,
               COUNT(*) AS total,
               MIN(ur.submitted_at) AS submitted_at
        FROM user_responses ur
        JOIN questions q ON q.question_id = ur.question_id
        WHERE ur.username = ? AND ur.attempt_id IS NULL
        GROUP BY DATE_FORMAT(ur.submitted_at, '%Y-%m-%d %H:%i:%s')
        ORDER BY submitted_at DESC
    ");
    $stmt->bind_param("ss", $username, $username);
    $stmt->execute();
    $queryResult = $stmt->get_result();

    $results = [];
    while ($row = $queryResult->fetch_assoc()) {
        $results[] = $row;
    }

    $stmt->close();
    echo json_encode(["results" => $results]);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Unable to load quiz results."]);
}

mysqli_close($conn);
