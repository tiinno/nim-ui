import type { ReactNode } from 'react';
import Link from 'next/link';
import registry from '@nim-ui/components/registry';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { BackofficeOperationsTemplateDemo } from '@/components/demos/BackofficeOperationsTemplateDemo';
import { nimInkDarkTheme, nimInkLightTheme } from '@/lib/nim-ink-theme';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  BarChart,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  CTA,
  Checkbox,
  FormField,
  Input,
  Kbd,
  KbdGroup,
  Meter,
  NumberInput,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PriceTag,
  Progress,
  QuantitySelector,
  Snippet,
  StatusPill,
  Stepper,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/nim';

interface Category {
  slug: string;
  name: string;
  /** Docs page of the component the specimen shows */
  page: string;
  span: string;
  specimen: ReactNode;
}

const categories: Category[] = [
  {
    slug: 'data-display',
    name: 'Data Display',
    page: 'bar-chart',
    span: 'sm:col-span-2 lg:col-span-3',
    specimen: (
      <BarChart
        className="w-full"
        label="Orders cleared per day"
        height={132}
        tone="steel"
        showValues
        data={[
          { label: 'Mon', value: 182 },
          { label: 'Tue', value: 214 },
          { label: 'Wed', value: 167 },
          { label: 'Thu', value: 239 },
          { label: 'Fri', value: 261, tone: 'ink' },
          { label: 'Sat', value: 118 },
          { label: 'Sun', value: 74 },
        ]}
      />
    ),
  },
  {
    slug: 'forms',
    name: 'Forms',
    page: 'form-field',
    span: 'sm:col-span-2 lg:col-span-3',
    specimen: (
      <div className="flex w-full flex-col gap-6">
        <Stepper
          currentStep={1}
          steps={[{ label: 'Details' }, { label: 'Routing' }, { label: 'Review' }]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Warehouse" name="home-warehouse">
            <Input defaultValue="BKK-02" />
          </FormField>
          <FormField label="Cartons" name="home-cartons">
            <NumberInput defaultValue={14} />
          </FormField>
        </div>
      </div>
    ),
  },
  {
    slug: 'primitives',
    name: 'Primitives',
    page: 'button',
    span: 'lg:col-span-2',
    specimen: (
      <div className="flex flex-col items-center gap-5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="sm">Approve</Button>
          <Button size="sm" variant="outline">
            Hold
          </Button>
          <Button size="sm" variant="ghost">
            Skip
          </Button>
        </div>
        <div className="flex items-center gap-5">
          <Switch defaultChecked aria-label="Auto-assign" />
          <Checkbox defaultChecked aria-label="Notify owner" />
          <KbdGroup aria-label="Command K">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </div>
      </div>
    ),
  },
  {
    slug: 'feedback',
    name: 'Feedback',
    page: 'alert',
    span: 'lg:col-span-2',
    specimen: (
      <div className="flex w-full flex-col gap-4">
        <Alert variant="success">
          <AlertTitle>Batch released</AlertTitle>
          <AlertDescription>14 orders sent to picking.</AlertDescription>
        </Alert>
        <Progress value={64} size="sm" aria-label="Import progress" />
      </div>
    ),
  },
  {
    slug: 'commerce',
    name: 'Commerce',
    page: 'price-tag',
    span: 'lg:col-span-2',
    specimen: (
      <div className="flex flex-col items-center gap-5">
        <PriceTag price="฿1,290" originalPrice="฿1,590" size="lg" />
        <QuantitySelector value={2} min={1} max={10} />
      </div>
    ),
  },
  {
    slug: 'layout',
    name: 'Layout',
    page: 'tabs',
    span: 'lg:col-span-2',
    specimen: (
      <Tabs defaultValue="items" className="w-full">
        <TabsList>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>
        <TabsContent value="items">
          <div className="rounded-md border border-neutral-200 p-3 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
            4 lines, 14 cartons, one split shipment.
          </div>
        </TabsContent>
      </Tabs>
    ),
  },
  {
    slug: 'navigation',
    name: 'Navigation',
    page: 'breadcrumb',
    span: 'lg:col-span-2',
    specimen: (
      <div className="flex flex-col items-center gap-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Orders</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">BKK-02</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>ORD-4821</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    ),
  },
  {
    slug: 'landing',
    name: 'Landing',
    page: 'cta-section',
    span: 'lg:col-span-2',
    specimen: (
      <CTA
        className="w-full [zoom:0.6]"
        title="Start with one queue"
        description="Add the rest when your team is ready."
        buttonText="Create workspace"
      />
    ),
  },
];

const principles = [
  {
    title: 'Accessible by default',
    body: 'Semantic markup, screen-reader text, and a visible focus indicator ship with the components. Focus contrast is measured in light and dark.',
    href: '/guides/accessibility/',
    link: 'Accessibility guide',
  },
  {
    title: 'Themed by tokens',
    body: 'Color, radius, and elevation are CSS variables on Tailwind v4, and components pair each shade with its dark counterpart.',
    href: '/guides/theming/',
    link: 'Theming guide',
  },
  {
    title: 'Typed to the edges',
    body: 'Strict TypeScript throughout. Variants are inferred, and the documented options are tested against the code.',
    href: '/guides/best-practices/',
    link: 'Best practices',
  },
];

const example = `import { Meter, StatusPill } from '@nim-ui/components';

export function QueueHeader() {
  return (
    <header className="space-y-3">
      <StatusPill status="warning">17 waiting</StatusPill>
      <Meter value={78} label="Queue capacity" showValue />
    </header>
  );
}`;

const textLink =
  'font-semibold text-fd-foreground underline decoration-fd-border underline-offset-4 transition-colors hover:decoration-fd-foreground';

export default function HomePage() {
  return (
    <div className="fd-home mx-auto w-full max-w-[1280px] px-6 lg:px-10">
      {/* ───────── Hero ───────── */}
      <section className="pt-16 md:pt-20">
        <h1 className="max-w-5xl text-balance text-4xl leading-[1.06] text-fd-foreground md:text-6xl">
          Backoffice interfaces,{' '}
          <em className="font-display italic text-fd-primary">quietly</em> refined.
        </h1>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-lg leading-relaxed text-fd-muted-foreground">
            An accessible React component library for dashboards, backoffice workflows, and commerce
            operations.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/getting-started/installation/"
              className="inline-flex items-center rounded-md bg-fd-foreground px-5 py-2.5 text-sm font-semibold text-fd-background transition-opacity hover:opacity-90"
            >
              Get started
            </Link>
            <Link href="/components/primitives/button/" className={`text-sm ${textLink}`}>
              Browse components
            </Link>
          </div>
        </div>

        {/* A picture of the kit, not a working screen: `inert` keeps its two dozen
            demo controls out of the tab order and the accessibility tree. */}
        <figure className="mt-12">
          <div
            inert
            className="not-prose overflow-hidden rounded-md border border-fd-border shadow-panel max-lg:max-h-[36rem] max-lg:mask-b-from-75%"
          >
            <BackofficeOperationsTemplateDemo />
          </div>
          <figcaption className="mt-4 text-sm text-fd-muted-foreground">
            An order review workspace composed from kit components.{' '}
            <Link href="/patterns/backoffice-operations-template/" className={textLink}>
              See how it is composed
            </Link>
          </figcaption>
        </figure>
      </section>

      {/* ───────── Categories ───────── */}
      <section className="pt-24">
        <h2 className="text-3xl text-fd-foreground">91 components in eight categories</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((category) => {
            const names = registry.components
              .filter((component) => component.category === category.slug)
              .map((component) => component.name);
            return (
              <li
                key={category.slug}
                className={`relative flex flex-col overflow-hidden rounded-md border border-fd-border bg-fd-background transition-shadow hover:shadow-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fd-ring ${category.span}`}
              >
                <div
                  inert
                  className="not-prose preview-canvas flex min-h-44 sm:min-h-52 flex-1 items-center justify-center bg-white p-6 dark:bg-neutral-950"
                >
                  {category.specimen}
                </div>
                <div className="border-t border-fd-border px-5 py-4">
                  <h3 className="font-semibold text-fd-foreground">
                    <Link
                      href={`/components/${category.slug}/${category.page}/`}
                      className="outline-none after:absolute after:inset-0"
                    >
                      {category.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-pretty text-sm leading-relaxed text-fd-muted-foreground">
                    {names.slice(0, 3).join(', ')}
                    {names.length > 3 && `, ${names.length - 3} more`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ───────── Use it ───────── */}
      <section className="grid gap-12 py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-3xl text-fd-foreground">Built for operators</h2>
          <dl className="mt-8 space-y-8">
            {principles.map((principle) => (
              <div key={principle.title}>
                <dt className="font-semibold text-fd-foreground">{principle.title}</dt>
                <dd className="mt-1.5 max-w-md leading-relaxed text-fd-muted-foreground">
                  {principle.body}{' '}
                  <Link href={principle.href} className={textLink}>
                    {principle.link}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Snippet prefix="$" text="pnpm add @nim-ui/components" />
          <ServerCodeBlock
            lang="tsx"
            code={example}
            themes={{ light: nimInkLightTheme, dark: nimInkDarkTheme }}
          />
          <div className="not-prose space-y-3 rounded-md border border-fd-border bg-white p-5 dark:bg-neutral-950">
            <StatusPill status="warning">17 waiting</StatusPill>
            <Meter value={78} label="Queue capacity" showValue />
          </div>
        </div>
      </section>
    </div>
  );
}
