<div align="center">

# Nim UI

**Quiet, accessible React UI kit for dashboards, backoffice, and commerce operations**

Built with React 19 + TypeScript + Tailwind CSS v4

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9+-3178c6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2+-61dafb.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg)](https://tailwindcss.com/)

[Documentation](https://nim-ui.tiinno.com) &bull; [Components](https://nim-ui.tiinno.com/components/primitives/button/) &bull; [Design System](https://nim-ui.tiinno.com/design-system/colors/)

</div>

---

## Features

- **91 Components** across 8 categories: Primitives, Layout, Data Display, Commerce, Landing, Feedback, Forms, Navigation
- **Fully Typed** with TypeScript 5.9+ strict mode
- **Accessible** following WCAG 2.1 AA, keyboard navigation, screen reader support
- **Dark Mode** built-in with Tailwind `dark:` variants
- **Tree-shakeable** import only what you use
- **Radix UI** primitives for robust accessibility
- **CVA** (class-variance-authority) for consistent variant patterns

## Quick Start

```bash
# Install
pnpm add @nim-ui/components
pnpm add -D tailwindcss @tailwindcss/postcss
```

```js
// postcss.config.js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

```css
/* src/index.css */
@import 'tailwindcss';
@import '@nim-ui/components/styles';
```

For a scoped compatibility pilot that does not add a reset or global tokens, import
`@nim-ui/components/styles/isolated` and wrap the supported surface in `[data-nim-ui]`.

```tsx
// src/main.tsx
import './index.css';
```

```tsx
import { Button, Card, Input } from '@nim-ui/components';

export default function App() {
  return (
    <Card className="p-6">
      <Input placeholder="Enter your email" />
      <Button variant="primary">Subscribe</Button>
    </Card>
  );
}
```

Full setup — TypeScript config, Vite/Next.js/Remix wiring, troubleshooting: see the [Installation guide](https://nim-ui.tiinno.com/getting-started/installation/).

## Components

| Category | Components |
|----------|-----------|
| **Primitives** | Button, ButtonGroup, Text, Kbd, Input, Textarea, Checkbox, Radio, Select, Switch |
| **Layout** | Container, Grid, Stack, Flex, Spacer, Card, AdminShell, PageHeader, Modal, Drawer, Tabs, ScrollArea, Resizable, Accordion, Collapsible, Separator |
| **Data Display** | Badge, StatusPill, Dot, Meter, Avatar, AvatarGroup, DataTable, DataToolbar, FilterSummary, BulkActionBar, EmptyState, Timeline, DescriptionList, RecordInspector, TreeView, Snippet, CopyButton, Sparkline, BarChart, DataCard, MetricCard, Stat |
| **Commerce** | ProductCard, CartItem, PriceTag, QuantitySelector |
| **Landing** | Navbar, Hero, FeatureGrid, Testimonial, CTA, Footer |
| **Feedback** | Toast, Tooltip, Popover, DropdownMenu, AlertDialog, Alert, Banner, Progress, Spinner, Skeleton |
| **Forms** | Form, FormLayout, FormField, Fieldset, Combobox, Calendar, DatePicker, TimePicker, DateTimePicker, DateFilter, MultiSelect, TagsInput, FileUpload, NumberInput, PasswordInput, Stepper, Slider |
| **Navigation** | Breadcrumb, Link, SidebarNav, CommandMenu, ViewSwitcher, Pagination |

## Development

```bash
# Prerequisites: Node.js 22+, pnpm 9+

pnpm install        # Install dependencies
pnpm dev            # Start dev server
pnpm build          # Build all packages
pnpm test           # Run tests
pnpm lint           # Lint code
```

## Project Structure

```
nim-ui/
├── packages/
│   ├── ui/               # Component library
│   ├── docs/             # Documentation (Next.js 16 + Fumadocs)
│   ├── tailwind-config/  # Shared Tailwind config
│   └── mcp-server/       # MCP server for AI assistants
├── turbo.json            # Turborepo config
└── pnpm-workspace.yaml   # Workspace config
```

## MCP Server

Nim UI includes an MCP (Model Context Protocol) server that helps AI assistants understand and use the component library.

```json
{
  "mcpServers": {
    "nim-ui": {
      "command": "node",
      "args": ["path/to/nim-ui/packages/mcp-server/dist/index.js"]
    }
  }
}
```

## License

MIT
