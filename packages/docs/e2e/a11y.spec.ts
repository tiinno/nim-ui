import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * The half of NIMUI-47 a browser can answer.
 *
 * ## What this is evidence of, and what it is not
 *
 * Every assertion below says a node **exists with the right properties**. Not
 * one of them says anything was **announced**. Live-region behaviour differs
 * between NVDA, JAWS and VoiceOver, is not observable from the accessibility
 * tree, and is why NIMUI-47 was filed as a manual pass and stays open.
 *
 * What this buys is that the manual tester starts from a known-good structure:
 * anything they fail to hear is the reader's behaviour, not markup that was
 * broken before the reader ever saw it.
 *
 * ## Why it cannot be a jsdom test
 *
 * `packages/ui` already asserts the DOM shape of all three of these components,
 * in jsdom, and those tests pass. They cannot reach:
 *
 * - **Computed style.** `sr-only` has to hide a node visually *without* pruning
 *   it from the accessibility tree. `display: none` and `visibility: hidden`
 *   prune; `clip-path` does not. jsdom computes no cascade, so a class name is
 *   all it can check — and the class name is not the property that matters.
 * - **A real layout box.** The 1x1 footprint is what makes the technique safe
 *   next to `gap-*`; jsdom reports every box as zero.
 * - **Node identity across a React state change.** SkeletonGroup's whole
 *   contract is that the live region is the *same node* before and after the
 *   transition. Proving that needs a real reconciliation, which is done here by
 *   stamping the node and re-reading the stamp.
 * - **Focus after an interaction.** SC 4.1.3 exists because a status message
 *   must not move focus.
 *
 * ## Shape of the assertions
 *
 * Invariants with floors, never fixed counts. `12 dots on this page` breaks the
 * moment someone adds an example, and a maintainer edits the number rather than
 * the markup. `every bare dot carries exactly one accessible label, and there
 * are at least three of them` survives an edit and still fails on a regression.
 */

const DOT_PAGE = '/components/data-display/dot/';
const SKELETON_PAGE = '/components/feedback/skeleton/';
const VIEW_SWITCHER_PAGE = '/components/navigation/view-switcher/';

/**
 * Wait until React has attached to a node.
 *
 * Without this the suite races hydration: a click on server-rendered markup
 * lands on an element with no handler, nothing changes, and the assertion after
 * it fails for a reason that has nothing to do with accessibility. React marks
 * every DOM node it owns with a `__reactFiber$…` key, which is the earliest
 * per-element signal available and is checked on the exact node about to be
 * used rather than on a page-wide proxy like `networkidle`.
 */
async function waitForHydration(locator: Locator): Promise<void> {
  await locator.waitFor({ state: 'attached' });
  await expect
    .poll(
      () => locator.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactFiber$'))),
      { message: 'React never attached to this element — the page did not hydrate.', timeout: 15_000 }
    )
    .toBe(true);
}

/** Every `sr-only` node on the page, with the properties that decide the technique. */
async function screenReaderOnlyProbes(page: Page) {
  return page.$$eval('.sr-only', (nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      let hiddenAncestor: string | null = null;
      for (let el: Element | null = node.parentElement; el !== null; el = el.parentElement) {
        if (el.getAttribute('aria-hidden') === 'true') {
          hiddenAncestor = el.tagName.toLowerCase();
          break;
        }
      }
      return {
        text: (node.textContent ?? '').trim(),
        display: style.display,
        visibility: style.visibility,
        clipPath: style.clipPath,
        width: box.width,
        height: box.height,
        hiddenAncestor,
      };
    })
  );
}

// ---------------------------------------------------------------------------
// sr-only — hidden from the eye, present in the tree
// ---------------------------------------------------------------------------

