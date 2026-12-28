# Playwright Ecommerce Framework

[![Test health](https://img.shields.io/endpoint?url=https%3A%2F%2Fakogut.github.io%2Fplaywright-ecommerce-framework%2Fbadge.json)](https://akogut.github.io/playwright-ecommerce-framework/)
[![Flakemetry](https://img.shields.io/endpoint?url=https%3A%2F%2Fakogut.github.io%2Fflakemetry%2Fdemo%2Fplaywright%2Fhealth.json)](https://akogut.github.io/flakemetry/demo/playwright/suite-health.html)
[![Smoke Run](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/pr-review-smoke.yml/badge.svg?branch=main)](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/pr-review-smoke.yml)
[![Code Quality Checks](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/code-quality.yml/badge.svg?branch=main)](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/code-quality.yml)
[![Regression Run](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/nightly-regression.yml/badge.svg?branch=main)](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/nightly-regression.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Production-style Playwright + TypeScript E2E framework for [SauceDemo](https://www.saucedemo.com/), focused on maintainability, fast feedback, and CI-ready reporting.

<p align="center">
  <a href="https://akogut.github.io/playwright-ecommerce-framework/">
    <img src="docs/assets/demo-run.gif" alt="Automated end-to-end checkout journey on SauceDemo: login, add to cart, checkout, order confirmation" width="760" />
  </a>
  <br/>
  <em>Full checkout journey under automation — explore the <a href="https://akogut.github.io/playwright-ecommerce-framework/">live test-health dashboard</a>.</em>
</p>

## Portfolio highlights

- **Problem:** E-commerce E2E suites become hard to maintain when selectors, test data, and reporting logic live inside individual specs.
- **Solution:** A layered Playwright + TypeScript framework with Page Objects, merged fixtures, tagged suites, and CI workflows that merge Allure results across browsers.
- **Result:** Faster PR feedback (parallel critical, smoke, API, and visual jobs), reproducible triage artifacts, and a live test-health dashboard plus Allure report published after every merge to `main`.

[![Playwright](https://img.shields.io/badge/Playwright-45ba4b?logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Allure Report](https://img.shields.io/badge/Allure_Report-FF6B35?logo=allure&logoColor=white)](https://allurereport.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](https://github.com/features/actions)

| Suite                                  | Scenarios |
| -------------------------------------- | --------: |
| Smoke (`@smoke`)                       |         7 |
| Persona defects (`@smoke`)             |        18 |
| Shopping-flow accessibility (`@smoke`) |         5 |
| Product details (`@smoke`)             |         3 |
| Regression UI (`tests/regression`)     |        12 |
| API (`tests/api`)                      |         5 |
| **Total**                              |    **50** |

The nightly `@regression` run covers the 12 UI scenarios, the 18 persona defect checks, the 5 shopping-flow accessibility checks, the 3 product detail checks and the 5 API specs (43 tests per browser).

The persona defect checks run the same nine assertions as the standard user and as the problem user. A defect listed in `src/data/known-defects.ts` is an expected failure with its reason, so a defect that disappears, or a new one, turns the run red.

The shopping-flow accessibility checks scan the inventory, cart, checkout information, checkout overview and confirmation pages with axe for serious and critical WCAG violations. A violation the application is known to have is listed in `src/data/known-a11y-violations.ts` and is an expected failure with its reason, in the same way.

Operational metrics:

- Smoke duration target: approximately 3-5 minutes in CI for the full browser matrix.
- Browser matrix: Chromium, Firefox, and WebKit for smoke, regression, and API suites; the critical PR gate and the login screenshot check run Chromium.
- Retry policy: CI retries failed tests twice; local runs use zero retries for faster feedback.

## Quality at a glance

For reviewers and hiring managers — **[Quality overview (one-pager)](docs/quality-overview.md)** · [Live test-health dashboard](https://akogut.github.io/playwright-ecommerce-framework/) · [Allure report](https://akogut.github.io/playwright-ecommerce-framework/allure/)

```mermaid
flowchart TB
    subgraph pr["Every pull request"]
        ST[Static gates]
        CR["@critical · 2 · Chromium"]
        SM["@smoke · 7 + 18 persona checks + 5 a11y checks + 3 product detail checks · 3 browsers"]
        API["API · 5 · 3 browsers"]
    end
    subgraph night["Nightly"]
        RG["@regression · 12 UI + 18 persona checks + 5 a11y checks + 3 product detail checks + 5 API · 3 browsers"]
    end
    ST --> CR & SM & API
    SM -.-> RG
```

## What this framework gives you

- Stable Page Object Model with selector abstraction
- Typed fixtures for pages, data, auth, and network mocking
- Clear suite boundaries (`smoke`, `regression`, `critical`, `api`, `untagged`)
- Health-checked global setup and metadata-driven global teardown
- Built-in HTML, JUnit, JSON, and Allure reporting
- CI pipelines for PR critical/smoke checks, quality gates, and nightly regression
- Living [test-health dashboard](https://akogut.github.io/playwright-ecommerce-framework/) rebuilt on every merge and once a day — suite × browser status, pass-rate trend, slowest tests — plus a rich per-run job summary
- Weekly grouped Dependabot updates for npm and GitHub Actions; the CI container image follows the Playwright version in the lockfile, so upgrades need no workflow edits
- OpenTelemetry test-intelligence via the [Flakemetry](https://github.com/AKogut/flakemetry) reporter (fail-open: local batch always, upload when configured) — see the [integration guide](docs/flakemetry-guide.md)

## Documentation

Full index and reading paths: **[Documentation hub](docs/README.md)**

| Topic              | Guide                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Executive summary  | [**Quality overview**](docs/quality-overview.md) (one-pager)                                                             |
| Strategy & quality | [Test strategy](docs/test-strategy.md) · [Tag strategy](docs/tag-strategy.md) · [UI audit](docs/ui-audit-saucedemo.md)   |
| Engineering        | [Architecture](docs/architecture.md) · [Folder structure](docs/folder-structure.md) · [CI pipeline](docs/ci-pipeline.md) |
| Test intelligence  | [Flakemetry integration guide](docs/flakemetry-guide.md)                                                                 |
| Operations         | [Setup guide](docs/setup-guide.md) · [Troubleshooting](docs/troubleshooting.md)                                          |
| Visual proof       | [Demo screenshots](docs/demo-screenshots.md)                                                                             |
| Contributing       | [CONTRIBUTING.md](CONTRIBUTING.md)                                                                                       |
| Release history    | [CHANGELOG.md](CHANGELOG.md)                                                                                             |

## Quick start

Prerequisites:

- Node.js 26+ (project pin in `.nvmrc`)
- npm 11+ (installed with Node 26)

```bash
cp .env.example .env
npm ci
npx playwright install
npm run test:smoke
```

## Demo screenshots

End-to-end journey under automation ([gallery + spec mapping](docs/demo-screenshots.md)):

<figure>
  <img src="docs/assets/demo-login-page.png" alt="SauceDemo login page with username, password, and login button" />
  <figcaption><strong>Login (<code>/</code>)</strong> — Authentication boundary; <code>auth</code> fixture + <code>login-valid.spec.ts</code> (<code>@smoke @critical</code>).</figcaption>
</figure>

<figure>
  <img src="docs/assets/demo-products-page.png" alt="SauceDemo product inventory grid with add-to-cart buttons" />
  <figcaption><strong>Inventory (<code>/inventory.html</code>)</strong> — Catalog and cart entry; <code>products-list-visible</code> and <code>add-product-to-cart</code> smoke specs.</figcaption>
</figure>

<figure>
  <img src="docs/assets/demo-checkout-complete.png" alt="SauceDemo order confirmation with thank-you message" />
  <figcaption><strong>Order confirmation (<code>/checkout-complete.html</code>)</strong> — Purchase path terminus; <code>checkout-happy-path.spec.ts</code> (<code>@smoke @critical</code>).</figcaption>
</figure>

## Useful commands

```bash
# all tests
npm test

# suites
npm run test:smoke
npm run test:regression
npm run test:critical
npm run test:api
npm run test:untagged

# browser-specific projects
npm run test:smoke:chromium
npm run test:smoke:firefox
npm run test:smoke:webkit
npm run test:regression:chromium
npm run test:regression:firefox
npm run test:regression:webkit
npm run test:critical:chromium
npm run test:critical:firefox
npm run test:critical:webkit

# focused quality checks
npm run test:accessibility
npm run test:visual
npm run test:visual:update # refresh the baseline of your platform after an intentional UI change

# static checks
npm run typecheck
npm run lint
npm run format
```

## Reports

Every run's history is public on [Flakemetry](https://akogut.github.io/flakemetry/demo/playwright/suite-health.html): pass rate, durations and the slowest tests, each leading to its trace, rebuilt nightly from the artifacts below.

**Live test-health dashboard (latest `main` run):** [https://akogut.github.io/playwright-ecommerce-framework/](https://akogut.github.io/playwright-ecommerce-framework/) — a self-contained page rebuilt on every merge and once a day, showing suite × browser status, pass-rate trend, and the slowest tests. The **[Flakemetry report](https://akogut.github.io/playwright-ecommerce-framework/flakemetry/)** under `/flakemetry/` has every try of a failed or flaky test with its own error, steps, screenshots and trace, and how the test did in earlier runs. The full **[Allure report](https://akogut.github.io/playwright-ecommerce-framework/allure/)** (with history/trends) lives under `/allure/`.

If Pages is unavailable or you need a specific workflow run, open the [Smoke Run](https://github.com/AKogut/playwright-ecommerce-framework/actions/workflows/pr-review-smoke.yml) workflow, select the run, and download the **`site-bundle`** artifact (dashboard, Flakemetry report and merged Allure HTML). Extract and open `index.html` locally.

```bash
npm run report
npm run report:allure
```

During GitHub Actions runs:

- Playwright HTML report artifacts are uploaded as `playwright-report-<job>-<browser>`.
- Raw Allure results are uploaded as `allure-results-<job>-<browser>`.
- The Flakemetry batch (`flakemetry-<job>-<browser>`) is uploaded on every run, and the Smoke Run also uploads per-job Playwright JSON (`run-json-<job>-<browser>`).
- The Smoke Run publishes the combined dashboard, the Flakemetry report and merged Allure HTML as `site-bundle`; the nightly Regression Run produces a merged `allure-report-bundle` and a `flakemetry-report` of the three browsers.
- The nightly Regression Run posts one message about all three browsers to Discord when the repository secret `FLAKEMETRY_DISCORD_WEBHOOK` is set.
- `test-results-<job>-<browser>` holds the Playwright JSON and, for failed tests, screenshots, videos and traces.
- [Sentra](https://github.com/AKogut/ai-flaky-test-triage) says for each failed or flaky test who owns the fix, in one pull request comment or in the run summary; its report is `triage-report`, and both link to an interactive one. See [Failure triage](docs/ci-pipeline.md#failure-triage).

After merge to `main`, the Smoke Run workflow deploys the dashboard, the Flakemetry report and the Allure report to GitHub Pages (`deploy-pages`). See [CI pipeline diagram](docs/ci-pipeline.md) for the full flow.

## Environment variables

Defined in `.env.example`:

- `BASE_URL`
- `STANDARD_USER_USERNAME`, `STANDARD_USER_PASSWORD`
- `LOCKED_USER_USERNAME`, `LOCKED_USER_PASSWORD`
- `PROBLEM_USER_USERNAME`, `PROBLEM_USER_PASSWORD`
- `PERFORMANCE_USER_USERNAME`, `PERFORMANCE_USER_PASSWORD`
- `SKIP_BASE_URL_HEALTHCHECK`
- `BASE_URL_HEALTHCHECK_RETRIES`
- `BASE_URL_HEALTHCHECK_BACKOFF_MS`
- `GLOBAL_TIMEOUT_MS`
- `TEST_TIMEOUT_MS`
- `EXPECT_TIMEOUT_MS`
- `FLAKEMETRY_ENDPOINT`, `FLAKEMETRY_TOKEN` (optional — enable Flakemetry upload; fail-open when unset)

## License

This project is licensed under the [MIT License](LICENSE).
