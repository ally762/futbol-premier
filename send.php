<?php
// Receives the contact form. Answers with JSON, or with a redirect when the browser has no JavaScript.
require __DIR__ . '/includes/inquiry.php';

function answer(string $state, int $status, array $errors = []): never
{
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $state === 'sent', 'message' => INQUIRY_MESSAGES[$state], 'errors' => (object) $errors], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: /contact?inquiry=' . $state . '#inquiry-form', true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /contact', true, 303);
    exit;
}

// Only accept forms submitted from this website.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $host = parse_url($origin, PHP_URL_HOST);
    $port = parse_url($origin, PHP_URL_PORT);
    if (strcasecmp($host . ($port ? ":$port" : ''), $_SERVER['HTTP_HOST'] ?? '') !== 0) {
        answer('failed', 403);
    }
}

// Real visitors never see the "company" field. Let spam think it worked.
if (!empty($_POST['company'])) {
    answer('sent', 200);
}

[$values, $errors] = inquiry_validate($_POST);
if ($errors) {
    answer('check', 422, $errors);
}
if (!inquiry_allowed($_SERVER['REMOTE_ADDR'] ?? '')) {
    answer('wait', 429);
}

[$to, $subject, $body, $headers] = inquiry_mail($values);
if (!mail($to, $subject, $body, $headers)) {
    error_log('Futbol Premier: the inquiry email could not be handed to the mail server.');
    answer('failed', 500);
}
answer('sent', 200);
