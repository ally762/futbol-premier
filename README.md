# Fútbol Premier website

Five pages (`/`, `/programs`, `/about`, `/faqs`, `/contact`) built with HTML, CSS, JavaScript, Three.js and PHP. There is no build step.

## Branches

- `main`: the PHP website that goes on the real hosting.
- `gh-pages`: a static preview for GitHub Pages. It is marked `noindex`, and its contact form does not send anything.

## Putting it on hosting

1. Use Apache with PHP 8 or newer, `mod_rewrite` on and `AllowOverride All`.
2. Upload everything on `main`, including `.htaccess`, to the root folder of the domain. `README.md` and `.gitignore` are not needed there.
3. The contact form sends to `info@futbolpremier.com` from `website@futbolpremier.com` with PHP `mail()`. Both are set in `includes/inquiry.php`. Create the sending mailbox, set up SPF and DKIM for the domain, then send one real test inquiry and check that it arrives.
4. Check that `/programs.php` redirects to `/programs`, and that an unknown address shows the 404 page.
5. Add the analytics code the SEO work needs. None is included.

## Good to know

- The Game Ready video streams from the address used by the current site (`media.base44.com`). Move it to the new hosting before that service is closed.
- Visitors who prefer reduced motion, or whose browser has no WebGL 2, get a still version with the same text. Add `?still` to any address to see it.
- Three.js r160 is bundled in `assets/vendor` under its MIT licence. Fonts load from Google Fonts.
