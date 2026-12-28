# Changelog

Notable changes to this framework. Routine dependency bumps are omitted; they are
visible in the commit history and arrive weekly through Dependabot.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Flakemetry HTML report: `scripts/flakemetry-report.sh` writes one interactive report of
  every suite and browser of a run with `flakemetry report`. Each try of a failed or
  flaky test has its own error, steps, screenshots, video and trace, and each test shows
  how it did in earlier runs on `main`. The Smoke Run publishes it under `/flakemetry/`
  and links it from the dashboard, and the Regression Run keeps it as
  `flakemetry-report`.
- Linux visual baseline on demand: the manual workflow Update Visual Baseline renders the
  login page in the image that CI uses, checks the result five times and commits it. A
  pull request branch gets the commit itself, `main` gets a new branch and a link that
  opens the pull request.
- Failure triage: the `sentra` job of the Smoke Run and of the Regression Run reads the
  Playwright JSON of every test job with
  [Sentra](https://github.com/AKogut/ai-flaky-test-triage) and says for each failed or
  flaky test who owns the fix and whether a rerun would hide it, in one pull request
  comment or in the summary of the run, with the error, the attempts and the steps of
  the test. The same failure in several browsers is one row. An
  interactive HTML report opens from the comment and the summary of the run. It works without a key.
  With the repository secret `ANTHROPIC_API_KEY` and the label `triage: live` on a pull
  request a model answers.
  `test-results-<job>-<browser>` is now uploaded from green jobs too. A new push to a
  pull request now ends the Smoke Run of the push before it.
- Nightly report in Discord: the `discord` job of the Regression Run posts one message
  about the three browsers with `flakemetry discord`, from the batches the reporter
  already writes. It needs the repository secret `FLAKEMETRY_DISCORD_WEBHOOK`, and posts
  nothing without it. `@flakemetry/cli` is a new dev dependency.
- Product detail checks: `tests/smoke/product-details.spec.ts` opens the detail page of a
  product as the standard user and checks that its name and price match the list, that
  the product can be added and removed there, and that going back to the list keeps the
  cart. The page object `src/page-objects/product-details.page.ts` and the selectors in
  `src/selectors/product-details.selectors.ts` are new, and the fixture
  `productDetailsPage` exposes them.
- Shopping-flow accessibility checks: `tests/smoke/shopping-flow-accessibility.spec.ts`
  scans the inventory, cart, checkout information, checkout overview and confirmation
  pages with axe for serious and critical WCAG violations, through the helper
  `src/utils/accessibility.ts` that the login scan now uses too. A violation the
  application is known to have is listed in `src/data/known-a11y-violations.ts` and is
  an expected failure with its reason; one that is not listed, or one that disappears,
  turns the run red. `npm run test:accessibility` runs every `@accessibility` check.
- Persona defect checks: `tests/smoke/persona-defects.spec.ts` runs nine assertions as the
  standard user and as the problem user, and `src/data/known-defects.ts` lists the
  defects the application is known to have. A listed defect is an expected failure with
  its reason, shown under "Known defects reproduced" in the run summary and counted as
  passed; one that disappears turns the run red. A test is marked just before the step
  the registry names, so a failure earlier in the same test turns the run red as well.
- `npm audit` gate in Code Quality: high and critical advisories fail the build, and
  findings below that threshold are written to the job summary.
- Triage job on the nightly regression: when a scheduled run fails it probes the
  application under test and opens a single issue, distinguishing a broken suite from
  a demo site that is unavailable.
- Project changelog.

### Changed

- `cross-spawn` moved to 7.1.2 for GHSA-ghv9-86vm-4v8m, a critical command injection on
  Windows that failed the `npm audit` gate on every pull request.
- Dependency overrides pin `minimatch` to ^11.0.9 and `glob` to ^14.0.6, clearing
  fourteen moderate advisories that Dependabot could not fix because the packages are
  transitive and constrained by their parents.
- Allure moved to 3.33.0. The previous hold at 3.20.1 existed because
  `@allurereport/web-commons` pinned a vulnerable `dompurify`; upstream has relaxed it.
- `engines.node` corrected to `>=26`, matching `.nvmrc` and the workflows.
- `@flakemetry/playwright-reporter` moved to 0.3.0. Each Playwright project is now
  recorded as the test's variant, so a test that fails only on WebKit reads as a WebKit
  failure in Flakemetry instead of as a flake on every browser.
- `@flakemetry/playwright-reporter` moved to 0.3.5. A known defect or accessibility
  violation marked `test.fail()` is now recorded in Flakemetry as Playwright counts it.
  An expected failure is a pass, where it used to be a failure with the assertion's
  error, and a defect that disappears is a failure.
- `@flakemetry/playwright-reporter` moved to 1.0.0, its first stable release. Nothing in
  the configuration changes. From here a breaking change comes only in a new major, so
  `^1.0.0` takes new features and fixes. The two commit-pinned Flakemetry actions moved to
  the same release, `v2026.12.16`.
- `@flakemetry/playwright-reporter` moved to 1.2.1 and `@flakemetry/cli` to 1.3.0. A run
  that Playwright passed after a retry is now recorded as passed, and an error outside the
  tests, such as a file that does not load, shows in the run as a failure of its own. The
  two commit-pinned Flakemetry actions moved to the same release, `v2026.12.18.3`.
- The two commit-pinned Flakemetry actions get a Dependabot group of their own. A SHA bump
  carries no version and reads as a major, so in the shared group it made every `actions/*`
  update read as a major too.
- `@flakemetry/*` packages get a Dependabot group of their own as well. The reporter is
  below 1.0, where a minor update may break and reads as a major, so in the npm group it
  would make every minor and patch update read as a major.
- Playwright gets a Dependabot group of its own. A new browser can turn the required
  `visual (chromium)` check red, and in the npm group that held back every other update.

### Removed

- Empty `src/api/` placeholder directory.

### Fixed

- The Dependabot groups `flakemetry` and `playwright` were empty. Dependabot counts a group
  without patterns as a closer match than `@playwright/*`, so `npm-minor-and-patch` took
  their packages. It has the pattern `*` now, which any other match beats.
- The visual check of the login page could not fail. Without `RUN_VISUAL_TESTS` it returned
  before opening the page and counted as passed, and no workflow ran it. The variable is
  gone, the Smoke Run has a `visual` job that compares against a Linux baseline, and the
  allowance of 1% of the pixels is gone too: a missing logo changes 303 pixels, and 9,216
  were allowed.
- Cart checks that also passed on the product list. Both pages mark a product name with
  the same class, so the cart page object now looks only inside the cart, and the add and
  remove specs check the exact list of products in it.
- The triage job of the nightly regression could not open its issue, because it has no
  checkout and did not name the repository to `gh`.
- The deploy to GitHub Pages failing now and then with "No artifacts named github-pages
  were found". The Pages artifact is now packed in the `report` job, a whole job before
  `deploy-pages` lists it, and a retried deploy no longer uploads a second one.

### Security

- Every action in the workflows pinned to a full commit SHA, with its version in a comment.

## 2026-11-09

### Changed

- Runtime moved to Node 26 LTS across the workflows, `.nvmrc` and the setup guide.

## 2026-11-04

### Added

- Public test history published through the Flakemetry demo, rebuilt nightly from the
  artifacts the suite already uploads. Needs no secret.
- Per-run test results retained for 90 days.
- Security policy, code owners and a social preview image.

## 2026-10-26

### Changed

- Dependencies refreshed and two new advisories cleared (`dompurify`, `markdown-it`).
- `dotenv`, `commitlint` and `@types/node` taken to current majors. TypeScript stays on
  6: version 7 removes the `baseUrl` option this project's `tsconfig.json` relies on.

## 2026-09-16

### Added

- Dependabot configuration: weekly grouped updates for npm and GitHub Actions, with
  majors left for deliberate review.
- Playwright container image resolved from the lockfile, so an upgrade is a lockfile
  change and needs no workflow edit.
- Daily rebuild of the dashboard and Allure report, so the published site reflects the
  current health of `main` rather than the last merge.

### Fixed

- Allure trend history, which had never accumulated: the report job was fetching the
  Allure 2 history layout, which Allure 3 does not write. History is now a JSONL file
  carried across deploys.
- `npm run test:untagged` exiting non-zero when every test was correctly tagged.
- Report build outputs leaking into git, Prettier and ESLint, which blocked commits.

### Security

- Twelve advisories patched, including arbitrary code execution in `@faker-js/faker`.
- Flakemetry actions pinned to a commit rather than a branch.

## 2026-08-06

### Added

- Living test-health dashboard published to GitHub Pages: suite by browser status,
  pass-rate trend, slowest tests and a badge.
- Flakemetry integration: every test execution is emitted as an OpenTelemetry span,
  fail-open so an unreachable endpoint never fails a run.
- Rich per-run job summary, and a sticky pull-request comment carrying the flaky
  verdict back to where changes are reviewed.

## 2026-06-19

### Fixed

- Nightly and smoke runs timing out at the job limit on every browser. Browser
  installation hung during extraction on Node 24 with Playwright below 1.60; the test
  jobs now run inside the official Playwright container, which ships browsers
  preinstalled.