for (const [name, url] of [
  ['the Dot page', DOT_PAGE],
  ['the Skeleton page', SKELETON_PAGE],
] as const) {
  test(`sr-only text stays in the accessibility tree on ${name}`, async ({ page }) => {
    await page.goto(url);
    const probes = await screenReaderOnlyProbes(page);

    expect(
      probes.length,
      'No sr-only nodes were found at all, so every assertion below would pass by measuring ' +
        'nothing. Either the page changed or the export did not render.'
    ).toBeGreaterThanOrEqual(3);

    for (const probe of probes) {
      const where = `sr-only ${JSON.stringify(probe.text)}`;

      // The two properties that would PRUNE the node from the accessibility
      // tree. This is the whole reason the kit hides with clip-path: a reader
      // cannot announce what the browser has removed.
      expect(probe.display, `${where} computes display:none — it is gone from the tree.`).not.toBe('none');
      expect(probe.visibility, `${where} is not visible to assistive tech.`).toBe('visible');
      expect(
        probe.hiddenAncestor,
        `${where} sits inside an aria-hidden <${probe.hiddenAncestor}>, which prunes the whole subtree.`
      ).toBeNull();

      // ...and the property that hides it from the eye, plus the footprint that
      // makes it safe to place next to a gap.
      expect(probe.clipPath, `${where} is not clipped, so it is visible on screen.`).toBe('inset(50%)');
      expect(probe.width, `${where} occupies ${probe.width}px of width.`).toBeLessThanOrEqual(1);
      expect(probe.height, `${where} occupies ${probe.height}px of height.`).toBeLessThanOrEqual(1);
    }
  });
}

// ---------------------------------------------------------------------------
// Dot — one label per dot, and the marker silent
// ---------------------------------------------------------------------------

test('every Dot carries exactly one accessible label', async ({ page }) => {
  await page.goto(DOT_PAGE);

  const dots = await page.$$eval('[data-testid="dot-indicator"]', (markers) =>
    markers.map((marker) => {
      const wrapper = marker.parentElement as HTMLElement;
      const srLabel = wrapper.querySelector(':scope > .sr-only');
      const visibleLabel = wrapper.querySelector(':scope > .truncate');
      const label = (srLabel ?? visibleLabel)?.textContent?.trim() ?? null;
      const wrapperText = (wrapper.textContent ?? '').trim();
      return {
        markerHidden: marker.getAttribute('aria-hidden') === 'true',
        hasSrLabel: srLabel !== null,
        hasVisibleLabel: visibleLabel !== null,
        label,
        occurrences: label !== null && label !== '' ? wrapperText.split(label).length - 1 : 0,
      };
    })
  );

  expect(dots.length, 'No Dot rendered — the page or the preview wrapper changed.').toBeGreaterThanOrEqual(10);

  const bare = dots.filter((dot) => !dot.hasVisibleLabel);
  const labelled = dots.filter((dot) => dot.hasVisibleLabel);

  // Non-vacuity for BOTH shapes. Each half of the contract below is about one
  // of them, so a page that lost either would still go green.
  expect(bare.length, 'The srLabel example is gone, so the bare-dot half is untested.').toBeGreaterThanOrEqual(3);
  expect(labelled.length, 'No visibly-labelled Dot, so the no-double-label half is untested.').toBeGreaterThanOrEqual(8);

  const silentMarker = dots.filter((dot) => !dot.markerHidden);
  expect(
    silentMarker,
    'A Dot marker is exposed to assistive tech. It is a 6px coloured circle carrying no text; ' +
      'exposing it announces an anonymous node before the status it stands for.'
  ).toEqual([]);

  const unlabelled = bare.filter((dot) => dot.label === null || dot.label === '');
  expect(
    unlabelled,
    'A Dot with no visible children and no srLabel. That dot is colour-only: it reaches the ' +
      'accessibility tree as an empty generic span, and its status is unavailable to anyone not ' +
      'looking at it (WCAG 2.2 SC 1.4.1).'
  ).toEqual([]);

  const doubled = labelled.filter((dot) => dot.hasSrLabel);
  expect(
    doubled,
    'A Dot has BOTH a visible label and sr-only text. `srLabel` is documented as ignored when ' +
      'children are present, precisely so the status is never announced twice — this is that ' +
      'gate failing on a real render.'
  ).toEqual([]);

  const repeated = dots.filter((dot) => dot.occurrences !== 1);
  expect(
    repeated.map((dot) => `${JSON.stringify(dot.label)} appears ${dot.occurrences} time(s)`),
    'A Dot label does not appear exactly once in its wrapper text. Twice is a double ' +
      'announcement; zero means the label is not where this check thinks it is.'
  ).toEqual([]);
});

test('a bare Dot exposes its status as text in the accessibility tree', async ({ page }) => {
  await page.goto(DOT_PAGE);

  // The accessibility tree itself, not the DOM: `ariaSnapshot` renders what
  // assistive tech would traverse, so an aria-hidden marker is absent from it
  // by construction and the srLabel text is present only if it survived.
  const bareDots = page.locator(
    'span:has(> [data-testid="dot-indicator"]):not(:has(> .truncate))'
  );
  const count = await bareDots.count();
  expect(count, 'No bare Dot on the page.').toBeGreaterThanOrEqual(3);

  for (let i = 0; i < count; i++) {
    const snapshot = await bareDots.nth(i).ariaSnapshot();
    expect(
      snapshot.trim(),
      'A bare Dot contributes nothing to the accessibility tree. Its status is carried by colour ' +
        'alone for anyone using a screen reader.'
    ).not.toBe('');
  }
});

