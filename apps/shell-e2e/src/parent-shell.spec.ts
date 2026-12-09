import { expect, test } from '@playwright/test';

const PARENT_PAGES = [
  ['Dashboard', 'dashboard'],
  ['Academic Progress', 'progress'],
  ['Report Cards', 'reports'],
  ['Assignments & Homework', 'assignments'],
  ['Attendance & Timetable', 'attendance'],
  ['Messages', 'messages'],
  ['Announcements', 'announcements'],
  ['Consents & Safeguarding', 'consents'],
  ['Support & Meetings', 'meetings'],
  ['School Calendar', 'calendar'],
  ['Profile', 'profile'],
  ['Settings', 'settings'],
] as const;

test('parent shell renders child switcher cleanly below header without overlap on desktop and mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent');
  await expect(page).toHaveURL('/parent/dashboard');

  const header = page.locator('#header-area');
  const pageHeader = page.locator('.parent-page-header');
  const switcher = page.locator('.child-switcher-bar');
  await expect(header).toBeVisible();
  await expect(pageHeader).toBeVisible();
  await expect(switcher).toBeVisible();

  const headerBoxDesktop = await header.boundingBox();
  const pageHeaderBoxDesktop = await pageHeader.boundingBox();
  const switcherBoxDesktop = await switcher.boundingBox();
  expect(headerBoxDesktop).not.toBeNull();
  expect(pageHeaderBoxDesktop).not.toBeNull();
  expect(switcherBoxDesktop).not.toBeNull();
  expect(switcherBoxDesktop!.y).toBeGreaterThanOrEqual(
    pageHeaderBoxDesktop!.y + pageHeaderBoxDesktop!.height,
  );
  expect(switcherBoxDesktop!.y).toBeGreaterThanOrEqual(
    headerBoxDesktop!.y + headerBoxDesktop!.height + 8,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  const headerBoxMobile = await header.boundingBox();
  const pageHeaderBoxMobile = await pageHeader.boundingBox();
  const switcherBoxMobile = await switcher.boundingBox();
  expect(headerBoxMobile).not.toBeNull();
  expect(pageHeaderBoxMobile).not.toBeNull();
  expect(switcherBoxMobile).not.toBeNull();
  expect(pageHeaderBoxMobile!.y).toBeGreaterThanOrEqual(
    headerBoxMobile!.y + headerBoxMobile!.height + 8,
  );
  expect(switcherBoxMobile!.y).toBeGreaterThanOrEqual(
    pageHeaderBoxMobile!.y + pageHeaderBoxMobile!.height,
  );
});

test('parent sidebar navigates all pages and linked-child selection persists across reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/dashboard');

  const secondChild = page.getByRole('button', {
    name: /Switch to Chidinma Okafor/i,
  });
  await expect(page.locator('.parent-dashboard')).toContainText(
    'Daniel’s Performance Trend',
  );
  await expect(page.locator('.parent-dashboard')).toContainText(
    'JSS 1 Mathematics Remediation Clinic Consent',
  );

  await secondChild.click();
  await expect(secondChild).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.child-switcher-bar')).toContainText(
    'JSS3B/2023/014',
  );
  await expect(page.locator('.parent-dashboard')).toContainText(
    'Chidinma’s Performance Trend',
  );
  await expect(page.locator('.parent-dashboard')).toContainText(
    'All parental consents for Chidinma are up to date.',
  );

  await page.reload();
  await expect(
    page.getByRole('button', { name: /Switch to Chidinma Okafor/i }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.parent-dashboard')).toContainText(
    'Chidinma’s Performance Trend',
  );

  const navigation = page.getByRole('navigation', {
    name: 'Portal navigation',
  });
  await expect(navigation.getByRole('link')).toHaveCount(PARENT_PAGES.length);

  for (const [label, path] of PARENT_PAGES) {
    await test.step(label, async () => {
      const link = navigation.getByRole('link', { name: label });
      await expect(link).toHaveAttribute('href', `/parent/${path}`);
      await link.click();
      await expect(page).toHaveURL(`/parent/${path}`);
      await expect(
        page.getByRole('heading', { name: label, exact: true }),
      ).toBeVisible();
      await expect(link).toHaveAttribute('aria-current', 'page');
    });
  }
});

