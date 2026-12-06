type CheckoutStep = 'checkout-information' | 'checkout-overview' | 'checkout-complete';

export type A11yPage = 'inventory' | 'cart' | CheckoutStep;

type BrowserName = 'chromium' | 'firefox' | 'webkit';

type KnownA11yViolation = {
  reason: string;
  browsers?: BrowserName[];
};

type A11yRegistry = Partial<Record<A11yPage, Record<string, KnownA11yViolation>>>;

export const KNOWN_A11Y_VIOLATIONS: A11yRegistry = {};

export const knownA11yViolation = (
  page: A11yPage,
  rule: string,
  browserName: BrowserName,
): string | undefined => {
  const violation = KNOWN_A11Y_VIOLATIONS[page]?.[rule];
  if (!violation || (violation.browsers && !violation.browsers.includes(browserName))) {
    return undefined;
  }

  return violation.reason;
};
