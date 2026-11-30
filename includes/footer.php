<!-- One real button per light. They sit exactly over the 3D lamps. -->
<div id="hits"></div>

<footer class="foot">
  <div class="foot-in">
    <img src="assets/img/logo-mark.png" width="150" height="150" alt="Fútbol Premier" loading="lazy">
    <div>
      <p class="foot-tag">Soccer Training Experiences</p>
      <p>Training at <a href="https://playpsc.com" target="_blank" rel="noopener">Premier Collective</a></p>
      <p>13080 SW 85th Avenue Rd, Pinecrest, FL 33156</p>
    </div>
    <div>
      <p><a href="tel:+13052744440">+1 305-274-4440</a></p>
      <p><a href="mailto:info@futbolpremier.com">info@futbolpremier.com</a></p>
      <p><a href="https://wa.me/13052744440?text=Hello%2C%20I'm%20interested%20in%20F%C3%BAtbol%20Premier%20training%20for%20my%20player.%20Could%20you%20tell%20me%20more%20about%20the%20available%20experiences%3F" target="_blank" rel="noopener">Chat with us on WhatsApp</a></p>
    </div>
    <nav aria-label="Footer navigation">
      <a href="/">Home</a><a href="/programs">Programs</a><a href="/about">About Us</a><a href="/faqs">FAQs</a><a href="/contact">Contact Us</a>
    </nav>
  </div>
  <p class="foot-end"><span>© <?= date('Y') ?> Fútbol Premier</span><span>Miami, Florida</span></p>
</footer>

<?php if ($has3d): ?>
<script type="module" src="assets/js/main.js" onerror="goFlat()"></script>
<?php endif; ?>
</body>
</html>
