<?php
$page = [
    'name' => 'home',
    'path' => '/',
    'title' => 'Youth Soccer Training in Miami | Fútbol Premier',
    'description' => 'Discover supplemental youth soccer training in Miami at Fútbol Premier. Develop soccer skills with professional-player-led coaching and innovative technology-powered conditioning.',
    'signals' => ['start' => 'Start', 'approach' => 'Approach', 'fr-training' => 'FR Training', 'game-ready' => 'Game Ready', 'families' => 'Why Us', 'contact' => 'Contact'],
    'skip' => 'why-train',
];
include __DIR__ . '/includes/header.php';
?>
<main>

<!-- Each section is one scene. data-in / data-out say when its text is on screen (0 to 1 through the scene). -->

<section class="scene" id="start" data-scene style="--len:130">
  <div class="beat b-hero" data-in="-1" data-out=".3">
    <div class="hero-text">
      <p class="where">Youth soccer training · Miami</p>
      <h1><span class="painted">More than practice.</span> <span class="h-sub">A smarter way to develop your game.</span></h1>
    </div>
    <div class="hero-side">
      <p>Fútbol Premier provides supplemental youth soccer training in Miami, combining professional-player-led coaching, purposeful technical practice, and innovative soccer technology.</p>
      <div class="acts">
        <a class="sensor" href="/programs">Explore Our Programs</a>
        <a class="sensor quiet" href="/programs#help-me-choose">Find Your Training Experience</a>
      </div>
    </div>
  </div>
</section>

<section class="scene" id="why-train" data-scene style="--len:210">
  <div class="beat b-over" data-in=".04" data-out=".35">
    <p class="label">What Fútbol Premier offers</p>
    <h2 class="painted">Supplemental training, built around your player.</h2>
    <p>Fútbol Premier provides supplemental youth soccer training in Miami, giving players dedicated time to work on the technical skills and individual details that can be difficult to focus on during team practice. Our sessions complement club training with purposeful activities and coaching attention focused on each player’s development.</p>
  </div>
  <div class="beat b-over" data-in=".39" data-out=".7">
    <h3>Supplemental Soccer Training for Boys &amp; Girls Ages 4–14</h3>
    <p>From beginners learning the fundamentals to advanced players refining their technique, our personalized soccer training helps every player build skills, confidence, and game awareness.</p>
    <ul class="goals"><li>Develop your Skills</li><li>Improve your Game</li><li>Prepare for Competition</li></ul>
  </div>
</section>

<section class="scene" id="approach" data-scene style="--len:420">
  <div class="beat b-focus" data-in=".03" data-out=".29">
    <p class="label">Our training approach</p>
    <h2>What shapes every session.</h2>
    <p>The methodology behind both experiences: clear objectives, coaching involvement, and time on the individual details of the game.</p>
    <h3 class="painted">Focus</h3>
    <p class="strong">Every session starts with a clear objective and a specific skill to develop.</p>
  </div>
  <div class="beat b-low" data-in=".36" data-out=".61">
    <h3 class="painted">Practice</h3>
    <p class="strong">Purposeful drills and repetition help players refine their technique.</p>
  </div>
  <div class="beat b-low right" data-in=".66" data-out=".88">
    <h3 class="painted">Refine</h3>
    <p class="strong">Coaching guidance and feedback help players adjust, improve, and make better decisions.</p>
  </div>
</section>

<section class="scene" id="principles" data-scene style="--len:430">
  <h2 class="beat b-tag" data-in=".02" data-out=".92">Every session is built on</h2>
  <div class="beat b-print" data-in=".05" data-out=".19"><h3 class="painted">Practice with a clear objective</h3><p>Every session is built around a specific objective, so players know what the work is for.</p></div>
  <div class="beat b-print" data-in=".23" data-out=".37"><h3 class="painted">Coaching guidance and meaningful feedback</h3><p>Coaches observe, explain, and help players understand what to adjust and why it matters.</p></div>
  <div class="beat b-print" data-in=".41" data-out=".55"><h3 class="painted">Repetition that encourages learning</h3><p>Players revisit actions with intention, refining the details instead of repeating them by habit.</p></div>
  <div class="beat b-print" data-in=".59" data-out=".73"><h3 class="painted">Attention to the individual player</h3><p>Small groups let coaches notice how each player works and respond to what they see.</p></div>
  <div class="beat b-print" data-in=".77" data-out=".92"><h3 class="painted">Development connected to the demands of soccer</h3><p>The work is tied to awareness, movement, and the decisions players face in a game.</p></div>
