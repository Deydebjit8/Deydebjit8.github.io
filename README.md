# Debjit Dey: portfolio

A dark, editorial portfolio with a single moving light behind it and an optional light theme, built from my CV. Live at <https://deydebjit8.github.io/>.

Site content is maintained in `src/data/resume.ts` and follows the CV (`public/Debjit_Dey_Resume.pdf`); the three public GitHub repositories it links to are used only to keep project descriptions consistent. Project limitations and evaluation caveats are kept visible; no unverified metrics or functionality are added. The five CHARTA layer names follow the pipeline described in that project's README.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- Three.js with React Three Fiber (the lamp: a soft cone of light and a few hundred specks of dust that catch it)
- Framer Motion (reveals, the experience timeline, magnetic buttons, project details)

## What is in it

- Hero with the name set large, a portrait that follows the pointer slightly, and the lamp behind it. The lamp moves to a new place for each section as you scroll.
- About, Experience timeline, Projects, Skills, Education, Certifications, Contact
- Dark navy by default, with a sky-blue light theme from the toggle in the navigation (the choice is kept in the browser). The 3D lamp is dark-theme only; the light theme uses a CSS backdrop.
- Projects: CHARTA as an exploded view of its five layers (the layers light in turn; hover, focus or tap one in the list to hold it) with the reported metrics and their evaluation setups; the B.Sc. project as a small schematic of its 8-node data flow, with its documented limits next to it
- Skills grouped as on the CV, with a toggle that underlines the skills used in CHARTA, the B.Sc. project or the SNB internship. Only skills named in those CV bullets are underlined.
- Floating navigation with a mobile menu, a skip link, keyboard focus styles and an active-section indicator
- Respects `prefers-reduced-motion`; uses fewer particles on phones; the 3D scene loads after the page is interactive and is skipped when WebGL 2 is unavailable, data-saver is on, or the browser renders WebGL in software (where it would stall the page). A plain CSS backdrop takes its place. Add `?3d=on` to the URL to force the scene, `?3d=off` to remove it.
- Self-hosted, subsetted fonts (Newsreader, Hanken Grotesk, JetBrains Mono) and a downloadable copy of the CV
- Light on a phone: Lighthouse 13.7 reports Performance 100 for both the mobile preset (simulated slow 4G, 4× CPU slowdown) and desktop, on a local gzip build. The build prerenders the page, so the HTML already holds every section (readable by search engines, link previews and readers that run no JavaScript), and React attaches to a section only when it comes within a screen of the viewport or is touched. Framer Motion loads only its animation features, and the WebGL check runs in a Web Worker.

## Devices and browsers

The layout is mobile-first and responsive, so it works in a normal mobile browser without "desktop site" mode. It was checked from 280 px wide (folded phones) to 2560 px, in portrait and landscape phone sizes, with `prefers-reduced-motion`, with the 3D scene off, and with an automated accessibility scan (axe) that reported no violations in either theme. Text was measured against the rendered background (lit scene included) and stays above 4.5:1 in both themes.

- Targets: Chrome, Edge, Opera and Samsung Internet 111+, Safari on macOS, iOS and iPadOS 16.4+, Firefox 128+. That covers Windows, macOS, Linux, Android, iOS, iPadOS and ChromeOS.
- Touch: every button and link has a hit area of at least 44 px, hover effects apply only where a pointer can hover, and the page stays inside the notch safe area in landscape.
- High-contrast mode (Windows forced colours) hides the decorative layers and keeps real borders and text.
- A browser too old for the page's CSS, or one that cannot run the script, shows a short note with the resume, email, LinkedIn and GitHub links. If the page throws while rendering, a plain version with the same links replaces the blank screen.
- Run for real in three engines: Chromium (Chrome, Edge, Opera, Samsung Internet, Android WebView, ChromeOS), WebKit 2.52 (the engine Safari uses, and the one every browser on iPhone and iPad must use) and Firefox 161. In each: desktop, phone and tablet widths, the 3D scene on and off, the menu, the skills toggles, the CHARTA layer diagram and the project details. The script bundles also pass an ES2022 syntax check and the CSS was scanned against the target browsers.
- Not run on real iPhone or iPad hardware (no device was available), so open the live site once on one.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/, with the page prerendered into dist/index.html
npm run check      # after a build: smoke test + Lighthouse budget (needs Google Chrome, or set CHROME_PATH)
npm run preview    # serve the production build
```

## Change the content

All text lives in [`src/data/resume.ts`](src/data/resume.ts). Edit it there and the whole site follows.

- Resume PDF: replace `public/Debjit_Dey_Resume.pdf` (keep the file name).
- Photo: `public/portrait-1000.webp` and `public/portrait-640.webp` (transparent background cut-outs).
- Share card and icons: `public/og-image.jpg` (1200 × 630), `public/favicon.svg` and the PNG icons.
- Document links (internships, projects, certificates) point to Google Drive. Each file needs sharing set to "Anyone with the link" or visitors will see a permission page.

## Deploy

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site and publishes it to GitHub Pages. In the repository settings, Pages must use **GitHub Actions** as its source.

A repository named `<username>.github.io` is served from the root of that domain. For any other repository name the workflow sets the base path and canonical URL automatically.

Before anything is published, the workflow runs `npm run check` on the built site, and a failing check stops the deploy, so the live site stays on the last good version:

- [`scripts/smoke.mjs`](scripts/smoke.mjs) opens the build in real Chrome at phone and desktop size, in both themes. It fails on console messages, script errors or failed requests, a missing section, sideways scrolling, a broken download (CV, sitemap, icons) and any axe violation (WCAG 2.2 AA plus best practices).
- [`scripts/lighthouse-budget.mjs`](scripts/lighthouse-budget.mjs) fails when Lighthouse drops below a budget: performance 90 on mobile and 95 on desktop, and 95 for accessibility, best practices and SEO. A form factor passes if any of three runs meets the budget, which absorbs a noisy runner.

The same checks run on pull requests ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). [Dependabot](.github/dependabot.yml) opens one pull request a week for npm updates (three.js on its own) and one for GitHub Actions.

## Design decisions

- A clear hero with a concise professional focus, an availability indicator and a restrained technology ticker.
- Project and experience content is kept data-driven; the About statistics are derived from the resume data rather than manually inflated counters.
- A scroll-progress indicator and numbered project entries provide orientation without adding extra navigation.
- A dark-first palette with an optional light theme; the WebGL lamp remains decorative and falls back to CSS when unsupported or when reduced motion/data-saving settings apply.
- A typed hero line cycles through documented areas of work, while the Skills section supports group filters and project/internship usage highlighting.
- The contact message form sends the message to the owner's inbox through [FormSubmit](https://formsubmit.co), a third-party form-to-email service, because a static site has no server of its own; the form says so beside the button, and this site stores nothing. If the service cannot be reached, the form keeps the typed text and offers "Open email app" and "Open in Gmail" links instead. FormSubmit asks for a one-time confirmation click in the owner's inbox on the first message.
- Social/contact links and a compact footer complete the page.

Intentionally excluded: skill-percentage bars, years-of-experience counters, fabricated project metrics, and a Publications section until there is genuine material to list.
