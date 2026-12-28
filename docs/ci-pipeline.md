# CI pipeline

How GitHub Actions runs tests, publishes artifacts, deploys the live test-health dashboard and Allure report, and keeps dependencies current.

## Test runtime

Every test job runs inside the official Playwright image, which ships browsers and OS dependencies preinstalled, so there is no `playwright install` step. The image has to match the installed `@playwright/test`, so it is never written by hand: a `playwright-image` job at the start of each workflow reads the version from `package-lock.json` and outputs `mcr.microsoft.com/playwright:v<version>-noble`, and every test job takes its container image from that output. A Playwright upgrade is therefore a lockfile change and nothing else. The container runs with `--security-opt seccomp=unconfined`, `HOME=/root`, and `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`, which Firefox needs to launch as root inside the job container.

## PR, `main`, and daily flow (Smoke Run)

Triggered on pull requests (opened, synchronize, reopened), submitted reviews (approved, changes requested, commented), pushes to `main`, a daily schedule (`17 3 * * *`, 03:17 UTC), and manual dispatch. Runs in parallel with [Code Quality Checks](../.github/workflows/code-quality.yml) (typecheck, ESLint, Prettier, and `npm audit`, which fails on a high or critical advisory) on pull requests and pushes.

```mermaid
flowchart TD
    subgraph triggers [Triggers]
        PR[Pull request / review]
        MAIN[Push to main]
        DAILY[Daily schedule]
        WD[workflow_dispatch]
    end

    triggers --> SR[Smoke Run workflow]
    SR --> IMG[playwright-image: resolve container tag from the lockfile]

    subgraph parallel [Parallel test jobs · Playwright container]
        C[critical — Chromium]
        S[smoke — Chromium, Firefox, WebKit]
        A[api — Chromium, Firefox, WebKit]
        V[visual — Chromium]
    end

    IMG --> C
    IMG --> S
    IMG --> A
    IMG --> V

    C --> ART[Per job/browser: run summary + artifacts + flaky check]
    S --> ART
    A --> ART
    V --> ART

    ART --> FM{pull request?}
    FM -->|yes| INSIGHT[flakemetry: sticky PR comment + gate status]

    ART --> SENTRA[sentra: who owns each failure, in a PR comment or the run summary]

    ART --> REPORT[report: dashboard + Flakemetry + Allure with history]
    REPORT --> BUNDLE[site-bundle artifact]
    REPORT --> PAGES{push to main or daily schedule?}
    PAGES -->|yes| DEPLOY[deploy-pages]
    DEPLOY --> LIVE["GitHub Pages: dashboard at /, Flakemetry at /flakemetry/, Allure at /allure/"]
```

### Steps inside each test job

1. `npm ci`, then the suite for the matrix browser (`test:critical:*`, `test:smoke:*`, `test:api:*`), or `test:visual` in the `visual` job.
2. **Test run summary** — `scripts/run-summary.mjs` writes status, counts, failures, the known defects that reproduced, and the slowest tests to the job summary. A test marked `test.fail()` counts as passed when it fails and as failed when it passes.
3. Artifact uploads (always): `run-json-<job>-<browser>`, `flakemetry-<job>-<browser>`, `allure-results-<job>-<browser>`, `playwright-report-<job>-<browser>`, `test-results-<job>-<browser>`. The last one holds the JSON report, and for a failed test its screenshot, video, trace and page.
4. **Flaky test detection report** — `npm run report:flaky` with `FAIL_ON_FLAKY=true`, so a test that flakes within its own run fails the job.

### Job summary

| Job                                           | Suite       | Browsers                  | Output                                                                                     |
| --------------------------------------------- | ----------- | ------------------------- | ------------------------------------------------------------------------------------------ |
| `playwright-image` (Resolve Playwright image) | —           | —                         | Container image matching `@playwright/test` in the lockfile                                |
| `critical`                                    | `@critical` | Chromium                  | Run summary, artifacts listed above                                                        |
| `smoke`                                       | `@smoke`    | Chromium, Firefox, WebKit | Same                                                                                       |
| `api`                                         | `tests/api` | Chromium, Firefox, WebKit | Same                                                                                       |
| `visual`                                      | `@visual`   | Chromium                  | Same; on failure the expected, actual and diff images are in `test-results-*`              |
| `flakemetry` (Flakemetry insight)             | —           | —                         | Sticky PR comment and `flakemetry/gate` status; skipped until secrets set                  |
| `sentra` (Sentra triage)                      | —           | —                         | One PR comment on failed and flaky tests, `triage-report`; never fails the run             |
| `report` (Build report site)                  | —           | —                         | Dashboard (`index.html`, `badge.json`, `trend.json`) + Flakemetry + Allure → `site-bundle` |
| `deploy-pages` (Deploy to GitHub Pages)       | —           | —                         | Deploys the Pages artifact that `report` packed, on a push to `main` or the daily schedule |

