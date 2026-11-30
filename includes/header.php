<?php
// Every page sets $page first: name, path, title, description and signals (links to parts of the page).
$site = 'https://futbolpremier.com';
$e = fn(string $text): string => htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
$url = $site . $page['path'];
$robots = $page['robots'] ?? 'index, follow';
$has3d = $page['3d'] ?? true;
$menu = [['Home', '/'], ['Programs', '/programs'], ['Game Ready', '/programs#game-ready'], ['About Us', '/about'], ['FAQs', '/faqs'], ['Contact Us', '/contact']];
?>
<!doctype html>
<html lang="en" class="flat">
<head>
<meta charset="utf-8">
<?php if (isset($page['base'])): ?>
<base href="<?= $e($page['base']) ?>">
<?php endif; ?>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= $e($page['title']) ?></title>
<meta name="description" content="<?= $e($page['description']) ?>">
<meta name="robots" content="<?= $e($robots) ?>">
<link rel="canonical" href="<?= $e($url) ?>">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Fútbol Premier">
<meta property="og:title" content="<?= $e($page['title']) ?>">
<meta property="og:description" content="<?= $e($page['description']) ?>">
<meta property="og:url" content="<?= $e($url) ?>">
<meta property="og:image" content="<?= $site ?>/assets/img/logo.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $e($page['title']) ?>">
<meta name="twitter:description" content="<?= $e($page['description']) ?>">
<meta name="twitter:image" content="<?= $site ?>/assets/img/logo.png">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  "name": "Fútbol Premier",
  "description": "Supplemental youth soccer training in Miami, including the FR Training Experience and Game Ready.",
  "url": "https://futbolpremier.com/",
  "telephone": "+1-305-274-4440",
  "email": "info@futbolpremier.com",
  "image": "https://futbolpremier.com/assets/img/logo.png",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "13080 SW 85th Avenue Rd",
    "addressLocality": "Pinecrest",
    "addressRegion": "FL",
    "postalCode": "33156",
    "addressCountry": "US"
  },
  "areaServed": [
    { "@type": "City", "name": "Miami" },
    { "@type": "City", "name": "Pinecrest" }
  ]
}
</script>
<meta name="theme-color" content="#0e1214">
<link rel="icon" href="assets/img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Doto:wght@900&amp;family=Kanit:ital,wght@1,700;1,900&amp;family=Schibsted+Grotesk:wght@400;500;700;800&amp;display=swap">
<link rel="stylesheet" href="assets/css/style.css">
<?php if ($has3d): ?>
<link rel="modulepreload" href="assets/vendor/three-0.160.0.module.min.js">
<link rel="modulepreload" href="assets/js/kit.js">
<link rel="modulepreload" href="assets/js/world.js">
<link rel="modulepreload" href="assets/js/pages/<?= $e($page['name']) ?>.js">
<?php endif; ?>
<script>
/* Choose the 3D world or the still version before anything is drawn. */
(function (d) {
  var r = d.documentElement, ok = false;
  try { ok = <?= $has3d ? "!!d.createElement('canvas').getContext('webgl2')" : 'false' ?>; } catch (e) {}
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still\b/.test(location.search);
  r.className = ok && !calm ? 'live loading' : 'flat';
  window.goFlat = function () { if (!r.classList.contains('ready')) r.className = 'flat'; };
  if (ok && !calm) setTimeout(window.goFlat, 20000);
})(document);
</script>
</head>
<body data-page="<?= $e($page['name']) ?>">
<a class="skip" href="#<?= $e($page['skip'] ?? 'content') ?>">Skip to content</a>

<canvas id="world" aria-hidden="true"></canvas>
<div id="cut" aria-hidden="true"></div>
<div id="loader" role="status"><span class="lamps" aria-hidden="true"></span><span class="sr">Loading</span></div>

<header class="bar">
  <a class="logo" href="/" aria-label="Fútbol Premier home"><img src="assets/img/logo-mark.png" width="96" height="96" alt="Fútbol Premier"></a>
<?php if ($page['signals']): ?>
  <nav class="signals" aria-label="On this page">
<?php foreach ($page['signals'] as $id => $label): ?>
    <a href="<?= $e($page['path'] . '#' . $id) ?>"><?= $e($label) ?></a>
<?php endforeach; ?>
  </nav>
<?php endif; ?>
  <button class="ringbtn" type="button" aria-expanded="false" aria-controls="menu"><span class="lamps" aria-hidden="true"></span><span class="lbl">Menu</span></button>
</header>

<div id="menu" hidden>
  <nav aria-label="Main navigation">
<?php foreach ($menu as $i => [$label, $href]): ?>
    <a href="<?= $href ?>" data-deg="<?= $i * 60 ?>"<?= $href === $page['path'] ? ' aria-current="page"' : '' ?>><?= $e($label) ?></a>
<?php endforeach; ?>
  </nav>
</div>
<div id="content" tabindex="-1"></div>
