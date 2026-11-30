<?php
http_response_code(404);
$page = [
    'name' => 'missing',
    'path' => '/404',
    'title' => 'Page not found | Fútbol Premier',
    'description' => 'This page could not be found.',
    'robots' => 'noindex',
    'base' => '/', // a missing address can be nested, so files must load from the site root
    'signals' => [],
    '3d' => false,
];
include __DIR__ . '/includes/header.php';
?>
<main>
<section class="scene" id="start">
  <div class="beat">
    <h1>That page is out of play.</h1>
    <p>The address may have changed. You can go back to the home page or contact us.</p>
    <p class="acts"><a class="sensor" href="/">Home</a> <a class="sensor" href="/contact">Contact Us</a></p>
  </div>
</section>
</main>
<?php include __DIR__ . '/includes/footer.php'; ?>
