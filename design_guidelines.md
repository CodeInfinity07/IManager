# WebSocket Bot Monitoring Dashboard - Design Guidelines

## Design Approach
**System Selected:** Carbon Design System - optimized for data-intensive enterprise applications with excellent table components and clear status visualization patterns.

**Core Principles:**
- Data clarity and scannability are paramount
- Status visibility at-a-glance through visual indicators
- Efficient use of screen real estate for information density
- Professional, technical aesthetic appropriate for monitoring tools

## Typography System

**Font Family:** IBM Plex Sans (Carbon's system font) via Google Fonts CDN
- Headers: IBM Plex Sans, weight 600
- Body/Table: IBM Plex Sans, weight 400
- Monospace data: IBM Plex Mono for UIDs, IPs, timestamps

**Type Scale:**
- Dashboard title: text-2xl font-semibold
- Section headers: text-lg font-semibold  
- Table headers: text-sm font-semibold uppercase tracking-wide
- Table data: text-sm
- Metadata/counts: text-xs

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, and 16
- Component padding: p-6 for cards, p-4 for compact areas
- Row spacing: py-3 for table rows
- Section gaps: gap-8 for major sections, gap-4 for related elements
- Page margins: px-6 md:px-12 for responsive edge spacing

**Grid Structure:**
- Full-width container with max-w-7xl mx-auto
- Dashboard header with title and metrics summary in flex layout
- Single-column main content area (data tables need full width)
- Statistics cards in 4-column grid above table (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)

## Component Library

### Dashboard Header
- Page title with live connection count badge
- Quick stats row: Total bots, Currently connected, Total connections today, Error rate
- Each stat card: Icon, large number, descriptive label

### Data Table
- Sticky header row with sortable column headers (click to sort)
- Alternating row backgrounds for readability (subtle striping)
- Compact row height with consistent vertical padding (py-3)
- Overflow handling: horizontal scroll on mobile, full width on desktop
- Column priority (left to right): Status indicator, Club Name, Bot UID (truncated), Connection stats, Timestamps

### Status Indicators
- Connected: Green filled circle with "Connected" label
- Disconnected: Gray filled circle with "Disconnected" label  
- Error: Red filled circle (if last_error is not NULL)
- Badges inline before club name or in dedicated status column

### Column Specifications
- Status: 120px fixed width with visual indicator
- Club Name: 200px min-width, allow text wrap for long names
- Bot UID: 180px, truncated with ellipsis, monospace font
- Club Code: 100px, right-aligned numbers
- IP Address: 140px, monospace
- Timestamps: 160px each, formatted "MMM DD, HH:mm"
- Counts: 80px each, right-aligned numbers
- Message: Flexible width, truncated with hover tooltip

### Search & Filter Bar
- Search input (left): Icon + placeholder "Search by club name, bot UID, or IP..."
- Status filter (right): Dropdown/toggle buttons for All/Connected/Disconnected
- Clear, modern input styling with proper focus states
- Spacing: mb-6 below header, above table

### Empty States & Loading
- When no data: Centered message with icon, "No bot connections found"
- When filtered with no results: "No matches found. Try different filters."
- Loading state: Skeleton rows in table structure

## Responsive Behavior

**Desktop (lg and up):**
- Full table width with all columns visible
- Stats in 4-column grid
- Generous padding (px-12)

**Tablet (md):**
- Stats in 2-column grid
- Table with horizontal scroll if needed
- Reduced padding (px-6)

**Mobile (base):**
- Stats stack vertically (1 column)
- Table definitely scrolls horizontally
- Hide less critical columns (last_error, updated_at) on smallest screens
- Minimal padding (px-4)

## Interactive Elements

**Table Sorting:**
- Sortable column headers with up/down arrow indicators
- Default sort: Most recently connected first
- Visual feedback: Slightly darker background on sorted column header

**Row Interactions:**
- Subtle hover state on rows (background lightening)
- Click row to expand details panel (or navigate to detail page)
- No heavy animations - instant feedback

**Buttons:**
- Primary action button: "Refresh Data" in header
- Secondary actions: Export, Filter controls
- Consistent height (h-10), rounded corners (rounded-md)

## Data Formatting Rules

- Timestamps: Relative time when recent ("2 hours ago"), absolute otherwise
- Large numbers: Add commas (e.g., "1,234" for connection counts)
- Long text: Truncate with ellipsis, show full text on hover tooltip
- Bot UIDs: Show first 16 characters + ellipsis if longer

## Performance Considerations

- Virtualized scrolling for tables with 100+ rows
- Pagination controls: 25, 50, 100 rows per page
- Lazy load timestamp formatting
- Icons via Heroicons CDN (outline style for UI, solid for status indicators)

---

**No Images Required:** This is a data dashboard - all visual interest comes from typography hierarchy, data visualization, and status indicators. No hero section or decorative imagery needed.