// ---------------------------------------------------------------------------
// SkeletonGroup — the live region, across a real transition
// ---------------------------------------------------------------------------

test('every SkeletonGroup live region is a sibling of the busy host, never inside it', async ({ page }) => {
  await page.goto(SKELETON_PAGE);

  const regions = await page.$$eval('[role="status"]', (nodes) =>
    nodes.map((node) => ({
      insideBusy: node.closest('[aria-busy]') !== null,
      hasBusySibling: node.parentElement?.querySelector(':scope > [aria-busy]') !== null,
    }))
  );

  expect(regions.length, 'No live region rendered — the demos did not mount.').toBeGreaterThanOrEqual(2);

  const nested = regions.filter((region) => region.insideBusy);
  expect(
    nested,
    'A live region sits INSIDE an aria-busy subtree. aria-busy tells assistive tech to defer ' +
      'announcements for that subtree — which is exactly the window the region exists to ' +
      'announce in, so the announcement is suppressed. This is the one structural regression ' +
      "SkeletonGroup's shape exists to prevent."
  ).toEqual([]);

  const orphaned = regions.filter((region) => !region.hasBusySibling);
  expect(orphaned, 'A live region has no aria-busy sibling, so it is not paired with a content host.').toEqual([]);
});

test('the busy subtree leaks no text while loading', async ({ page }) => {
  await page.goto(SKELETON_PAGE);

  const hosts = await page.$$eval('[aria-busy="true"]', (nodes) =>
    nodes.map((node) => ({
      text: (node.textContent ?? '').trim(),
      descendants: node.querySelectorAll('*').length,
      exposedDescendants: [...node.querySelectorAll('*')].filter(
        (el) => el.getAttribute('aria-hidden') !== 'true'
      ).length,
    }))
  );

  expect(hosts.length, 'Nothing is marked busy, so the demos are not in their loading state.').toBeGreaterThanOrEqual(2);

  for (const host of hosts) {
    expect(host.descendants, 'A busy host is empty, so this measures nothing.').toBeGreaterThan(0);
    expect(
      host.text,
      'A loading skeleton contributes text to the accessibility tree. Placeholders are ' +
        'aria-hidden precisely so a surface built from 2-5 of them stays silent and the group ' +
        'announces once; text here means a reader gets the noise instead.'
    ).toBe('');
  }
});

test('the live region survives the transition as the same node, and never takes focus', async ({ page }) => {
  await page.goto(SKELETON_PAGE);

  const regions = page.locator('[role="status"]');
  const count = await regions.count();
  expect(count, 'No live region to toggle.').toBeGreaterThanOrEqual(2);

  const afterLoading: string[] = [];

  for (let i = 0; i < count; i++) {
    const region = regions.nth(i);
    // The SkeletonGroup root is the region's parent; the demo's toggle is that
    // root's next sibling.
    const toggle = region.locator('xpath=../following-sibling::button[1]');
    await waitForHydration(toggle);

    await expect(region, 'The region does not hold its loading label before the toggle.').toHaveText(
      'Loading operator'
    );

    // Stamp the node. If React replaces it rather than updating it in place,
    // the re-queried element has no stamp and the read below fails — which is
    // the entire contract: the announcement is a text CHANGE in a mounted
    // region, not the insertion of a new one.
    await region.evaluate((el) => {
      (el as HTMLElement & { dataset: DOMStringMap }).dataset.nimIdentityProbe = 'before';
    });

    // Keyboard, not mouse: SC 4.1.3 is about the keyboard user who cannot see
    // the surface change, and a mouse click would prove nothing about where
    // focus lands for them.
    await toggle.focus();
    await page.keyboard.press('Enter');

    await expect(toggle, 'The toggle did not flip, so nothing below was measured mid-transition.').toHaveText(
      'Load again'
    );

    const stampSurvived = await region.evaluate(
      (el) => (el as HTMLElement).dataset.nimIdentityProbe === 'before'
    );
    expect(
      stampSurvived,
      'The live region was REPLACED across the transition, not updated. A region inserted ' +
        'together with its content is announced inconsistently by screen readers; staying mounted ' +
        'and changing text is what makes this a status message.'
    ).toBe(true);

    const focusStayed = await toggle.evaluate((el) => document.activeElement === el);
    expect(
      focusStayed,
      'Focus moved off the toggle when loading finished. A status message must not steal focus ' +
        '(WCAG 2.2 SC 4.1.3) — the keyboard user loses their place for a message they did not ' +
        'ask to be moved to.'
    ).toBe(true);

    afterLoading.push(((await region.textContent()) ?? '').trim());
  }

  // The documented difference between the two demos, and the only way to
  // observe it: unset stays silent so a refetching dashboard does not announce
  // on every poll; set announces completion once.
  expect(
    afterLoading.sort(),
    'The two SkeletonGroup demos no longer differ in their post-load region text. That pair is ' +
      'what documents `loadedLabel`, and it is the scenario NIMUI-47 has to compare by ear.'
  ).toEqual(['', 'Operator loaded']);
});

