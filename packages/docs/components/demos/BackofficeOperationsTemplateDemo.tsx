'use client';
import type { ReactNode } from 'react';
import {
  AdminShell,
  AdminShellBody,
  AdminShellHeader,
  AdminShellMain,
  AdminShellPanel,
  AdminShellSidebar,
  BulkActionBar,
  BulkActionBarActions,
  BulkActionBarClear,
  BulkActionBarSelection,
  Button,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  DataToolbar,
  DataToolbarActions,
  DataToolbarFilters,
  DataToolbarMeta,
  DataToolbarSearch,
  FilterSummary,
  FilterSummaryClear,
  FilterSummaryItem,
  FilterSummaryList,
  Input,
  MetricCard,
  MetricCardDelta,
  MetricCardDescription,
  MetricCardHeader,
  MetricCardLabel,
  MetricCardValue,
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderTitle,
  RecordInspector,
  RecordInspectorBody,
  RecordInspectorDescription,
  RecordInspectorFooter,
  RecordInspectorHeader,
  RecordInspectorHeading,
  RecordInspectorMetadata,
  RecordInspectorMetadataItem,
  RecordInspectorMetadataLabel,
  RecordInspectorMetadataValue,
  RecordInspectorSection,
  RecordInspectorSectionDescription,
  RecordInspectorSectionHeader,
  RecordInspectorSectionTitle,
  RecordInspectorStatus,
  RecordInspectorTitle,
  SidebarNav,
  SidebarNavFooter,
  SidebarNavItem,
  SidebarNavList,
  SidebarNavSection,
  SidebarNavSectionTitle,
  StatusPill,
  ViewSwitcher,
  ViewSwitcherActions,
  ViewSwitcherItem,
} from '@nim-ui/components';

const orders = [
  { id: 'ORD-4821', customer: 'Northwind Supply', channel: 'B2B portal', issue: 'Address', tone: 'warning', eta: '16:30' },
  { id: 'ORD-4819', customer: 'Atlas Retail', channel: 'EDI', issue: 'Payment hold', tone: 'blocked', eta: '17:10' },
  { id: 'ORD-4815', customer: 'Metro Goods', channel: 'Marketplace', issue: 'Address', tone: 'warning', eta: '18:00' },
  { id: 'ORD-4809', customer: 'Lanna Coffee', channel: 'B2B portal', issue: 'Low stock', tone: 'failed', eta: '18:20' },
  { id: 'ORD-4802', customer: 'Harbor Foods', channel: 'EDI', issue: 'Repicking', tone: 'processing', eta: '19:05' },
] as const;

const selectedIds: readonly string[] = ['ORD-4821', 'ORD-4819', 'ORD-4815'];

const filters = [
  { label: 'Queue', value: 'Needs review' },
  { label: 'Warehouse', value: 'BKK-02' },
  { label: 'SLA', value: '< 4h' },
] as const;

const noop = () => undefined;

/** Outline glyphs from Lucide (ISC), inlined: the kit ships no icon set. */
function NavIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      {children}
    </svg>
  );
}

const ordersIcon = (
  <NavIcon>
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4" />
    <path d="M12 16h4" />
    <path d="M8 11h.01" />
    <path d="M8 16h.01" />
  </NavIcon>
);

const inventoryIcon = (
  <NavIcon>
    <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
    <path d="M12 22V12" />
    <polyline points="3.29 7 12 12 20.71 7" />
    <path d="m7.5 4.27 9 5.15" />
  </NavIcon>
);

const shipmentsIcon = (
  <NavIcon>
    <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
    <path d="M15 18H9" />
    <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
    <circle cx="17" cy="18" r="2" />
    <circle cx="7" cy="18" r="2" />
  </NavIcon>
);

const auditIcon = (
  <NavIcon>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </NavIcon>
);

const reportsIcon = (
  <NavIcon>
    <path d="M3 3v16a2 2 0 0 0 2 2h16" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </NavIcon>
);

