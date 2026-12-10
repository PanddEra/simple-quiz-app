<?php
header('Content-Type: application/json');
require_once 'connect_db.php';

$requestData = json_decode(file_get_contents('php://input'), true);
$usernameValue = is_array($requestData) ? ($requestData['username'] ?? '') : '';
$username = is_string($usernameValue) ? trim($usernameValue) : '';
$responses = is_array($requestData) ? ($requestData['responses'] ?? null) : null;

if ($username === '' || strlen($username) > 50 || !is_array($responses) || count($responses) === 0) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "A username and quiz answers are required."]);
    exit;
}

try {
    $transactionStarted = false;
    $questionResult = $conn->query("SELECT question_id, correct_option FROM questions");
    $questions = [];
    while ($question = $questionResult->fetch_assoc()) {
        $questions[(int)$question['question_id']] = $question['correct_option'];
    }

    if (count($responses) !== count($questions)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Please answer every question before finishing the quiz."]);
        exit;
    }

    $validatedResponses = [];
    $score = 0;
    $validOptions = ['option_a', 'option_b', 'option_c', 'option_d'];
    foreach ($responses as $response) {
        if (!is_array($response)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "The submitted answers are invalid."]);
            exit;
        }

        $questionId = filter_var($response['question_id'] ?? null, FILTER_VALIDATE_INT);
        $selectedOption = $response['selected_option'] ?? '';

        if ($questionId === false || !array_key_exists($questionId, $questions) ||
            !in_array($selectedOption, $validOptions, true) || array_key_exists($questionId, $validatedResponses)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "The submitted answers are invalid."]);
            exit;
        }

        $validatedResponses[$questionId] = $selectedOption;
        if ($selectedOption === $questions[$questionId]) {
            $score++;
        }
    }

    $total = count($questions);
    $conn->begin_transaction();
    $transactionStarted = true;

    $attemptStmt = $conn->prepare("
        INSERT INTO quiz_attempts (username, score, total)
        VALUES (?, ?, ?)
    ");
    $attemptStmt->bind_param("sii", $username, $score, $total);
    $attemptStmt->execute();
    $attemptId = $conn->insert_id;
    $attemptStmt->close();

    $responseStmt = $conn->prepare("
        INSERT INTO user_responses (attempt_id, username, question_id, selected_option)
        VALUES (?, ?, ?, ?)
    ");
    foreach ($validatedResponses as $questionId => $selectedOption) {
        $responseStmt->bind_param("isis", $attemptId, $username, $questionId, $selectedOption);
        $responseStmt->execute();
    }
    $responseStmt->close();

    $conn->commit();
    $transactionStarted = false;
    echo json_encode([
        "attempt_id" => $attemptId,
        "score" => $score,
        "total" => $total
    ]);
} catch (Throwable $error) {
    if ($transactionStarted ?? false) {
        $conn->rollback();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Unable to save quiz results."]);
}

mysqli_close($conn);
