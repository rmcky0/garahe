# Garahe UI/UX Design Skill

> **Soft glass, clear information, effortless interaction.**

Use this skill for all Garahe user-interface design and frontend work. Make the default visual direction **Minimalistic Soft Glass / iOS-inspired automotive UI**. The design should feel premium, calm, modern, and distinctly about caring for vehicles—not like a generic SaaS dashboard.

## 1. Product and design principles

Garahe is an offline-capable companion for motorcycle, scooter, and car owners. It helps people understand their vehicles, keep maintenance on track, preserve service history, and plan registration.

Design every screen to be:

- Minimal, spacious, polished, and easy to scan.
- Mobile-first, responsive, accessible, and practical.
- Automotive in identity through relevant vehicle imagery, component details, and purposeful visual cues.
- Consistent across the landing page, onboarding, dashboard, maintenance, service history, guides, registration, and settings.
- Functional: preserve existing routes, data, calculations, and interactions; do not make real controls look functional when they are not.

Use iOS as inspiration for clarity, spatial layering, touch-friendly controls, and natural motion. Do not copy Apple branding or reproduce an unrelated interface. Keep Garahe's own product identity.

## 2. Visual direction

Use a warm, light foundation with restrained depth:

- Warm white and misty gray backgrounds.
- Graphite typography with muted forest green as the primary accent.
- Soft ambient lighting only where it helps establish depth or focus.
- Floating, overlapping surfaces in selected areas—not on every element.
- Refined Lucide outline icons and vehicle imagery with a clear purpose.

Avoid generic dashboard compositions, repetitive grids of identical cards, excessive decoration, neon or highly saturated color, heavy borders, harsh shadows, and unnecessary gradients. Choose each section's composition to suit its information.

## 3. Surfaces, glass, and depth

Use soft glass for navigation, floating panels, overlays, and selected supporting surfaces:

- Use translucent white or neutral fills, subtle light borders, restrained backdrop blur, and soft shadows.
- Layer surfaces sparingly to establish clear foreground and background hierarchy.
- Keep important reading surfaces solid or nearly opaque when they need stronger contrast.
- Do not make every card, form, or content panel translucent.
- Always preserve readable contrast. Provide a sufficiently opaque fallback when `backdrop-filter` is unavailable.
- Avoid blur behind dense text, small labels, data tables, or important warnings.

Use consistent, generous corner radii and clean spacing. Prefer subtle separation over strong outlines.

## 4. Color palette

Use the existing Garahe palette as the foundation; choose muted tints for backgrounds and status surfaces.

| Purpose              | Direction                   | Existing reference       |
| -------------------- | --------------------------- | ------------------------ |
| Main background      | Warm white                  | `#F7F8F5`                |
| Secondary background | Misty gray                  | `#E8ECE7`                |
| Glass surface        | Translucent white / neutral | `rgba(255,255,255,0.72)` |
| Primary accent       | Muted forest green          | `#244C3A`                |
| Main text            | Graphite                    | `#252C29`                |
| Secondary text       | Muted gray                  | `#747D77`                |
| Positive status      | Soft green                  | `#268451`                |
| Upcoming / caution   | Muted amber                 | `#D99A32`                |
| Warning / overdue    | Restrained red              | `#CC4B45`                |

Use status colors semantically and pair color with clear text or an icon; never rely on color alone. Maintain sufficient text and control contrast. Introduce other colors only when product content requires them.

## 5. Layout and information hierarchy

Start with the user's goal and most important information, then choose the simplest interaction and layout that serves it.

- Use generous whitespace and concise copy.
- Give each page a clear primary action and a meaningful visual hierarchy.
- Use varied layouts—editorial compositions, timelines, focused panels, calendars, or bento-like groupings—when they improve comprehension.
- Avoid turning every section into the same rounded card.
- Keep critical status, dates, odometer readings, and next actions easy to find.
- Use visuals to explain or contextualize vehicle and maintenance information, not as decoration alone.
- Do not make vehicle ownership feel like a corporate admin system or racing game.

### Typography

- Prefer the project's existing typefaces and font stack; do not add a font dependency without need.
- Use expressive but restrained page titles, clear section headings, and comfortable body text.
- Establish hierarchy through size, weight, and spacing rather than making everything bold.
- Use tabular numerals for mileage, dates, and costs when available.
- Keep labels concise and descriptive.

## 6. Components and interaction patterns

Inspect the existing project before building. Reuse its components, tokens, utilities, icon package, and conventions. Extend existing patterns rather than duplicating them.

Use:

- Translucent navigation where it remains legible over page content.
- Rounded pill buttons for primary and compact actions, with visible focus and pressed states.
- Minimal, clearly labeled input fields with useful validation.
- Clear tabs, dropdowns, dialogs, and drawers that are comfortable to operate by touch and keyboard.
- Solid surfaces for dense information or content that needs dependable contrast.
- Shared patterns for status badges, empty states, progress, confirmation, and feedback.

Components should have focused responsibilities, typed props, consistent naming, and no unnecessary abstraction. Do not create a component for every decorative detail or add a UI dependency when existing tools suffice.

## 7. Garahe page guidance

Apply the visual direction consistently while retaining each page's purpose:

