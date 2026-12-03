# Debjit Dey: portfolio

A dark, editorial portfolio with a single moving light behind it, built from my CV. Live at <https://deydebjit8.github.io/>.

Every fact on the site comes from `Debjit_Dey_Resume.pdf` and the READMEs of my own GitHub projects. Nothing is added to them. The five CHARTA layer names follow the pipeline described in that project's README.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4
- Three.js with React Three Fiber (the lamp: a soft cone of light and a few hundred specks of dust that catch it)
- Framer Motion (reveals, the experience timeline, magnetic buttons, project details)

## What is in it

- Hero with the name set large, a portrait that follows the pointer slightly, and the lamp behind it. The lamp moves to a new place for each section as you scroll.
- About, Experience timeline, Projects, Skills, Education, Certifications, Contact
- Projects: CHARTA as an exploded view of its five layers (the layers light in turn; hover, focus or tap one in the list to hold it) with the reported metrics and their evaluation setups; the B.Sc. project as a small schematic of its 8-node data flow, with its documented limits next to it
- Skills grouped as on the CV, with a toggle that underlines the skills used in CHARTA, the B.Sc. project or the SNB internship. Only skills named in those CV bullets are underlined.
- Floating navigation with a mobile menu, a skip link, keyboard focus styles and an active-section indicator
- Respects `prefers-reduced-motion`; uses fewer particles on phones; the 3D scene loads after the page is interactive and is skipped when WebGL 2 is unavailable, data-saver is on, or the browser renders WebGL in software (where it would stall the page). A plain CSS backdrop takes its place. Add `?3d=on` to the URL to force the scene, `?3d=off` to remove it.
- Self-hosted, subsetted fonts (Newsreader, Hanken Grotesk, JetBrains Mono) and a downloadable copy of the CV

## Devices and browsers

The layout is mobile-first and responsive, so it works in a normal mobile browser without "desktop site" mode. It was checked from 280 px wide (folded phones) to 2560 px, in portrait and landscape phone sizes, with `prefers-reduced-motion`, with the 3D scene off, and with an automated accessibility scan (axe) that reported no violations. Grey text was measured against the lit background and stays above 4.5:1.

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
npm run build      # typecheck + production build into dist/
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

## Added in the friends'-portfolios pass

Ideas borrowed (in spirit, no code copied) from classmates' portfolios, all built only from facts already on the CV:

- "Open to work" badge with a pulsing dot in the hero
- A slow technology ticker under the hero (pauses on hover, static for reduced-motion users)
- A stat row in About (projects, internships, certifications, languages), counted from the data file
- A scroll-progress hairline across the top of the page
- "01 / 02" numbering on the project entries
- An "Open in Gmail" link beside "Email me" in Contact

- A light/dark theme toggle in the nav (sun/moon button). Dark stays the default; the choice is remembered. The light theme is warm paper with a deeper blue and red, and keeps the CSS backdrop instead of the WebGL lamp.

Not added on purpose: a Publications section (no articles to list yet).

## Second pass: ideas from Bipasha's, Subhra's and Souvik's portfolios

- Typed line in the hero that cycles the CV's "hands-on with" areas (still text for reduced-motion users)
- "Show" filter chips in Skills to view one group at a time
- A "Send a message" form in Contact. It opens the visitor's email app with the message written (static site, nothing is stored)
- GitHub / LinkedIn / email icons and a "Thanks for visiting" line in the footer

Left out on purpose: skill percentage bars and "years of coding" counters (the CV gives no such numbers), and a "Hire me" nav button (the nav is already full).
