<?php
$page = [
    'name' => 'contact',
    'path' => '/contact',
    'title' => 'Contact Fútbol Premier | Youth Soccer Training in Miami',
    'description' => 'Contact Fútbol Premier about supplemental youth soccer training in Miami. Tell us about your player’s experience and what they would like to improve.',
    'signals' => [],
];
require __DIR__ . '/includes/inquiry.php';
// Set by send.php when the form is posted without JavaScript.
$state = is_string($_GET['inquiry'] ?? null) ? $_GET['inquiry'] : '';
$result = INQUIRY_MESSAGES[$state] ?? '';
include __DIR__ . '/includes/header.php';
?>
<main>
<section class="scene flow" id="start" data-scene>
  <div class="panel">
    <p class="label">Let’s talk training</p>
    <h1 class="painted">Let’s find the right training experience.</h1>
    <p>Tell us about your player’s experience and what they would like to improve. We’ll help you explore Fútbol Premier’s supplemental youth soccer training in Miami and the available options.</p>

    <form id="inquiry-form" action="/send.php" method="post">
      <h2>Send Us a Message</h2>
      <p>Complete the form below so our team can respond to your inquiry. Every field is required.</p>

      <div class="field"><label for="parent_name">Parent/Guardian’s full name</label>
        <input id="parent_name" name="parent_name" type="text" autocomplete="name" maxlength="120" required data-lamp aria-describedby="parent_name-error"><p class="err" id="parent_name-error"></p></div>
      <div class="pair">
        <div class="field"><label for="phone">Phone number</label>
          <input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required data-lamp aria-describedby="phone-error"><p class="err" id="phone-error"></p></div>
        <div class="field"><label for="email">Email</label>
          <input id="email" name="email" type="email" autocomplete="email" maxlength="160" required data-lamp aria-describedby="email-error"><p class="err" id="email-error"></p></div>
      </div>
      <div class="pair wide">
        <div class="field"><label for="player_name">Player’s full name</label>
          <input id="player_name" name="player_name" type="text" autocomplete="off" maxlength="120" required data-lamp aria-describedby="player_name-error"><p class="err" id="player_name-error"></p></div>
        <div class="field"><label for="player_age">Player’s age</label>
          <input id="player_age" name="player_age" type="number" inputmode="numeric" min="1" max="99" step="1" required data-lamp aria-describedby="player_age-hint player_age-error"><p class="hint" id="player_age-hint">Age in years.</p><p class="err" id="player_age-error"></p></div>
      </div>
      <div class="field"><label for="current_experience">Current soccer experience</label>
        <select id="current_experience" name="current_experience" required data-lamp aria-describedby="current_experience-error">
          <option value="">Select current experience.</option>
<?php foreach (INQUIRY_EXPERIENCE as $option): ?>
          <option><?= htmlspecialchars($option) ?></option>
<?php endforeach; ?>
        </select><p class="err" id="current_experience-error"></p></div>
      <div class="field"><label for="preferred_experience">Preferred training experience</label>
        <select id="preferred_experience" name="preferred_experience" required data-lamp aria-describedby="preferred_experience-error">
          <option value="">Select a training experience.</option>
<?php foreach (INQUIRY_PROGRAMS as $option): ?>
          <option><?= htmlspecialchars($option) ?></option>
<?php endforeach; ?>
        </select><p class="err" id="preferred_experience-error"></p></div>
      <div class="field"><label for="improvement_goals">Player’s goals</label>
        <textarea id="improvement_goals" name="improvement_goals" rows="4" maxlength="3000" required data-lamp aria-describedby="improvement_goals-error" placeholder="For example: ball control, passing, finishing, reaction, confidence, or preparation for an upcoming tournament."></textarea><p class="err" id="improvement_goals-error"></p></div>
      <!-- People never see this field. Automated spam fills it in. -->
      <div class="trap" aria-hidden="true"><label for="company">Company</label><input id="company" name="company" type="text" tabindex="-1" autocomplete="off"></div>

      <button class="sensor big" type="submit">Send Inquiry</button>
      <p id="form-note" role="status" tabindex="-1"<?= $result ? ' class="' . ($state === 'sent' ? 'good' : 'bad') . '"' : '' ?>><?= htmlspecialchars($result) ?></p>
      <p class="hint">Submitting this form is an inquiry, not a confirmed booking.</p>
    </form>
  </div>
</section>

<section class="reach">
  <div>
    <h2>Contact Us</h2>
    <p>Send us a message, or reach the Fútbol Premier team directly.</p>
    <dl>
      <dt>Phone</dt><dd><a href="tel:+13052744440">305-274-4440</a></dd>
      <dt>WhatsApp</dt><dd><a href="https://wa.me/13052744440?text=Hello%2C%20I'm%20interested%20in%20F%C3%BAtbol%20Premier%20training%20for%20my%20player.%20Could%20you%20tell%20me%20more%20about%20the%20available%20experiences%3F" target="_blank" rel="noopener">Chat with us on WhatsApp</a></dd>
      <dt>Email</dt><dd><a href="mailto:info@futbolpremier.com">info@futbolpremier.com</a></dd>
    </dl>
  </div>
  <div id="where-we-train">
    <h2>Train with FP at Premier Collective.</h2>
    <p>Fútbol Premier soccer training takes place at <a href="https://playpsc.com/" target="_blank" rel="noopener">Premier Collective</a>, our indoor sports and movement facility offering programs for the whole family.</p>
    <p>Fútbol Premier provides the soccer training experiences. Premier Collective is the facility where families come to participate.</p>
    <h2>Where We Train</h2>
    <address>13080 SW 85th Avenue Rd, Pinecrest, FL 33156</address>
    <a class="sensor" href="https://www.google.com/maps/dir/?api=1&amp;destination=13080%20SW%2085th%20Avenue%20Rd%2C%20Pinecrest%2C%20FL%2033156" target="_blank" rel="noopener">Get Directions</a>
  </div>
  <iframe title="Map showing Fútbol Premier at 13080 SW 85th Avenue Rd, Pinecrest" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=13080%20SW%2085th%20Avenue%20Rd%2C%20Pinecrest%2C%20FL%2033156&amp;output=embed"></iframe>
</section>
</main>
<script type="module" src="assets/js/form.js"></script>
<?php include __DIR__ . '/includes/footer.php'; ?>