// ---------------------------------------------------------------------------
// ViewSwitcher — the keys that work are the keys its role promises (NIMUI-105)
// ---------------------------------------------------------------------------

test('ViewSwitcher is exposed as pressed and unpressed buttons, not tabs', async ({ page }) => {
  await page.goto(VIEW_SWITCHER_PAGE);

  await expect(
    page.locator('[aria-label="Order views"]'),
    'The accessibility tree announces something other than a group of toggle buttons. A tab role ' +
      'promises arrow keys and a tabpanel, and this component has neither.'
  ).toMatchAriaSnapshot(`
    - group "Order views":
      - button /All orders/ [pressed]
      - button /Needs review/
      - button /Delayed/
      - button /Failed/
      - button /Archived/ [disabled]
  `);
});

test('the ViewSwitcher example shows every view without scrolling', async ({ page }) => {
  await page.goto(VIEW_SWITCHER_PAGE);

  const hidden = await page
    .locator('[aria-label="Order views"]')
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(hidden, `${hidden}px of the example is cut off at desktop width.`).toBe(0);
});

test('Tab reaches every enabled view, and Enter and Space choose it', async ({ page }) => {
  await page.goto(VIEW_SWITCHER_PAGE);

  const views = page.locator('[aria-label="Order views"]');
  const view = (name: RegExp) => views.getByRole('button', { name });
  const pressed = views.locator('[aria-pressed="true"]');

  await waitForHydration(views.locator('button').first());
  await view(/All orders/).focus();

  await page.keyboard.press('Tab');
  await expect(view(/Needs review/)).toBeFocused();
  await expect(pressed, 'Moving focus alone must not switch the view.').toHaveText(/All orders/);

  await page.keyboard.press('Enter');
  await expect(pressed, 'Enter did not move the selection to the focused view.').toHaveText(/Needs review/);
  await expect(view(/Needs review/), 'Choosing a view moved focus off it.').toBeFocused();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(pressed, 'Space did not move the selection to the focused view.').toHaveText(/Delayed/);

  await page.keyboard.press('Tab');
  await expect(view(/Failed/)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    views.locator(':focus'),
    'Focus did not leave after the last enabled view, so the disabled one took a tab stop.'
  ).toHaveCount(0);
});

