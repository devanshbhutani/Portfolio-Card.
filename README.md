# Portfolio Card

An interactive, single-page profile card for **Devansh Bhutani**, Software Developer and B.Tech student at IIT Roorkee (Electronics and Communication Engineering).

It's built with plain HTML, CSS and JavaScript. There are no frameworks, no build step and no dependencies.

## Features

- **Animated avatar.** A hand-drawn SVG character whose eyes follow your cursor and blink on their own.
  - Waves hello on your first visit in a session
  - Smiles when you hover over it
  - Looks surprised when you click it
  - Puts on sunglasses when you double-click it
  - Gets sleepy if you leave it alone for a while
- **Water ripple background.** Moving or clicking the pointer leaves ripples on a lightweight canvas wave simulation. It stops itself when the water is still, so it doesn't use CPU while idle.
- **Light and dark themes.** The page follows your system setting by default. The lightbulb button switches theme, and your choice is remembered with `localStorage`. The theme is set before the first paint, so there's no flash of the wrong colors.
- **Typewriter name.** The name types itself out, pauses, and repeats.
- **Skill badges.** Hover over a badge, focus it, or click it to see a short description of that skill.
- **Contact links.** A one-click "Copy email" button (with a fallback for browsers without the Clipboard API), plus LinkedIn and GitHub links.
- **Custom cursors.** Small SVG cursors that match the color palette.

## Accessibility

- Every control is a real `<button>` or `<a>` with clear labels and a visible focus ring.
- Skill descriptions and copy confirmations are announced to screen readers through `aria-live` regions.
- **Respects `prefers-reduced-motion`.** With reduced motion on, the typing effect, ripples, avatar animations and transitions are turned off, and the name is shown in full.
- Animations pause while the tab is hidden.
- Touch targets are at least 44 × 44 px, and the layout scales down cleanly on small phones.

## Project structure

```
.
├── index.html    # Markup, styles, theme, skills, copy-email, typing effect and water ripples
├── avatar.js     # Avatar eye tracking, blinking and reactions
├── favicon.ico   # Tab icon
└── README.md
```

## Running locally

Download or clone the repository, then open `index.html` in a browser.

You'll get the most reliable behavior by serving the folder over HTTP instead of opening it as a `file://` URL. For example, the Clipboard API needs a secure context such as `localhost`:

```bash
# Python 3
python3 -m http.server 8000

# or Node.js
npx serve
```

Then visit <http://localhost:8000>.

## Customizing

| What | Where |
| --- | --- |
| Name, role, education | The `.identity` and `.education` sections in `index.html` |
| Skills and their descriptions | The `data-description` attribute on each `.skill-badge` button |
| Email address | The `email` constant in the main `<script>` in `index.html` |
| LinkedIn and GitHub links | The `href` values in the `.contact` nav |
| Colors (light and dark) | The CSS variables in `:root` and `:root[data-theme="dark"]` |
| Avatar timing and behavior | The `AVATAR_SETTINGS` object at the top of `avatar.js` |

Here are the avatar settings you're most likely to change:

```js
const AVATAR_SETTINGS = {
  maxPupilMovement: 2.8,   // How far the pupils can move
  blinkIntervalMin: 2500,  // Shortest gap between blinks (ms)
  blinkIntervalMax: 6000,  // Longest gap between blinks (ms)
  idleDelay: 7000,         // Idle time before the avatar gets sleepy (ms)
  sunglassesDuration: 3200 // How long the sunglasses stay on (ms)
  // ...see avatar.js for the full list
};
```

## Deployment

The site is fully static, so you can host it anywhere:

- **GitHub Pages.** Go to *Settings → Pages*, choose the `main` branch and the root folder, then save.
- **Netlify or Vercel.** Import the repository. No build command or output folder is needed.

## Contact

- GitHub: [@devanshbhutani](https://github.com/devanshbhutani)
- LinkedIn: [Devansh Bhutani](https://www.linkedin.com/in/devansh-bhutani-a3aab840b)
