'use client';
import { useState } from 'react';
import { ViewSwitcher, ViewSwitcherItem } from '@nim-ui/components';

const views = [
  { value: 'all', label: 'All orders', count: 128, meta: 'All active orders' },
  { value: 'review', label: 'Needs review', count: 12, meta: 'Manual approval' },
  { value: 'delayed', label: 'Delayed', count: 6, meta: 'Breached SLA' },
  { value: 'failed', label: 'Failed', count: 3, meta: 'Payment or sync' },
];

/** Client component because `onSelect` cannot cross the RSC boundary from MDX. */
export function OrderViewsDemo() {
  const [view, setView] = useState('all');

  return (
    <ViewSwitcher aria-label="Order views">
      {views.map(({ value, label, count, meta }) => (
        <ViewSwitcherItem
          key={value}
          value={value}
          selected={view === value}
          count={count}
          meta={meta}
          onSelect={setView}
        >
          {label}
        </ViewSwitcherItem>
      ))}
      <ViewSwitcherItem value="archived" disabled count={0}>
        Archived
      </ViewSwitcherItem>
    </ViewSwitcher>
  );
}
