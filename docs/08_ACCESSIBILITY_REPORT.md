# 08 — Accessibility (a11y) Report

## Verified Accessibility Controls in Source
- **Document Language & Skip Navigation (`client/app/layout.tsx`):** `<html lang="en">` and `SkipLink` (`href="#main-content"`, `sr-only focus:not-sr-only`) targeting `<div id="main-content">`.
- **Keyboard & Focus Management:**
  - Visible `:focus-visible` outline rules in `client/app/globals.css` (`outline: 2px solid var(--ring); outline-offset: 2px;`).
  - `Navbar.tsx`: `aria-label="Main navigation"`, `aria-label="Notifications"`, `aria-label="Toggle navigation"`, `role="menu"` / `role="menuitem"`, `Escape` key handler.
  - `CommandPalette.tsx`: `role="dialog"`, `aria-label="Command palette"`, `Escape` key closes modal.
  - `AIAssistantWidget.tsx`: `aria-label="AI Website Assistant"`, `role="alert"` for errors, `aria-label="Message AI Assistant"`.
- **Reduced Motion (`client/app/globals.css`):** `@media (prefers-reduced-motion: reduce)` rule present.
- **Prompt 8 Refinement (`client/app/dashboard/settings/page.tsx`):** Added explicit `aria-label` attributes (`Current password`, `New password`, `Confirm new password`) to the Change Password inputs.
- **Automated Screen-Reader / Browser Axe Audit:** **NOT RUN** (no headless browser/axe-core runner installed).
