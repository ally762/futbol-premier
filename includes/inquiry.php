<?php
// Contact form settings, shared by contact.php and send.php.

const INQUIRY_TO = 'info@futbolpremier.com';
// Use an address on the website's own domain, or many mail providers will reject the message.
const INQUIRY_FROM = 'website@futbolpremier.com';

const INQUIRY_EXPERIENCE = ['Recreational soccer', 'Competitive club/team soccer', 'Academy or elite-level soccer', 'School soccer', 'Not currently playing', 'Other'];
const INQUIRY_PROGRAMS = ['FR Training Experience', 'Game Ready', 'Both / Not sure yet'];

const INQUIRY_MESSAGES = [
    'sent' => 'Thank you. Your inquiry was sent. Please wait for our confirmation before attending.',
    'check' => 'Please complete every field, then send your inquiry again.',
    'failed' => 'We could not send your inquiry. Please call or WhatsApp 305-274-4440, or email info@futbolpremier.com.',
    'wait' => 'Several inquiries were just sent from this connection. Please wait a few minutes, or call 305-274-4440.',
];

/** Returns [clean values, errors by field]. */
function inquiry_validate(array $post): array
{
    $limits = ['parent_name' => 120, 'phone' => 40, 'email' => 160, 'player_name' => 120, 'player_age' => 3,
               'current_experience' => 60, 'preferred_experience' => 60, 'improvement_goals' => 3000];
    $clean = $errors = [];
    foreach ($limits as $field => $max) {
        $value = is_string($post[$field] ?? null) ? trim($post[$field]) : '';
        if (!preg_match('//u', $value)) {
            $value = '';
        }
        // One-line fields can never carry extra mail headers.
        $value = $field === 'improvement_goals'
            ? preg_replace('/[^\P{C}\n\t]/u', '', str_replace(["\r\n", "\r"], "\n", $value))
            : trim(preg_replace('/[\p{C}\s]+/u', ' ', $value));
        if ($value === '') {
            $errors[$field] = 'Please complete this field.';
        } elseif (iconv_strlen($value, 'UTF-8') > $max) {
            $errors[$field] = 'Please shorten this answer.';
        }
        $clean[$field] = $value;
    }
    if (!isset($errors['email']) && !filter_var($clean['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a full email address, like name@example.com.';
    }
    if (!isset($errors['phone']) && strlen(preg_replace('/\D/', '', $clean['phone'])) < 7) {
        $errors['phone'] = 'Please enter a full phone number.';
    }
    if (!isset($errors['player_age']) && filter_var($clean['player_age'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 99]]) === false) {
        $errors['player_age'] = 'Please enter the age in years, as a whole number.';
    }
    if (!isset($errors['current_experience']) && !in_array($clean['current_experience'], INQUIRY_EXPERIENCE, true)) {
        $errors['current_experience'] = 'Please choose an option.';
    }
    if (!isset($errors['preferred_experience']) && !in_array($clean['preferred_experience'], INQUIRY_PROGRAMS, true)) {
        $errors['preferred_experience'] = 'Please choose an option.';
    }
    return [$clean, $errors];
}

/** Returns [to, subject, body, headers] for PHP's mail(). */
function inquiry_mail(array $v): array
{
    $body = "New inquiry from futbolpremier.com\n\n"
        . "Parent/Guardian: {$v['parent_name']}\nPhone: {$v['phone']}\nEmail: {$v['email']}\n\n"
        . "Player: {$v['player_name']}\nAge: {$v['player_age']}\n"
        . "Current experience: {$v['current_experience']}\nPreferred training: {$v['preferred_experience']}\n\n"
        . "Goals:\n{$v['improvement_goals']}\n";
    $headers = [
        'From' => 'Futbol Premier website <' . INQUIRY_FROM . '>',
        'Reply-To' => $v['email'],
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    return [INQUIRY_TO, 'New training inquiry from the website', chunk_split(base64_encode($body)), $headers];
}

/** Allows five inquiries per connection every ten minutes. Stores only a hash and times. */
function inquiry_allowed(string $ip): bool
{
    $file = sys_get_temp_dir() . '/fp-inquiry-' . hash('sha256', __DIR__ . $ip);
    $handle = @fopen($file, 'c+');
    if (!$handle) {
        return true;
    }
    flock($handle, LOCK_EX);
    $recent = array_filter(explode(' ', (string) stream_get_contents($handle)), fn($t) => (int) $t > time() - 600);
    $allowed = count($recent) < 5;
    if ($allowed) {
        $recent[] = time();
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, implode(' ', $recent));
    }
    flock($handle, LOCK_UN);
    fclose($handle);
    return $allowed;
}
