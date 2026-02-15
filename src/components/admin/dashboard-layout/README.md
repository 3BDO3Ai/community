# Dashboard Layout Components

This folder contains the dashboard layout components for the instructor admin panel.

## Components

1. **InstructorNavbar.tsx** - Collapsible sidebar with navigation items and user profile
2. **InstructorNavbar.styled.ts** - All styled components for the navbar/sidebar and footer
3. **InstructorTopBar.tsx** - Breadcrumb header bar
4. **InstructorLayoutWrapper.tsx** - Main layout wrapper that combines sidebar, content, and footer
5. **MainContent.tsx** - Content area wrapper with header integration

## Usage

The layout is integrated into the instructor admin route at `src/app/[locale]/(auth)/(admin)/admin/instructor/layout.tsx`.

## Dependencies

- `styled-components` - For styling components
- `next/navigation` - For routing utilities
- `@/services/auth/profile.api` - For fetching user profile

## Navigation Items

The sidebar includes links to:
- Dashboard (`/admin/instructor`)
- Courses (`/admin/instructor/courses`)
- Quizzes (`/admin/instructor/quizzes`)
- Students (`/admin/instructor/students`)
- Reviews (`/admin/instructor/reviews`)
- Certification (`/admin/instructor/certification`)
- Finance (`/admin/instructor/finance`)

## Customization

### Adding New Navigation Items

Edit the `navItems` array in `InstructorNavbar.tsx`:

```tsx
const navItems = [
  {
    name: 'New Item',
    href: `/${locale}/admin/instructor/new-item`,
    icon: '/images/icons/your-icon.svg',
  },
  // ... other items
];
```

### Styling Changes

Update the styled components in `InstructorNavbar.styled.ts`.

### Breadcrumb Labels

Add new labels to the `CRUMB_LABELS` object in `InstructorTopBar.tsx` for proper localization.