</section>

<section class="scene" id="fr-training" data-scene style="--len:620">
  <div class="beat b-felipe" data-in=".03" data-out=".135">
      <p class="label">Two training experiences</p>
      <h2>Explore our two training experiences.</h2>
      <p>Each experience has its own purpose, its own environment, and its own way of working on the individual game.</p>
  </div>
  <div class="beat b-felipe" data-in=".16" data-out=".28">
      <p class="label">Led by a professional player</p>
      <h3>FR Training Experience</h3>
      <p>Train with Felipe Rodríguez, a professional soccer player whose international career includes competition in the Copa Libertadores and Copa Sudamericana. Develop your technique, movement, and understanding of the game through focused training and personal coaching attention.</p>
      <a class="sensor" href="/programs#fr-training-experience">Explore the FR Training Experience</a>
  </div>
  <div class="beat b-run" data-in=".35" data-out=".51"><h3>Development Classes</h3><p>Youth soccer training focused on ball control, passing, receiving, movement, and game awareness.</p></div>
  <div class="beat b-run" data-in=".55" data-out=".7"><h3>Advanced Training</h3><p>More demanding technical soccer training focused on execution, awareness, movement, and decision-making under pressure.</p></div>
  <div class="beat b-run" data-in=".75" data-out=".955"><h3>Striker Technique</h3><p>Specialized striker training focused on first touch, shooting technique, finishing, attacking movement, and decisions near goal.</p></div>
</section>

<section class="scene" id="game-ready" data-scene style="--len:300">
  <div class="beat b-ready" data-in=".03" data-out=".8">
    <div class="ready-copy">
      <p class="label">Interactive soccer technology</p>
      <h2 class="painted">Game Ready</h2>
      <p>Prepare for competition with focused soccer conditioning and interactive training technology. Challenge your speed, reactions, coordination, and technical execution through purposeful practice and coaching feedback.</p>
      <a class="sensor" href="/programs#game-ready">Explore Game Ready</a>
    </div>
    <div class="drill" id="drill">
      <p class="led" id="drill-num" aria-hidden="true">5</p>
      <div>
        <p id="drill-msg" aria-live="polite">Five green lights. Hit each one as fast as you can.</p>
        <button class="sensor" id="drill-start" type="button">Start the drill</button>
      </div>
    </div>
  </div>
</section>

<section class="scene" id="families" data-scene style="--len:400">
  <div class="beat b-tag" data-in=".05" data-out=".9"><p class="label">Why Fútbol Premier</p><h2>Why families choose Fútbol Premier.</h2></div>
  <div class="beat b-board" data-in=".06" data-out=".21"><h3 class="painted">Personal Attention</h3><p>Coaches who know each player and follow their progress.</p></div>
  <div class="beat b-board" data-in=".29" data-out=".43"><h3 class="painted">Purposeful Training</h3><p>Every session has a clear objective behind the work.</p></div>
  <div class="beat b-board" data-in=".51" data-out=".65"><h3 class="painted">Experienced Leadership</h3><p>Direction from professional soccer and program-building experience.</p></div>
  <div class="beat b-board" data-in=".73" data-out=".89"><h3 class="painted">Individual Development</h3><p>Time on a player’s own game, not only the group’s session.</p></div>
</section>

<section class="scene last" id="contact" data-scene style="--len:200">
  <div class="beat b-end" data-in=".05" data-out="2">
    <h2 class="painted">Find the right training experience for your player.</h2>
    <p>Tell us about your player’s goals and let us help you explore the available options.</p>
    <a class="sensor big" href="/contact#inquiry-form">Contact Our Team</a>
  </div>
</section>

</main>

<?php include __DIR__ . '/includes/footer.php'; ?>
