import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';

type AxeViolation = Awaited<ReturnType<AxeBuilder['analyze']>>['violations'][number];

type ScanOptions = {
  include?: string;
};

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export const scanForBlockingViolations = async (
  page: Page,
  testInfo: TestInfo,
  { include }: ScanOptions = {},
): Promise<AxeViolation[]> => {
  const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  if (include) {
    builder.include(include);
  }

  const { violations } = await builder.analyze();
  const blockingViolations = violations.filter(
    ({ impact }) => impact === 'critical' || impact === 'serious',
  );

  await testInfo.attach('axe-blocking-violations', {
    body: JSON.stringify(blockingViolations, null, 2),
    contentType: 'application/json',
  });

  return blockingViolations;
};

const describeViolation = ({ id, impact, help, nodes }: AxeViolation): string => {
  const firstNode = nodes[0]?.target.join(' ') ?? 'none';
  return `${id} (${impact}): ${help} [${nodes.length} nodes, first: ${firstNode}]`;
};

export const describeViolations = (violations: AxeViolation[]): string =>
  violations.map((violation) => describeViolation(violation)).join('\n');
