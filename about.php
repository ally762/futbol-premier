<?php
$page = [
    'name' => 'about',
    'path' => '/about',
    'title' => 'About Fútbol Premier | Soccer Coach & Leadership in Miami',
    'description' => 'The story, philosophy, and values behind Fútbol Premier in Miami, and the leadership behind our youth soccer training: Juan B. Villacreces, Director, and Felipe Rodríguez, professional soccer player.',
    'signals' => ['juan' => 'Juan', 'felipe' => 'Felipe', 'philosophy' => 'Philosophy', 'visit' => 'Meet Us'],
];
include __DIR__ . '/includes/header.php';
?>
<main>

<section class="scene" id="top" data-scene style="--len:130">
  <div class="beat b-low" data-in="-1" data-out=".55">
    <h1 class="painted">The people and purpose behind Fútbol Premier.</h1>
    <p class="strong">About Fútbol Premier</p>
  </div>
</section>

<section class="scene" id="juan" data-scene style="--len:500">
  <div class="beat b-felipe right" data-in=".03" data-out=".33">
    <p class="label">Our leadership and team</p>
    <h2 class="painted">Juan B. Villacreces</h2>
    <p class="strong">Director, Fútbol Premier</p>
    <p><a href="https://universidadeuropea.com/en/master-football-coaching-real-madrid-online/" target="_blank" rel="noopener">Master’s in Football Coaching &amp; Sports Direction, Universidad Europea, Real Madrid Graduate School<span class="sr"> (opens the official program page in a new tab)</span></a></p>
  </div>
  <div class="beat b-run" data-in=".42" data-out=".67">
    <p>Since 2003, Juan B. Villacreces has helped shape Miami’s amateur soccer community, pioneering a more organized approach to tournaments and leagues as the local scene developed.</p>
    <p>Today, he brings that experience to Fútbol Premier, guiding its approach to youth soccer training and soccer player development.</p>
  </div>
  <div class="beat b-felipe right" data-in=".74" data-out=".96">
    <p>He leads the overall vision and direction of the organization, bringing its people, programs, and player experience together.</p>
    <p>His role is to establish the purpose behind each offering, guide the team, and oversee the standards that shape how players and families experience FP—from understanding their training options to the attention they receive when they participate.</p>
    <p>His studies in Football Coaching &amp; Sports Direction with Universidad Europea and Real Madrid inform his approach to player development and program leadership.</p>
  </div>
</section>

<section class="scene" id="commitment" data-scene style="--len:200">
  <blockquote class="beat b-quote" data-in=".04" data-out=".93">
    <p>“My commitment is to build an environment where every experience has a purpose, every participant receives personal attention, and our team shares a clear commitment to development.”</p>
  </blockquote>
</section>

<section class="scene" id="felipe" data-scene style="--len:420">
  <div class="beat b-felipe" data-in=".05" data-out=".31">
    <p class="label">Learn from the professional game.</p>
    <h2 class="painted">Felipe Rodríguez</h2>
    <p class="strong">Coach, FR Training Experience</p>
    <p>Copa América, Copa Libertadores</p>
    <p>Since his professional debut in 2011, Uruguayan midfielder Felipe Rodríguez has built an international career across seven countries, competing in the Copa Libertadores and Copa Sudamericana.</p>
  </div>
  <div class="beat b-over" data-in=".5" data-out=".7">
    <p class="strong">The heart of the FR Training Experience is how he shares that knowledge: with passion, patience, and a determination to help players move forward.</p>
  </div>
  <div class="beat b-over" data-in=".73" data-out=".95">
    <p>His approach to soccer player development centers on personal attention. Small-group sessions allow Felipe to recognize each player’s strengths, identify details to improve, and explain how each activity connects to the game.</p>
    <a class="sensor" href="/programs#fr-training-experience">Explore the FR Training Experience</a>
  </div>
</section>

<section class="scene" id="philosophy" data-scene style="--len:440">
  <div class="beat b-board" data-in=".05" data-out=".26">
    <h3>From the professional game to Miami</h3>
    <p>Discover Felipe Rodríguez’s journey to Miami and the experience he brings to the next generation of soccer players.</p>
    <video id="board-video" controls playsinline preload="metadata" src="assets/video/felipe.mp4" aria-label="Video: Felipe Rodríguez’s professional arrival in Miami"></video>
    <button class="sensor" type="button" id="board-play">Play video</button>
  </div>
  <div class="beat b-board" data-in=".31" data-out=".48">
    <p class="label">Our philosophy &amp; commitment</p>
    <h2>Individual Development. Honest Coaching. Lasting Progress.</h2>
  </div>
  <div class="beat b-board" data-in=".53" data-out=".7"><h3 class="painted">Individual Development</h3><p>Every player learns differently. Our soccer training focuses on individual development, technical skills, effort, and confidence—at each player’s own pace.</p></div>
  <div class="beat b-board" data-in=".75" data-out=".92"><h3>A Partnership Built on Trust</h3><p>We believe in honest coaching, clear communication, and realistic expectations. We help players grow while keeping families informed every step of the way.</p></div>
</section>

<section class="scene last" id="visit" data-scene style="--len:220">
  <div class="beat b-end" data-in=".05" data-out="2">
    <div class="plate">
      <p>Fútbol Premier delivers specialized soccer training at <a href="https://playpsc.com" target="_blank" rel="noopener">Premier Collective</a>, a facility offering programs for the whole family.</p>
      <h2 class="painted">Get to know us in person.</h2>
      <p>Come see how we work with players at Premier Collective, or ask us anything about our approach.</p>
    </div>
    <a class="sensor big" href="/contact#inquiry-form">Contact Our Team</a>
  </div>
</section>

</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