The `flakemetry` job uses the Flakemetry PR-comment and gate actions pinned to a full commit SHA rather than a branch, because they run with the Flakemetry token and write access to pull requests and statuses. Moving to a newer version of those actions means changing the SHA.

### Failure triage

The `sentra` job hands every `test-results-*` artifact of the run to [Sentra](https://github.com/AKogut/ai-flaky-test-triage), an action that says for each failed or flaky test who owns the fix (the application, the test or the environment) and whether a rerun would hide it. It keeps one comment on the pull request, with the error of each failure, the number of attempts that failed and the steps of the test. A test that fails the same way in several browsers is one row that names them. When nothing failed there is no comment, and the summary of the run says so.

- **History** comes from runs on `main`, a push or the daily schedule, and is kept in the Actions cache. The Smoke Run and the Regression Run each have their own.
- **Without a key** a small set of rules answers, nothing leaves the runner and nothing is paid. Read those verdicts as a hint.
- **With a key** a model answers. Add the secret `ANTHROPIC_API_KEY` and put the label `triage: live` on the pull request, and the next push to it is triaged by the model. Runs on `main` never use the key.
- **The application is not in this repository**, which `test-paths: .` tells the action: a change to a selector is a change to the tests. It also means that nothing in the diff explains a defect of SauceDemo. The model knows that: a test that passed before and fails in every attempt is a regression to it, on the first failing run already. The rules that answer without a key may still call that run `intermittent`, so when every attempt failed, read it as a defect.
- **A new push to a pull request ends the Smoke Run of the push before it**, so the comment is always about the newest commit. Runs on `main` and runs started by a review always finish.
- **The interactive report** has the same findings to filter, search and go through one by one. The comment and the summary of the run link to it when something failed, and it is in `triage-report` too, as `triage-report.html`.
- **It cannot turn a run red.** The job is not a required check, and an error in it is ignored.

The action is pinned to the commit of a release, like every other action here, and Dependabot proposes the next one.

### Report site and history

The `report` job downloads every `run-json-*`, `test-results-*` and `allure-results-*` artifact and builds one site:

- **Dashboard** at the site root — `scripts/build-dashboard.mjs` aggregates the per-job reports into `index.html`, `badge.json` (the README badge), and `trend.json`. The previous deploy's `trend.json` is fetched first so the pass-rate trend accumulates.
- **Flakemetry report** under `/flakemetry/` — [scripts/flakemetry-report.sh](../scripts/flakemetry-report.sh) runs `flakemetry report` on the batch of every suite and browser, next to its screenshots, videos and traces. The history of a test comes from the `flakemetry-*` artifacts of the last 8 runs on `main`. A problem with this report never holds up the site.
- **Allure report** under `/allure/` — Allure 3 keeps run history in a JSONL file set by `historyPath` in [allurerc.mjs](../allurerc.mjs). The job fetches the previous deploy's `/allure/history.jsonl`, generates the report with `ALLURE_HISTORY_PATH` pointing at it (Allure appends the current run, capped at 30), and publishes the updated file with the report, so the trend charts advance on every deploy. On the first deploy there is no history yet, which is expected.

Because the daily run deploys too, both trends gain one point per day even when nothing is merged, so the published site always reflects the current health of `main`.

## Nightly regression

[Regression Run](../.github/workflows/nightly-regression.yml) runs on a schedule (`0 1 * * *`) and `workflow_dispatch`. Its `playwright-image` job resolves the container image the same way, and the `regression` job runs `@regression` on Chromium, Firefox, and WebKit. The tag covers 43 tests per browser: 12 UI scenarios in `tests/regression`, the 18 persona defect checks in `tests/smoke/persona-defects.spec.ts`, the 5 accessibility checks in `tests/smoke/shopping-flow-accessibility.spec.ts`, the 3 product detail checks in `tests/smoke/product-details.spec.ts` and 5 network-interception specs in `tests/api`. Each browser writes a run summary and uploads `flakemetry-*`, `allure-results-*`, `playwright-report-*`, and `test-results-*`; the `allure-report` job merges the results into an `allure-report-bundle` artifact, and the `flakemetry-report` job writes one interactive report of the three browsers, with the history of the last 14 nights, into the artifact `flakemetry-report`. The `sentra` job triages the failures the same way as in the Smoke Run and writes them to the summary of the run. The `discord` job reads the three `flakemetry-*` batches with `flakemetry discord` and posts one message: a line per browser, the failed tests grouped by error, the flaky ones, and links to the run and the history. A browser that left no results counts as a failure there. It needs a webhook URL in the repository secret `FLAKEMETRY_DISCORD_WEBHOOK`; without it nothing is posted and the job still passes. When a scheduled run fails, the `triage` job probes SauceDemo and comments on the open "Nightly regression failed" issue, or opens one, with the likely cause: the site, if it does not answer 200, otherwise the suite. Nothing is deployed to GitHub Pages.

## Updating the Linux visual baseline

`visual (chromium)` is a required check and no pixel may differ, so an intended change of the login page, or a Playwright upgrade that renders it differently, blocks merging until the Linux baseline is refreshed. [Update Visual Baseline](../.github/workflows/update-visual-baseline.yml) does that. Look at the diff images of the failed check first: a broken page is a finding, and this workflow would accept it as the new baseline.

Start it from the Actions tab with the branch to refresh, or from a terminal:

```bash
gh workflow run update-visual-baseline.yml -f branch=<branch>
```

1. `playwright-image` resolves the container image from the lockfile of that branch, so a Playwright upgrade is rendered by the new version.
2. `render` runs `npm run test:visual:update` in that image and then compares the page with the new baseline five times. An unstable page fails here and nothing is committed.
3. `commit` pushes the image in the name of whoever started the run. It is the only job that can write to the repository, and it runs no code from the branch. When the baseline already matches, it commits nothing.

What to do next depends on the branch, and the summary of the run says it with a link:

- **A pull request branch** gets the commit itself. GitHub holds the checks of a commit pushed by a workflow, so select **Approve workflows to run** on the pull request.
- **`main`** gets a new branch, `test/visual-baseline-<run>`, and a link that opens the pull request. Actions may not open pull requests in this repository, and one opened by a person starts its checks at once.

Dependabot stops rebasing a pull request once someone else has pushed to it, so refresh the baseline there last. The macOS baseline is not covered: `npm run test:visual:update` on a Mac writes that one.

## Dependency updates

[Dependabot](../.github/dependabot.yml) checks npm packages and GitHub Actions weekly:

- **npm** — minor and patch updates arrive as one grouped pull request (`build(deps)` / `build(deps-dev)`), and the Flakemetry packages, the reporter and the CLI, arrive in a group of their own (`flakemetry`). So does Playwright (`playwright`). Dependabot puts a package in the group whose pattern describes it most closely, and it counts a group without patterns as a close match, so `npm-minor-and-patch` has the pattern `*`. Major versions are not proposed; they are taken on deliberately.
- **GitHub Actions** — every action is pinned to a full commit SHA with its version in a comment, and Dependabot bumps both together. Updates to `actions/*` arrive as one grouped pull request (`ci(deps)`), and the two Flakemetry actions arrive in a group of their own (`flakemetry-actions`).

A Playwright update needs no workflow edit, because the container image is resolved from the lockfile. It arrives apart from the other npm updates because a new browser can render the login page differently and turn the required `visual (chromium)` check red. Only that pull request then waits for [a new baseline](#updating-the-linux-visual-baseline). Dependabot alerts are enabled for the repository, so a known vulnerability is flagged even before the weekly run.

Nothing merges a Dependabot pull request on its own. Each one waits, with its required checks, until the owner merges it or tells the portfolio's maintenance agent to. A SHA bump of the Flakemetry actions carries no version and reads as a major, which is why they have their own group: they do not make the `actions/*` updates read as a major too. The npm packages of Flakemetry got their own group while they were below 1.0, where a minor version may break and reads as a major. They keep it so that the reporter and the CLI move together.

## Related docs

- [Test strategy](test-strategy.md)
- [Architecture diagram and runtime flow](architecture.md)
- [Troubleshooting appendix](troubleshooting.md)
- [Flakemetry integration guide](flakemetry-guide.md)
- [Live test-health dashboard](https://akogut.github.io/playwright-ecommerce-framework/) · [Flakemetry report](https://akogut.github.io/playwright-ecommerce-framework/flakemetry/) · [Allure report](https://akogut.github.io/playwright-ecommerce-framework/allure/)
- Workflow sources: `.github/workflows/pr-review-smoke.yml`, `.github/workflows/nightly-regression.yml`, `.github/workflows/code-quality.yml`, `.github/workflows/update-visual-baseline.yml`, `.github/dependabot.yml`
