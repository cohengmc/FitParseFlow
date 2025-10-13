# Fitness Data Tracker - Design Guidelines

## Design Approach: Utility-First System

**Selected Framework:** Material Design 3 with fitness-focused adaptations  
**Justification:** This is a data-heavy productivity tool requiring clear information hierarchy, efficient data entry, and reliable processing feedback. Drawing inspiration from Strava's data clarity and Notion's structured content presentation.

**Core Principles:**
- Data clarity over decoration
- Immediate feedback on processing states
- Efficient multi-modal input experience
- Scannable workout history

---

## Color Palette

### Dark Mode (Primary)
- **Background:** 222 14% 12% (rich charcoal)
- **Surface:** 222 12% 16% (elevated cards)
- **Primary:** 142 76% 45% (energetic green - fitness/progress)
- **Primary Variant:** 142 60% 35% (deeper green for accents)
- **Success:** 142 76% 45% (data successfully processed)
- **Error:** 0 72% 51% (input errors)
- **Text Primary:** 0 0% 95%
- **Text Secondary:** 0 0% 65%

### Light Mode
- **Background:** 0 0% 98%
- **Surface:** 0 0% 100%
- **Primary:** 142 71% 42%
- **Text Primary:** 222 14% 12%

---

## Typography

**Font Stack:** Inter (via Google Fonts CDN) for exceptional readability in data contexts

**Hierarchy:**
- **H1:** 2.5rem (40px), font-weight: 700, tracking: -0.02em - Main page titles
- **H2:** 1.875rem (30px), font-weight: 600 - Section headers
- **H3:** 1.25rem (20px), font-weight: 600 - Card titles, workout names
- **Body Large:** 1.125rem (18px), font-weight: 400 - Primary input text
- **Body:** 1rem (16px), font-weight: 400 - Default text
- **Caption:** 0.875rem (14px), font-weight: 500 - Labels, metadata
- **Mono:** JetBrains Mono for JSON/structured data display

---

## Layout System

**Spacing Scale:** Tailwind units of **4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-6 to p-8
- Section spacing: gap-8 to gap-12  
- Container spacing: py-12 to py-16
- Card internal spacing: p-6

**Grid Structure:**
- Max container width: max-w-6xl (1152px)
- Input section: Single column focus
- History view: Grid pattern - grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Structured data display: Flexible based on content complexity

---

## Component Library

### Input Interface
**Multi-Tab Selector** (primary interaction)
- Three prominent tabs: Image Upload | Voice Record | Text Input
- Active tab: Primary green with surface background
- Inactive tabs: Muted with hover feedback
- Icons from Heroicons: PhotoIcon, MicrophoneIcon, PencilSquareIcon

**Image Upload Zone**
- Drag-and-drop area with dashed border (border-2 border-dashed)
- Height: min-h-64
- Preview thumbnails in grid after upload
- File format indicators

**Voice Recorder**
- Large circular record button (w-20 h-20)
- Waveform visualization during recording
- Timer display (mono font)
- Clear cancel/submit actions

**Text Input**
- Textarea with min-h-40
- Placeholder examples: "Ran 5K in 24:30, felt great" 
- Character count indicator

### Processing States
**Loading Indicator**
- Spinner with "Processing with AI..." message
- Progress steps: "Analyzing input → Extracting data → Structuring workout"
- Estimated time indicator if processing >3 seconds

### Structured Data Display
**Result Card** (immediately after processing)
- White/elevated surface background
- Header: Workout type + Date
- Body: Two-column layout for exercise details
  - Left: Exercise name, sets/reps
  - Right: Weight, duration, heart rate
- Footer: Extracted notes in muted text
- Edit and Save actions

**JSON View Toggle** (optional developer view)
- Collapsible section with mono font
- Syntax highlighting for readability

### Workout History
**Exercise Cards**
- Compact card design (h-48)
- Top: Date + Workout type badge
- Middle: Key metrics (3-4 primary stats)
- Bottom: Quick stats bar or micro chart
- Hover: Subtle elevation (shadow-lg)
- Click: Expands to full detail view

### Navigation
**Header**
- Logo/title left-aligned
- Primary CTA: "Log Workout" button (always visible)
- Icons for settings, profile (right-aligned)
- Minimal height: h-16

**Footer**
- Minimal: Stats summary (total workouts logged, last sync)
- Links: Privacy, Help

---

## Interaction Patterns

**Input Flow:**
1. Tab selection highlights with smooth transition
2. File upload shows immediate preview
3. Voice recording has pulsing animation
4. Processing overlay dims background slightly (bg-black/40)

**Data Display:**
- Fade-in animation for processed results (duration-300)
- Workout cards load with stagger effect (delay-75, delay-150, delay-225)
- No excessive motion - focus on clarity

**Responsive Behavior:**
- Mobile: Stack all inputs vertically, full-width cards
- Tablet: 2-column history grid
- Desktop: 3-column grid with sidebar potential

---

## Images

**No hero image required** - This is a utility tool, not a marketing page

**Supporting Images:**
- Icon illustrations for each input method (in tabs)
- Empty state illustration when no workouts logged
- Success confirmation icon after processing
- Use Heroicons throughout for consistency

---

## Accessibility

- All input methods keyboard navigable
- Voice recorder has visual level meter for non-audio feedback  
- High contrast ratios: 7:1 for primary text
- Loading states announced to screen readers
- Focus indicators: 2px ring with primary color
- Dark mode as default with toggle option