for (const how of ['focused with Tab', 'clicked'] as const) {
  test(`a clipped ViewSwitcher view is fully shown when ${how}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(VIEW_SWITCHER_PAGE);

    const bar = page.locator('[aria-label="Order views"]');
    const delayed = bar.getByRole('button', { name: /Delayed/ });
    // Space left between the view and the nearer edge of the bar; negative is clipped.
    const room = () =>
      delayed.evaluate((el) => {
        const view = el.getBoundingClientRect();
        const box = el.parentElement!.getBoundingClientRect();
        return Math.min(view.left - box.left, box.right - view.right);
      });

    await waitForHydration(bar.locator('button').first());
    await bar.scrollIntoViewIfNeeded();
    expect(await room(), 'The view is not clipped at this width, so this test proves nothing.').toBeLessThan(0);
    const pageScroll = await page.evaluate(() => window.scrollY);

    if (how === 'clicked') {
      // By coordinates: locator.click() would scroll the view into place itself.
      const { x, y, height } = (await delayed.boundingBox())!;
      await page.mouse.click(x + 12, y + height / 2);
      await expect(delayed).toHaveAttribute('aria-pressed', 'true');
    } else {
      await bar.getByRole('button', { name: /Needs review/ }).focus();
      await page.keyboard.press('Tab');
      await expect(delayed).toBeFocused();
    }

    // 2px is the focus outline, which the bar clips along with the view.
    await expect.poll(room, 'The view or its focus outline is still cut off.').toBeGreaterThanOrEqual(2);
    expect(await page.evaluate(() => window.scrollY), 'The page moved, not just the bar.').toBe(pageScroll);
  });
}

// ---------------------------------------------------------------------------
// FormField — the message reaches the control, not just the page
// ---------------------------------------------------------------------------

test('a FormField message is the description of its input in the accessibility tree', async ({ page }) => {
  await page.goto('/components/forms/form-field/');

  // Chromium's own tree over CDP. `toHaveAccessibleDescription` would recompute
  // the description in page script, which is what the jsdom tests already do.
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const inputs = nodes
    .filter((node) => node.role?.value === 'textbox')
    .map((node) => ({
      description: node.description?.value,
      invalid: node.properties?.find((property) => property.name === 'invalid')?.value.value,
    }));

  expect(
    inputs,
    'No input is both invalid and described by the error text, so a screen-reader user landing on ' +
      'the field hears neither that it is wrong nor why (WCAG 2.2 SC 3.3.1).'
  ).toContainEqual({ description: 'Please enter a valid email address.', invalid: 'true' });

  expect(inputs, 'The helper text is not the description of its input.').toContainEqual({
    description: 'Must be at least 8 characters with one uppercase letter and one number.',
    invalid: 'false',
  });
});

test('a FormField names and describes controls that are not plain inputs', async ({ page }) => {
  await page.goto('/components/forms/form/');
  // Radix keeps slider thumbs at display: none until hydration has measured them.
  await expect(page.getByRole('slider').first()).toBeVisible();

  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const controls = nodes
    .filter((node) => ['combobox', 'button', 'slider', 'spinbutton'].includes(node.role?.value))
    .map((node) => ({
      role: node.role?.value,
      name: node.name?.value,
      value: node.value?.value,
      description: node.description?.value,
      invalid: node.properties?.find((property) => property.name === 'invalid')?.value.value,
    }));

  for (const expected of [
    { role: 'combobox', name: 'Queue', value: 'Select a queue', description: 'Choose a queue.', invalid: 'true' },
    { role: 'combobox', name: 'Owner', value: 'Select an owner', description: 'Assign an owner.', invalid: 'true' },
    { role: 'combobox', name: 'Teams', value: 'Support, Billing', description: 'Pick one team.', invalid: 'true' },
    { role: 'button', name: 'Due date', description: 'Pick a date Pick a due date.', invalid: 'true' },
    { role: 'button', name: 'Cutoff time', description: '17:00 Choose a time before 16:00.', invalid: 'true' },
    { role: 'slider', name: 'Price Minimum value', description: 'Narrow the price range.', invalid: 'true' },
    { role: 'slider', name: 'Price Maximum value', description: 'Narrow the price range.', invalid: 'true' },
    { role: 'spinbutton', name: 'Seats', description: 'Only 3 seats are left.', invalid: 'true' },
  ]) {
    expect(
      controls,
      `${expected.name} lost its label, its value, its error or its invalid state on the way to its focusable element.`
    ).toContainEqual(expect.objectContaining(expected));
  }
});

test('an aria-label on a Slider names its thumbs', async ({ page }) => {
  await page.goto('/components/forms/slider/');

  for (const name of ['Volume', 'Price Minimum value', 'Price Maximum value']) {
    await expect(page.getByRole('slider', { name, exact: true })).toBeVisible();
  }
});

test('a TimePicker keeps its value whether or not it has a label', async ({ page }) => {
  await page.goto('/components/forms/time-picker/');

  const cdp = await page.context().newCDPSession(page);
  const triggers = async () => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    return nodes
      .filter((node) => node.role?.value === 'button')
      .map((node) => ({ name: node.name?.value, description: node.description?.value ?? '' }));
  };

  // Polled: the description is added on hydration, once the label can be looked up.
  await expect
    .poll(triggers, 'A <label htmlFor> replaced the value and nothing else carries it.')
    .toContainEqual({ name: 'Shift start', description: '09:00' });
  expect(await triggers(), 'An unlabelled trigger lost its value or announces it twice.').toContainEqual({
    name: 'Choose time 17:00',
    description: '',
  });
});
