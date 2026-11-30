<?php
$page = [
    'name' => 'faqs',
    'path' => '/faqs',
    'title' => 'Fútbol Premier FAQs | Youth Soccer Training in Miami',
    'description' => 'Answers about supplemental youth soccer training in Miami: how our training experiences differ, group sizes, where training takes place, and how to inquire about availability.',
    'signals' => [],
];
// question, answer paragraphs, optional link [label, address]
$faqs = [
    ['What ages do you accept?', ['We offer supplemental soccer training for boys and girls ages 4–14.'], ['See our training programs', '/programs']],
    ['Do you train beginners and advanced players?', ['Yes! Our programs accommodate all skill levels, from beginners learning the fundamentals to advanced players looking to refine their technique, improve decision-making, and elevate their game.'], ['Compare both experiences', '/programs']],
    ['Is your training for boys and girls?', ['Absolutely. Our supplemental soccer training welcomes both boys and girls.'], null],
    ['What is supplemental soccer training?', ['It is additional training a player adds alongside their club or team practice. Fútbol Premier focuses on individual development: technique, movement, game understanding, and confidence, in small groups with coaching feedback.'], ['Explore our training approach', '/#approach']],
    ['Does Fútbol Premier replace my player’s club or team?', ['No. Fútbol Premier provides supplemental training that supports a player’s development alongside their team or club experience. Players keep training with their team, and Fútbol Premier adds focused work on their individual game.'], null],
    ['What is the difference between the FR Training Experience and Game Ready?', ['The FR Training Experience is coach-led player development, led by Felipe Rodríguez, a professional soccer player whose international career includes the Copa Libertadores and Copa Sudamericana. Sessions take place on The Playmakers Field and focus on technique, movement, and game understanding, with personal feedback throughout.', 'Game Ready is a technology-supported conditioning and preparation experience in The Tech Room. It uses interactive training technology to help players sharpen reactions, refine execution, and prepare for competitions, with small groups of up to four players.'], ['Compare both experiences', '/programs']],
    ['How do I determine which experience is right for my player?', ['Tell us your player’s age, current experience, and what they would like to work on. We’ll help you understand which experience and which group fits their goals and the groups currently available.'], ['Send us an inquiry', '/contact#inquiry-form']],
    ['How large are the groups?', ['The FR Training Experience takes place on The Playmakers Field with up to 10 players. Game Ready sessions in The Tech Room are limited to four players.'], null],
    ['Where does training take place?', ['Fútbol Premier trains at Premier Collective, an indoor sports and movement facility in Miami, using The Playmakers Field and The Tech Room.', 'Before attending, please contact us for the current arrival information and entrance details for the facility.'], ['See the location and directions', '/contact#where-we-train']],
    ['How can I inquire about availability?', ['Send an inquiry through our contact form, or call or message us on WhatsApp at 305-274-4440. We’ll reply with the current options for your player.'], ['Contact Fútbol Premier', '/contact']],
    ['What should I do before attending?', ['Submit an inquiry and wait for our confirmation before attending. Group placement depends on your player’s age, experience, goals, and the groups currently available, so we confirm options with families directly.', 'Submitting an inquiry does not confirm a booking.'], ['Start an inquiry', '/contact#inquiry-form']],
];
include __DIR__ . '/includes/header.php';
?>
<main>
<section class="scene flow" id="questions" data-scene>
  <div class="panel">
    <p class="label">Frequently asked questions</p>
    <h1>Youth soccer training questions, answered.</h1>
    <p>Parents ask us the same questions before their player’s first session. These answers cover what Fútbol Premier does, how our training experiences differ, and what to expect when you reach out.</p>
    <p>How supplemental training works, how our two experiences differ, where training takes place, and how to inquire about availability.</p>

    <div class="faqs">
<?php foreach ($faqs as $i => [$question, $answer, $link]): ?>
      <details name="faq" data-lamp<?= $i === 0 ? ' open' : '' ?>>
        <summary><h3><?= htmlspecialchars($question) ?></h3></summary>
        <div class="answer">
<?php foreach ($answer as $paragraph): ?>
          <p><?= htmlspecialchars($paragraph) ?></p>
<?php endforeach; if ($link): ?>
          <p><a href="<?= htmlspecialchars($link[1]) ?>"><?= htmlspecialchars($link[0]) ?></a></p>
<?php endif; ?>
        </div>
      </details>
<?php endforeach; ?>
    </div>

    <div class="ask" data-lamp>
      <h2>Still have a question?</h2>
      <p>Tell us about your player’s age, experience, and what they would like to improve. We’ll answer your questions and help you understand the training options that fit their goals.</p>
      <a class="sensor" href="/contact#inquiry-form">Contact Our Team</a>
    </div>
  </div>
</section>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
