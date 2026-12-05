<?php
/**
 * contact.php: the site's only server file (DD-03, FR-09, NFR-05).
 *
 *   GET  /contact.php?token=1  -> {"token": "..."}  a CSRF token tied to the PHP session
 *   POST /contact.php          -> validates, escapes and appends one row to data/messages.csv
 *
 * Checks, in order: method, same-origin, CSRF token, honeypot, rate limit, field rules.
 * Answers JSON (2xx on success, 4xx/5xx on failure); a browser without JavaScript gets a
 * redirect back to the contact page instead.
 * data/ is closed to the web by data/.htaccess and is never committed to Git.
 */
declare(strict_types=1);

// never print a PHP error into the answer: a crash must reach the browser as a 500, not as a 200 page
ini_set('display_errors', '0');

const MAX_NAME = 80;
const MAX_EMAIL = 120;
const MIN_MESSAGE = 10;
const MAX_MESSAGE = 2000;
const RATE_WINDOW = 600;   // seconds
const RATE_MAX = 3;        // messages per IP per window
const LANGS = ['kk', 'ru', 'en', 'tr'];

$dataDir = __DIR__ . '/data';
$csvFile = $dataDir . '/messages.csv';
$rateFile = $dataDir . '/rate.json';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    // InfinityFree ends HTTPS at its proxy, so PHP may see plain HTTP: trust the proxy's header too
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https',
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function wantsJson(): bool
{
    return str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
}

/** A browser without JavaScript posts the form itself: send it back to the page with a flag. */
function finish(int $status, array $body, string $lang): void
{
    if (wantsJson()) reply($status, $body);
    $flag = $status < 300 ? 'sent' : 'error';
    header('Location: /' . $lang . '/contact/?' . $flag . '=1', true, 303);
    exit;
}

// ---- GET ?token: hand out the CSRF token for this session
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['token'])) {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    reply(200, ['token' => $_SESSION['csrf']]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    reply(405, ['ok' => false, 'error' => 'method']);
}

$lang = in_array($_POST['lang'] ?? '', LANGS, true) ? $_POST['lang'] : 'en';

// ---- same origin only: a form on another site cannot post here
$origin = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
$host = strtolower($_SERVER['HTTP_HOST'] ?? '');
$from = parse_url($origin);
$fromHost = strtolower(($from['host'] ?? '') . (isset($from['port']) ? ':' . $from['port'] : ''));
if ($origin !== '' && $fromHost !== $host) {
    finish(403, ['ok' => false, 'error' => 'origin'], $lang);
}

// ---- CSRF: the token from GET ?token must come back unchanged
$token = (string)($_POST['csrf'] ?? '');
if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $token)) {
    finish(403, ['ok' => false, 'error' => 'csrf'], $lang);
}

// ---- honeypot: a filled hidden field means a bot; pretend success, store nothing
if (trim((string)($_POST['website'] ?? '')) !== '') {
    finish(200, ['ok' => true], $lang);
}

// ---- rate limit per IP (hashed, never stored in clear)
if (!is_dir($dataDir) && !mkdir($dataDir, 0750, true)) {
    finish(500, ['ok' => false, 'error' => 'storage'], $lang);
}
$ipKey = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|tsis01');
$now = time();
$rates = is_file($rateFile) ? (json_decode((string)file_get_contents($rateFile), true) ?: []) : [];
foreach ($rates as $k => $times) {
    $rates[$k] = array_values(array_filter((array)$times, fn($t) => $now - (int)$t < RATE_WINDOW));
    if (!$rates[$k]) unset($rates[$k]);
}
if (count($rates[$ipKey] ?? []) >= RATE_MAX) {
    finish(429, ['ok' => false, 'error' => 'rate'], $lang);
}

// ---- field rules: the same as the browser checks (contact.astro)
$clean = static function (string $value): string {
    $value = str_replace("\0", '', $value);
    $value = preg_replace('/[^\P{C}\n\t]/u', '', $value) ?? '';   // drop control characters, keep new lines
    return trim($value);
};
$name = $clean((string)($_POST['name'] ?? ''));
$email = $clean((string)($_POST['email'] ?? ''));
$message = $clean((string)($_POST['message'] ?? ''));

$errors = [];
// length in characters, not bytes (Cyrillic and Kazakh letters are two bytes); works without mbstring too
$len = static fn(string $s): int => function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : (int)preg_match_all('/./su', $s);
if ($len($name) < 2 || $len($name) > MAX_NAME) $errors['name'] = 'length';
if ($len($email) > MAX_EMAIL || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'format';
if ($len($message) < MIN_MESSAGE || $len($message) > MAX_MESSAGE) $errors['message'] = 'length';
if ($errors) {
    // a refused attempt counts toward the limit too, so a script cannot post invalid data without end
    $rates[$ipKey][] = $now;
    file_put_contents($rateFile, json_encode($rates), LOCK_EX);
    finish(422, ['ok' => false, 'errors' => $errors], $lang);
}

// ---- escape for output (NFR-05, AC-10): stored already HTML-escaped, and a leading
//      = + - @ is neutralised so a spreadsheet never runs it as a formula
$safe = static function (string $value): string {
    $value = htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    return preg_match('/^[=+\-@\t\r]/', $value) ? "'" . $value : $value;
};
$row = [gmdate('c'), $lang, $safe($name), $safe($email), $safe($message)];

$fh = fopen($csvFile, 'ab');
if ($fh === false) {
    finish(500, ['ok' => false, 'error' => 'storage'], $lang);
}
flock($fh, LOCK_EX);
if (filesize($csvFile) === 0) {
    fputcsv($fh, ['time_utc', 'lang', 'name', 'email', 'message']);
}
$written = fputcsv($fh, $row);
flock($fh, LOCK_UN);
fclose($fh);
if ($written === false) {
    finish(500, ['ok' => false, 'error' => 'storage'], $lang);
}

$rates[$ipKey][] = $now;
file_put_contents($rateFile, json_encode($rates), LOCK_EX);

finish(200, ['ok' => true], $lang);