test('parent academic progress filters by subject/term and report cards acknowledge receipt', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/progress?subject=mathematics');

  await expect(page.locator('.parent-progress-page')).toContainText(
    'Mathematics Topic Mastery',
  );
  await expect(page.locator('.parent-progress-page')).toContainText(
    'Mixed Operations Word Problems',
  );

  await page.getByRole('tab', { name: /All Subjects/i }).click();
  await expect(page).toHaveURL('/parent/progress');
  await expect(page.locator('.parent-progress-page')).toContainText(
    'Subject Mastery Breakdown',
  );

  await page.goto('/parent/reports');
  await expect(page.locator('.report-sheet')).toContainText(
    'Daniel Okafor — Term 2 Report Card',
  );
  const ackButton = page.getByRole('button', { name: 'Acknowledge Receipt' });
  await ackButton.click();
  await expect(
    page.getByRole('button', { name: 'Receipt Acknowledged' }),
  ).toBeDisabled();

  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Receipt Acknowledged' }),
  ).toBeDisabled();
});

test('parent assignments filters tasks, opens deep-linked taskId, and persists home review', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/assignments?taskId=tsk-002-1');

  const detail = page.locator('.detail-column');
  await expect(detail).toContainText('Fractions & Word Problems Worksheet');

  const reviewBtn = page.getByRole('button', { name: 'Mark Reviewed' });
  await reviewBtn.click();
  await expect(
    page.getByRole('button', { name: 'Reviewed at Home', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Reviewed at Home', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('tab', { name: /Overdue/i }).click();
  await expect(page.locator('.tasks-column')).toContainText(
    'Spreadsheet Formula Practice',
  );
  await expect(detail).toContainText('Spreadsheet Formula Practice');
});

test('parent attendance filters logs/timetable and persists planned absence notices', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/attendance');

  await expect(page.locator('.parent-attendance-page')).toContainText('88%');
  await page.getByRole('tab', { name: /Absent/i }).click();
  await expect(page.locator('#attendance-logs-panel li')).toHaveCount(2);

  await page.getByRole('tab', { name: 'Wed', exact: true }).click();
  await expect(page.locator('#timetable-panel')).toContainText(
    'Digital Literacy',
  );

  await page
    .getByLabel('Details for Class Teacher')
    .fill('Morning eye clinic appointment at 9 AM');
  await page.getByRole('button', { name: 'Save Absence Notice' }).click();
  await expect(page.locator('.saved-notices')).toContainText(
    'Morning eye clinic appointment at 9 AM',
  );

  await page.reload();
  await expect(page.locator('.saved-notices')).toContainText(
    'Morning eye clinic appointment at 9 AM',
  );
});

test('parent messages sends local replies and announcements filter circulars', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/messages');

  await expect(page.locator('.threads-column')).toContainText(
    'Mrs. Fatima Yusuf',
  );
  await page.getByRole('button', { name: 'Mark as read' }).click();
  await expect(page.locator('.chat-column')).toContainText('Up to date');

  await page
    .getByLabel('Message to teacher or school admin')
    .fill('Thank you, we will review the worksheet checklist tonight.');
  await page.getByRole('button', { name: 'Save local reply' }).click();
  await expect(page.locator('school-hub-chat-panel')).toContainText(
    'Thank you, we will review the worksheet checklist tonight.',
  );

  await page.reload();
  await expect(page.locator('school-hub-chat-panel')).toContainText(
    'Thank you, we will review the worksheet checklist tonight.',
  );

  await page.goto('/parent/announcements');
  await expect(page.locator('.notices-column')).toContainText(
    'JSS 1 Mathematics Remediation Clinic Consent',
  );
  await page.getByRole('button', { name: /Mark all read/i }).click();
  await page.getByRole('tab', { name: /Events/i }).click();
  await expect(page.locator('.notices-column .notice-card')).toHaveCount(1);
  await expect(page.locator('.reader-column')).toContainText(
    'PTA General Meeting Announcement',
  );
});

