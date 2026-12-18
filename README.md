
# Overview

[![CI](https://github.com/christianjbrown/christianbrown.uk/actions/workflows/ci.yml/badge.svg)](https://github.com/christianjbrown/christianbrown.uk/actions/workflows/ci.yml) [![License](https://img.shields.io/github/license/christianjbrown/christianbrown.uk)](https://github.com/christianjbrown/christianbrown.uk/blob/main/LICENSE)

This is the personal website of Christian Brown, created with static website generator [Jekyll](https://jekyllrb.com/), which itself is based on Ruby.

# :construction: Installation

Follow Jekyll's [installation guide](https://jekyllrb.com/docs/installation/).

# :computer: Local development

To run the site locally, use:

```shell
npm run serve:local
```
then open your browser to [http://127.0.0.1:4000/](http://127.0.0.1:4000/). This is a shortcut for `bundle exec jekyll serve`, which watches for changes and rebuilds automatically — refresh the browser to see them. To reach it from another device on your network, append a host: `npm run serve:local -- --host 0.0.0.0`.

## Live data

The smart-home page (and the CV's indoor-temperature link) load everything from one live API, `get-smart-home`: indoor climate, outdoor weather and the climate history in a single response, and any other chart window from `get-smart-home/history/range/{from}/{to}` as you zoom or drag across the chart. By default, including locally, it uses the production endpoint behind the Fastly CDN, so no extra setup is needed.

To point it at the function running on your own machine, set `smart_home_use_local: true` in `_config.yml` and restart the server. The dev and production URLs live alongside the flag (`smart_home_url_dev` / `smart_home_url_prod`); when the flag is on, the layout also whitelists the dev origin in the page's `connect-src` CSP.

## Contact form

`/contact/` posts to the email-me Cloud Run function (`contact_endpoint` in `_config.yml`), which only sends the message once reCAPTCHA Enterprise has confirmed the checkbox token. A sent message empties the form and replaces it in the history with `/contact/sent/`, so Back skips past it, and a form the browser restores from its back/forward cache empties itself too. Before sending, the fields get the same cleaning the function does (`assets/js/contact/clean.js`). When the function refuses a message, the form shows each refused field's problem under that field (from the 422's field list), or says in the status line that the message is a repeat, that there have been too many, or that the reCAPTCHA failed, and it keeps whatever was typed. It gives up waiting after `contact_timeout_ms`. Both pages speak the visitor's language like the rest of the site: every label, message and the reCAPTCHA checkbox's language come from the `contact` section of each catalogue in `assets/js/i18n/`. Neither page is linked from anywhere yet, and both are marked `noindex`. The form page's `contact_form: true` front matter is what lets the layout add the endpoint and Google's reCAPTCHA script and frames to that page's CSP, and no other page's. The reCAPTCHA key accepts `localhost`, so the checkbox renders under a local serve, but the function only accepts posts from the live domain.

# :busts_in_silhouette: LinkedIn

The CV markdown in this repo is the source of truth; the [LinkedIn profile](https://www.linkedin.com/in/christianjbrown/) is a downstream copy that has to be updated by hand — LinkedIn has no public write API for profile experience.

After changing anything under `_professional_experience/` or `_education/`, `header_job_title` in `_config.yml`, or the `#cv-lead` paragraph in `index.html`, follow [`docs/linkedin-sync.md`](docs/linkedin-sync.md) to render the paste-ready text, or to diff the live profile against this repo and report what has drifted. It normalises bullets to `-`, drops the `_Tech stack: …_` trailer, and strips the markdown links, so the profile stays free of the stack lists the site carries.

# :page_facing_up: Downloadable CV

`assets/docs/christian-brown-cv.pdf` is generated from the CV page itself, so the two cannot disagree. After a content change, rebuild and reprint it:

```shell
bundle exec jekyll build
npm run cv:pdf
```

`bin/generate-cv-pdf.mjs` serves `_site`, waits for the JS layer to localise the date ranges (it is the only thing that knows a current role's live duration), rewrites every root-relative link to an absolute `christianbrown.uk` URL so links followed out of the PDF do not point at the localhost it was printed from, and prints with Chrome. Page size, margins and the "page N of M" footer all come from the `@page` rules in `assets/css/cv.scss`.

# :camera: Portrait photo

The header avatar, every favicon and `favicon.ico` are all cut from one photo, so a new portrait is one command. Give it a square image of at least 512px:

```shell
npm run icons -- path/to/photo.png
bundle exec jekyll build
npm run og:image
npm run cv:pdf
```

`bin/generate-icons.mjs` writes `assets/images/avatar.jpg` and the circular PNGs under `assets/images/favicon/`, and packs `favicon.ico` from the same crops. The share card and the downloadable CV are regenerated afterwards because both draw the avatar from the built site.

# :test_tube: Testing

CI runs on every push and pull request (see the badge above). To run the checks locally:

| Command | What it checks |
| --- | --- |
| `npm run coverage` | JavaScript unit tests (Vitest) at 100% coverage |
| `npm run lint:css` | Authored SCSS lint (Stylelint); `npm run lint:css:fix` auto-fixes |
| `bundle exec jekyll build --strict_front_matter` | The site builds with no Liquid/front-matter/SCSS errors |
| `bundle exec htmlproofer ./_site --disable-external --checks Links,Images,Scripts --allow-hash-href` | Rendered HTML: internal links, images and scripts (run after a build) |
| `npm run serve:site` + `npm run test:a11y` | Accessibility (pa11y, WCAG2AA) against the built site; advisory only |
| `npm run test:visual` | Uploads Percy visual-regression snapshots across browsers/widths (needs `PERCY_TOKEN`); the pass/fail gate runs in CI |

Install dependencies first with `bundle install` and `npm ci`.

## Visual regression

Cross-browser visual snapshots of the homepage, the smart-home page and the 404 page are captured with [Percy](https://percy.io) (BrowserStack) on every push and pull request, so CSS and layout changes are diffed against a baseline before they ship. Each page is rendered in **Chrome, Firefox, Edge and Safari** at **mobile, tablet and desktop widths** (390 / 768 / 1280px).

Percy re-renders a captured DOM without running the page's JavaScript, so a small [Playwright](https://playwright.dev) driver (`percy/snapshot.mjs`) first makes each page deterministic — it stubs the live climate/weather feeds with fixtures, pins the clock and timezone, and hides the one-time cookie prompt and the time-series history canvas — then hands the finished DOM to Percy.

The CI gate **blocks a merge on a genuine, unreviewed visual change**: you review and approve (or reject) the diff in Percy to unblock it. On a human PR it deliberately does **not** block when Percy itself is the problem: a Percy/network error, an exhausted free-tier screenshot budget, or a missing `PERCY_TOKEN` (e.g. pull requests from forks) all pass with a warning, since our own CI job always runs and controls its own exit code. Dependabot PRs are the exception, because they merge themselves: there every one of those cases fails the gate. Dependabot PRs only see Dependabot secrets, so `PERCY_TOKEN` is stored there as well as in the Actions secrets. This project is tested with BrowserStack.

## Dependabot auto-merge

Dependabot's patch and minor updates merge themselves once the required checks pass (`.github/workflows/dependabot-auto-merge.yml`). Major updates wait for a person. Besides the usual tests, build and Percy gate, a Dependabot PR has to pass **Built site unchanged**, which builds the site before and after the PR and fails if the published output differs by a single byte (the per-build timestamp comment aside). An npm update can never change the output, since npm is test tooling only; a gem update that does change it waits for review.

Baselines are owned by CI, never seeded from a laptop: each `main` build (rendered on the CI runner) is auto-approved and becomes the baseline, so pull-request builds — rendered on the same runner — diff against a like-for-like reference and only a real change stands out.

### Real-device snapshots (advisory)

In addition to the engine-rendered web gate above, a second job photographs the pages on **real iPhone/iPad Safari and Android Chrome** via [Percy on Automate](https://www.browserstack.com/docs/percy/integrate/functional-and-visual) (BrowserStack Automate). A [Selenium](https://www.selenium.dev) driver (`percy/real-device.mjs`) loads the fixture-built site — served to the devices over a BrowserStack Local tunnel by a dependency-free mock server (`percy/mock-server.mjs`, see `_config_percy.yml`) — and captures `percyScreenshot` on each device, hiding time-based text via `percyCSS`. These upload to a separate Automate-mode Percy project for review. This job is **advisory** (it never blocks a merge): real-device rendering varies enough that gating on it is unreliable, so the deterministic web gate remains the blocking check. (Smart home doesn't full-page-capture on real iOS Safari — a Percy-on-Automate limitation — so that page's Safari coverage comes from the web gate's Safari engine.)


