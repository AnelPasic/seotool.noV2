# Timeline

`TimelineSection.astro` is a Pages CMS section for an ordered process or chronological sequence. It uses native daisyUI `timeline`, `timeline-vertical`, `timeline-start`, `timeline-middle`, `timeline-end` and connecting `hr` elements. It adds no dependency, custom CSS file, palette, tracking or dashboard integration.

## Editing

Add **Timeline** to the page's ordered section list. Choose a unique section anchor, heading and optional eyebrow/introduction. Existing section surface and heading alignment controls follow theme defaults. Hidden retains the source without rendering it.

- **Split:** left-aligned labels share a fixed 12rem time column at desktop widths, aligned with the section's left content edge. Native Timeline column variables leave the remaining width for content. Icons have theme-based spacing, and connecting lines use the inherited foreground at 50% opacity for visibility in the current theme. Small screens retain the compact layout.
- **Alternating:** complete entries alternate sides on desktop.
- **Compact:** all entries stay on one side.

Small screens use native `timeline-compact`. Optional boxes use native `timeline-box`, the active theme's surface/radius and existing typography tokens.

Each of 1–30 entries has a required label (for example a week, date or phase), heading, optional Markdown description, optional Phosphor Regular icon name and semantic icon color. Labels are free text, not fabricated machine dates. Blank icons show a neutral circle; markers do not imply completion. Entries render in CMS array order and can be reordered. Rich text uses the existing safe Markdown renderer. Arbitrary classes or HTML are not accepted.

The neutral gallery at `/design-system/#timeline-demo` documents the component. Customer schedules belong to the customer page, not the shared fixture. Weekly descriptions are authored delivery plans, never automatic ranking/result guarantees. Mentioning a dashboard does not create or connect one.

## Verification

`node --test tests/timeline.test.mjs tests/timeline-integration.test.mjs`, `npm run check` and `npm run build` cover structure and dispatch. The CMS test projects configured fields, saves/reopens a temporary JSON file and reparses its schema; this is distinct from an authenticated hosted Pages CMS save.

Inspect representative desktop/mobile widths and the existing themes for long labels, native line/icon placement, optional boxes, chronological reading order and no horizontal overflow. Markers and connecting lines are decorative; the ordered list retains all labels and descriptions.

Reference: [native daisyUI Timeline](https://daisyui.com/components/timeline/).