test('parent consents updates permissions and saves safeguarding concern notes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/consents');

  await expect(page.locator('.consents-list')).toContainText(
    'JSS 1 Mathematics Remediation Clinic Consent',
  );
  await page.getByRole('button', { name: 'Read Full Terms' }).first().click();
  await expect(page.locator('.consent-terms')).toContainText(
    'supervised dismissal at 4:00 PM',
  );

  await page.getByRole('button', { name: 'Grant Consent' }).first().click();
  await expect(page.locator('.consent-notice')).toContainText(
    'Consent preference saved on this device',
  );

  await page
    .getByLabel('Concern Details')
    .fill('Confirming bus stop supervision details for Thursday pickup.');
  await page.getByRole('button', { name: 'Save Concern Note' }).click();
  await expect(page.locator('.saved-concerns')).toContainText(
    'Confirming bus stop supervision details for Thursday pickup.',
  );

  await page.reload();
  await expect(page.locator('.saved-concerns')).toContainText(
    'Confirming bus stop supervision details for Thursday pickup.',
  );
  await expect(page.getByRole('tab', { name: /Pending/i })).toContainText('0');
});

test('parent meetings confirms attendance, reviews support plans, and saves meeting requests', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/meetings');

  await expect(page.locator('.meetings-list')).toContainText(
    'Maths Support Check-In',
  );
  await page.getByRole('button', { name: 'View Agenda' }).first().click();
  await expect(page.locator('.meeting-agenda')).toContainText(
    'Mathematics remediation plan',
  );

  await page.getByRole('button', { name: 'Confirm Attendance' }).click();
  await expect(page.locator('.meeting-notice')).toContainText(
    'Attendance confirmed on this device.',
  );

  await page
    .getByRole('button', { name: 'Mark Plan Reviewed' })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: 'Plan Reviewed at Home', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');

  await page
    .getByLabel('Discussion Notes')
    .fill('Would appreciate checking Daniel’s timed fractions homework.');
  await page.getByRole('button', { name: 'Save Meeting Request' }).click();
  await expect(page.locator('.saved-requests')).toContainText(
    'Would appreciate checking Daniel’s timed fractions homework.',
  );

  await page.reload();
  await expect(page.locator('.saved-requests')).toContainText(
    'Would appreciate checking Daniel’s timed fractions homework.',
  );
  await expect(
    page.getByRole('button', { name: 'Plan Reviewed at Home', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('parent calendar filters months/dates and saves personal reminders locally', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/parent/calendar');

  await expect(page.locator('.events-list')).toContainText(
    'PTA General Meeting — Term 3',
  );
  await page.getByRole('button', { name: 'Jun 2025' }).click();
  await expect(page.locator('.events-list')).toContainText(
    'Democracy Day & Term 3 Mid-Term Break',
  );

  await page.getByRole('button', { name: 'May 2025' }).click();
  await page
    .getByLabel('Reminder Title')
    .fill('Bring mathematical set for assessments');
  await page
    .getByLabel('Notes (Optional)')
    .fill('Verify ruler and protractor are packed.');
  await page.getByRole('button', { name: 'Save Personal Reminder' }).click();

  await expect(page.locator('.personal-events-block')).toContainText(
    'Bring mathematical set for assessments',
  );

  await page.reload();
  await expect(page.locator('.personal-events-block')).toContainText(
    'Bring mathematical set for assessments',
  );
});