- **Landing:** distinctive automotive identity, clear product value, and direct paths to get started. Use local or project-provided imagery; label illustrative previews honestly.
- **Onboarding:** welcoming and brief, with visual vehicle selection, grouped fields, helpful validation, and an accurate preview.
- **Dashboard:** foreground the selected vehicle, odometer, overall maintenance state, most urgent item, and next action without crowding the screen.
- **Maintenance:** make component status, remaining distance, due date, and progress easy to compare and act on.
- **Service History:** favor a readable timeline with useful filtering and accessible record actions.
- **Maintenance Guides:** make steps, components, and troubleshooting severity easy to follow; avoid long unstructured text.
- **LTO Registration:** emphasize the estimated renewal window and preparation checklist. Clearly distinguish estimates from official information.
- **Settings & Data Management:** make local storage, backup/restore, vehicle profile actions, and destructive actions understandable and explicit.

## 8. Motion

Use motion to reinforce state and spatial relationships:

- Favor short, subtle fades, slides, and gentle press feedback.
- Make drawers and overlays feel smooth and natural without delaying common tasks.
- Animate selection, progress, and feedback only when it clarifies a change.
- Avoid excessive parallax, looping animation, spring overshoot, and decorative movement.
- Respect `prefers-reduced-motion` and provide an equally usable reduced-motion experience.

## 9. Responsive design

Design mobile first, then adapt intentionally for tablet and desktop:

- Keep primary actions reachable and use touch targets around 44–48px or larger.
- Prevent horizontal overflow and avoid requiring horizontal scrolling for primary content.
- Recompose layouts at smaller sizes instead of merely shrinking desktop arrangements.
- Use bottom navigation or contextual sheets only when they fit the existing app structure.
- On larger screens, use appropriate content widths and additional columns without stretching every panel.
- Check navigation, dialogs, controls, typography, and imagery at narrow widths.

## 10. Accessibility and usability

- Use semantic HTML and accessible names for icon-only controls.
- Support keyboard navigation and show clear focus states.
- Keep text, controls, and status indicators readable over glass and tinted surfaces.
- Pair status colors with labels or icons.
- Associate form controls with labels; make errors specific, actionable, and announced accessibly.
- Include loading, empty, error, success, and disabled states where relevant.
- Confirm destructive actions and explain their consequences.
- Use familiar language; explain automotive terms when they may be unclear.

## 11. Implementation workflow

Before changing UI:

1. Inspect the relevant routes, components, styles, data flow, and existing design conventions.
2. Understand the user's task and identify the primary user action.
3. Check for reusable components and utilities before creating new ones.
4. Plan the layout and interaction for mobile and desktop.
5. Implement using the existing stack and patterns; preserve business logic and offline behavior.
6. Avoid unnecessary dependencies, fabricated data, and nonfunctional controls.
7. Test the changed behavior and check responsive layout, accessibility, and reduced motion.
8. Run the smallest relevant build, type-check, lint, or test command.

Do not rebuild the application or replace its styling architecture for a page-level change. Keep changes scoped, maintainable, and consistent with the user's request.

## 12. Design review checklist

- [ ] The screen follows the soft-glass, light, automotive direction.
- [ ] Glass is selective and never reduces readability.
- [ ] Solid surfaces are used where they provide better contrast.
- [ ] Layouts suit their content instead of repeating identical cards.
- [ ] The primary action and important information are easy to find.
- [ ] Mobile layouts are intentional and have no horizontal overflow.
- [ ] Interactions work with touch, keyboard, and visible focus.
- [ ] Status, errors, and success states are clear without color alone.
- [ ] Motion is subtle and respects reduced-motion preferences.
- [ ] Existing routes, business behavior, and offline functionality remain intact.
- [ ] Components are reusable where appropriate and no unnecessary dependency was added.

## 13. Advanced Soft Glass Design Language

### Visual Composition

Use the supplied Soft Glass reference as inspiration for the overall interface composition.

The design should feature:

- Floating interface panels with distinct sizes and visual hierarchy.
- Layered surfaces that create a sense of depth.
- Subtle ambient lighting behind important interface areas.
- Floating or integrated translucent navigation.
- Different levels of transparency depending on content importance.
- Spacious layouts with carefully positioned elements.

Do not simply apply glassmorphism to existing card layouts. Rethink the composition when necessary.

### Design Tokens

Maintain centralized design tokens for:

- Background colors.
- Glass surface opacity.
- Backdrop blur intensity.
- Border radii.
- Shadows and elevation.
- Spacing.
- Typography.
- Accent and semantic status colors.

Prefer CSS variables or the project's existing token system. Avoid scattering arbitrary values throughout components.

### Glass Material Variations

Establish a small set of reusable surface styles:

1. **Primary Glass:** More opaque, used for important content and readable panels.
2. **Floating Glass:** More translucent, used for navigation and floating controls.
3. **Soft Surface:** Nearly solid, used for forms, dense information, and important content.
4. **Elevated Surface:** A visually distinct layer for dialogs, drawers, and overlays.

Use these variations consistently instead of inventing a different glass treatment for every component.

### Visual Balance

- The background should support the interface rather than compete with it.
- Large panels should establish the primary visual structure.
- Smaller panels should provide supporting information.
- Use negative space intentionally.
- Avoid excessive overlapping that makes controls difficult to understand.
- Keep important actions visually prominent.

### Reference Interpretation

Use the reference image as inspiration for its visual language, not as a literal template.

Do not reproduce its smart-home controls, room navigation, or unrelated elements.

Translate its visual principles into Garahe's vehicle maintenance context.

### Performance

- Avoid excessive backdrop filters on large numbers of elements.
- Prefer lightweight CSS effects.
- Provide opaque fallbacks for unsupported browsers.
- Avoid large background assets that compromise loading performance.
- Preserve offline functionality.
- Test glass surfaces on mobile devices and lower-powered hardware.

### Final Principle

The goal is not to make every element look like glass.

The goal is to make the entire application feel like a cohesive, softly layered interface where glass, solid surfaces, typography, spacing, and motion work together.
