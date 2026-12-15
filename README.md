# Matias Taborga — portfolio

A static, English-language portfolio for `taborgamatias-code.github.io`. The browser loads all typography, photography, video and scripts from the site itself.

## Local review

From this directory, run `python3 -m http.server 8733 --bind 127.0.0.1` and open [the local site](http://127.0.0.1:8733/). The HTML file also opens directly for a quick visual review.

## Editing

- Edit content, links, accessible descriptions, canonical URL and social metadata in `index.html`.
- Keep theme variables, type, layout and motion preferences in `assets/site.css`. The theme control, scroll effects and canvas globe live in `assets/site.js`.
- Keep the width descriptors in each image's `srcset` aligned with the WebP files. The 1200 × 630 sharing card is `assets/images/social.jpg`. The MP4 is silent and its description appears beside the player.
- Bodoni Moda and Instrument Sans are served locally. Their Open Font License files are in `assets/fonts/`.
- Preserve the distinction between simulated environments and live operations when updating project examples or test counts.

## Deployment after approval

Use the repository `taborgamatias-code/taborgamatias-code.github.io` with the site files at the root of `main`. In **Settings → Pages**, choose **GitHub Actions**. In **Actions → Deploy portfolio to GitHub Pages**, run the workflow on `main` when publication is approved. Only `index.html` and `assets/` enter the hosted artifact. Other branches and ordinary pushes do not trigger the workflow.

After deployment, confirm that the canonical URL and sharing image return HTTP 200 over HTTPS. Check the video, theme control, navigation, mobile layout and external profiles on the hosted origin.

## Local preview interactions

- The journey globe uses Natural Earth 1:110m land from World Atlas, rounded locally for display. The coastline loads near the journey section. Drag horizontally on touch to rotate while keeping vertical page scrolling. On a keyboard, use the arrow keys, Home, or the buttons.
- StudioOps models one HTTP incident across repeated failures and recovery. Entra ZeroTouch presents three synthetic fixture outcomes. Both demos run in the page and make no service or tenant calls. Their text summaries remain available without JavaScript.
- The selected appearance is saved in this browser. Without a selection, the page follows the system theme. Reduced motion disables the scroll-driven camera, parallax and entrance animations.

The Central Park photograph is the opening image. Pointer movement adds perspective on desktop and ordinary page scrolling moves the headline and image at different speeds. Reduced motion disables both effects. The formal portrait loads near the Beyond Technology section.

The Central Park photo opens in three perspective panels and settles into a single image. It runs once on an ordinary page load after the original photograph is decoded, and the page remains usable during the effect. Reduced motion and browsers without JavaScript show the photograph directly. The La Paz–New York globe stays in the journey section.

The StudioOps network map routes a simulated HTTP check, opens an incident on failure, and resolves it after verification. The sequence loops automatically while it is visible and can be paused. Reduced motion and no JavaScript show the resolved state. The Lab demo link opens the full simulation.