/**
 * The layout answers to the width it is given, not to the viewport: the same
 * demo renders in a docs column and across the home page, and a viewport
 * breakpoint cannot tell those apart.
 */
export function BackofficeOperationsTemplateDemo() {
  return (
    <div className="@container">
      <AdminShell density="compact" className="min-h-0 overflow-hidden">
        <AdminShellBody className="min-h-0">
          <AdminShellSidebar
            sticky={false}
            aria-label="Operations navigation"
            className="lg:hidden @5xl:flex"
          >
            <div className="flex min-h-(--admin-shell-topbar) flex-col justify-center border-b border-neutral-200 px-5 dark:border-neutral-800">
              <p className="text-sm font-semibold text-neutral-950 dark:text-neutral-50">Nim Ops</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Fulfillment control</p>
            </div>
            <SidebarNav aria-label="Primary">
              <SidebarNavSection>
                <SidebarNavSectionTitle>Operate</SidebarNavSectionTitle>
                <SidebarNavList>
                  <SidebarNavItem href="#" active icon={ordersIcon} badge="17">
                    Orders
                  </SidebarNavItem>
                  <SidebarNavItem href="#" icon={inventoryIcon}>
                    Inventory
                  </SidebarNavItem>
                  <SidebarNavItem href="#" icon={shipmentsIcon}>
                    Shipments
                  </SidebarNavItem>
                </SidebarNavList>
              </SidebarNavSection>
              <SidebarNavSection>
                <SidebarNavSectionTitle>Observe</SidebarNavSectionTitle>
                <SidebarNavList>
                  <SidebarNavItem href="#" icon={auditIcon}>
                    Audit log
                  </SidebarNavItem>
                  <SidebarNavItem href="#" icon={reportsIcon}>
                    Reports
                  </SidebarNavItem>
                </SidebarNavList>
              </SidebarNavSection>
            </SidebarNav>
            <SidebarNavFooter>
              <p className="px-2 text-xs text-neutral-500 dark:text-neutral-400">Shift lead: Bangkok AM</p>
            </SidebarNavFooter>
          </AdminShellSidebar>

          <AdminShellPanel>
            <AdminShellHeader>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-50">
                  Operations workspace
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  Orders, inventory, and shipment risk
                </p>
              </div>
              <Button variant="ghost" size="sm" className="hidden @md:inline-flex">
                Export
              </Button>
              <Button variant="outline" size="sm">
                Create order
              </Button>
            </AdminShellHeader>

            <AdminShellMain className="@container space-y-5">
              <PageHeader>
                <div className="space-y-1.5">
                  <PageHeaderMeta>Exception command center</PageHeaderMeta>
                  <PageHeaderTitle>Order review queue</PageHeaderTitle>
                  <PageHeaderDescription>
                    Monitor at-risk fulfillment, switch queues, and resolve the selected order from one surface.
                  </PageHeaderDescription>
                </div>
                <PageHeaderActions aria-label="Queue actions">
                  <Button variant="outline" size="sm">
                    Assign shift
                  </Button>
                </PageHeaderActions>
              </PageHeader>

              <div className="grid gap-3 @min-[40rem]:grid-cols-3">
                <MetricCard tone="warning" density="compact" aria-label="Review queue metric">
                  <MetricCardHeader>
                    <MetricCardLabel>Needs review</MetricCardLabel>
                    <MetricCardDelta>+5</MetricCardDelta>
                  </MetricCardHeader>
                  <MetricCardValue>17</MetricCardValue>
                  <MetricCardDescription>SLA risk within 4 hours</MetricCardDescription>
                </MetricCard>
                <MetricCard tone="success" density="compact" aria-label="On time rate metric">
                  <MetricCardHeader>
                    <MetricCardLabel>On-time rate</MetricCardLabel>
                    <MetricCardDelta>+1.8%</MetricCardDelta>
                  </MetricCardHeader>
                  <MetricCardValue>96.4%</MetricCardValue>
                  <MetricCardDescription>Rolling 7 days, target 95%</MetricCardDescription>
                </MetricCard>
                <MetricCard tone="info" density="compact" aria-label="Warehouse load metric">
                  <MetricCardHeader>
                    <MetricCardLabel>Warehouse load</MetricCardLabel>
                    <MetricCardDelta tone="neutral">BKK-02</MetricCardDelta>
                  </MetricCardHeader>
                  <MetricCardValue>82%</MetricCardValue>
                  <MetricCardDescription>3 lanes active, 12 blockers</MetricCardDescription>
                </MetricCard>
              </div>

              <div className="space-y-3">
                <div className="flex min-w-0 items-center gap-3">
                  <ViewSwitcher aria-label="Order queues" density="compact">
                    <ViewSwitcherItem value="review" selected count={17}>
                      Needs review
                    </ViewSwitcherItem>
                    <ViewSwitcherItem value="delayed" count={6}>
                      Delayed
                    </ViewSwitcherItem>
                    <ViewSwitcherItem value="failed" count={3}>
                      Failed
                    </ViewSwitcherItem>
                    <ViewSwitcherItem value="all" count={184}>
                      All
                    </ViewSwitcherItem>
                  </ViewSwitcher>
                  <ViewSwitcherActions aria-label="Saved view actions" className="hidden @md:flex">
                    <Button variant="ghost" size="sm">
                      Save view
                    </Button>
                  </ViewSwitcherActions>
                </div>

                <DataToolbar
                  aria-label="Order table controls"
                  className="flex-row flex-wrap items-center border-b-0 pb-0"
                >
                  <DataToolbarSearch className="basis-64">
                    <Input className="w-full max-w-72" aria-label="Search orders" placeholder="Search orders" />
                    <DataToolbarMeta className="shrink-0 whitespace-nowrap">17 orders</DataToolbarMeta>
                  </DataToolbarSearch>
                  <DataToolbarFilters aria-label="Order filters">
                    <Button variant="outline" size="sm">
                      High risk
                    </Button>
                    <Button variant="outline" size="sm">
                      My shift
                    </Button>
                  </DataToolbarFilters>
                  <DataToolbarActions aria-label="Order table actions">
                    <Button variant="outline" size="sm">
                      Columns
                    </Button>
                  </DataToolbarActions>
                </DataToolbar>

                <FilterSummary aria-label="Active order filters">
                  <FilterSummaryList>
                    {filters.map((filter) => (
                      <FilterSummaryItem
                        key={filter.label}
                        label={filter.label}
                        value={filter.value}
                        onRemove={noop}
                      />
                    ))}
                  </FilterSummaryList>
                  <FilterSummaryClear onClear={noop} />
                </FilterSummary>
              </div>

              <div className="grid min-w-0 items-start gap-4 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
                <div className="min-w-0 space-y-3">
                  <div className="min-w-0 overflow-hidden rounded-md border border-neutral-200 bg-white shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
                    <DataTable>
                      <DataTableHeader>
                        <DataTableRow>
                          <DataTableHead>Order</DataTableHead>
                          <DataTableHead>Customer</DataTableHead>
                          <DataTableHead>Issue</DataTableHead>
                          <DataTableHead>ETA</DataTableHead>
                        </DataTableRow>
                      </DataTableHeader>
                      <DataTableBody>
                        {orders.map((order) => (
                          <DataTableRow
                            key={order.id}
                            data-state={selectedIds.includes(order.id) ? 'selected' : undefined}
                          >
                            <DataTableCell className="font-medium whitespace-nowrap">{order.id}</DataTableCell>
                            <DataTableCell className="whitespace-nowrap">
                              <p className="font-medium">{order.customer}</p>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">{order.channel}</p>
                            </DataTableCell>
                            <DataTableCell>
                              <StatusPill
                                status={order.tone}
                                size="sm"
                                pulse={order.tone === 'processing'}
                                className="whitespace-nowrap"
                              >
                                {order.issue}
                              </StatusPill>
                            </DataTableCell>
                            <DataTableCell>{order.eta}</DataTableCell>
                          </DataTableRow>
                        ))}
                      </DataTableBody>
                    </DataTable>
                  </div>

                  <BulkActionBar aria-label="Selected order actions" className="flex-row flex-wrap items-center">
                    <BulkActionBarSelection count={selectedIds.length} label="selected" />
                    <BulkActionBarActions aria-label="Bulk actions" className="ml-auto">
                      <BulkActionBarClear onClear={noop}>Clear</BulkActionBarClear>
                      <Button variant="outline" size="sm">
                        Assign
                      </Button>
                      <Button size="sm">Approve</Button>
                    </BulkActionBarActions>
                  </BulkActionBar>
                </div>

                <RecordInspector aria-labelledby="selected-order-title" density="compact">
                  <RecordInspectorHeader>
                    <RecordInspectorHeading>
                      <RecordInspectorTitle id="selected-order-title">ORD-4821</RecordInspectorTitle>
                      <RecordInspectorDescription>Northwind Supply, B2B portal</RecordInspectorDescription>
                    </RecordInspectorHeading>
                    <RecordInspectorStatus>
                      <StatusPill status="warning" size="sm">
                        Review
                      </StatusPill>
                    </RecordInspectorStatus>
                  </RecordInspectorHeader>
                  <RecordInspectorBody>
                    <RecordInspectorSection>
                      <RecordInspectorSectionHeader>
                        <RecordInspectorSectionTitle>Fulfillment decision</RecordInspectorSectionTitle>
                        <RecordInspectorSectionDescription>
                          Address mismatch requires manual approval before pick release.
                        </RecordInspectorSectionDescription>
                      </RecordInspectorSectionHeader>
                      <RecordInspectorMetadata columns={2}>
                        <RecordInspectorMetadataItem>
                          <RecordInspectorMetadataLabel>Risk</RecordInspectorMetadataLabel>
                          <RecordInspectorMetadataValue>High</RecordInspectorMetadataValue>
                        </RecordInspectorMetadataItem>
                        <RecordInspectorMetadataItem>
                          <RecordInspectorMetadataLabel>Owner</RecordInspectorMetadataLabel>
                          <RecordInspectorMetadataValue>Mina</RecordInspectorMetadataValue>
                        </RecordInspectorMetadataItem>
                        <RecordInspectorMetadataItem>
                          <RecordInspectorMetadataLabel>Warehouse</RecordInspectorMetadataLabel>
                          <RecordInspectorMetadataValue>BKK-02</RecordInspectorMetadataValue>
                        </RecordInspectorMetadataItem>
                        <RecordInspectorMetadataItem>
                          <RecordInspectorMetadataLabel>ETA</RecordInspectorMetadataLabel>
                          <RecordInspectorMetadataValue>Today 16:30</RecordInspectorMetadataValue>
                        </RecordInspectorMetadataItem>
                      </RecordInspectorMetadata>
                    </RecordInspectorSection>
                    <RecordInspectorSection>
                      <RecordInspectorSectionHeader>
                        <RecordInspectorSectionTitle>Latest activity</RecordInspectorSectionTitle>
                      </RecordInspectorSectionHeader>
                      <ol className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
                        <li>Address warning raised by risk rules.</li>
                        <li>Inventory reserved in lane 3.</li>
                      </ol>
                    </RecordInspectorSection>
                  </RecordInspectorBody>
                  <RecordInspectorFooter>
                    <Button variant="outline" size="sm">
                      Escalate
                    </Button>
                    <Button size="sm">Approve release</Button>
                  </RecordInspectorFooter>
                </RecordInspector>
              </div>
            </AdminShellMain>
          </AdminShellPanel>
        </AdminShellBody>
      </AdminShell>
    </div>
  );
}
