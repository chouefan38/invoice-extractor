# Design Philosophy: Invoice Extractor

<response>
<probability>0.08</probability>
<text>
## Idea 1: "Swiss Precision" (Neomorphic / Clean)

*   **Design Movement**: Neomorphism / Soft UI (Refined)
*   **Core Principles**:
    1.  **Clarity above all**: Data is the hero; the interface should recede.
    2.  **Tactile Feedback**: Soft shadows and subtle depth to indicate interactivity.
    3.  **Precision**: Grid-based alignment, monospaced fonts for data, clean lines.
    4.  **Trust**: A professional, almost medical or financial software aesthetic.
*   **Color Philosophy**:
    *   **Base**: Off-white / Light Gray (`#F0F2F5`) for a clean, paper-like feel.
    *   **Accent**: Deep Swiss Red (`#D80000`) or International Blue (`#0055A4`) for primary actions, used sparingly.
    *   **Text**: Dark Slate (`#2C3E50`) for high contrast and readability.
    *   **Intent**: To convey accuracy, reliability, and efficiency. It feels like a high-end financial tool.
*   **Layout Paradigm**:
    *   **Split Screen**: Left side for upload/preview, right side for extracted data.
    *   **Card-based**: Each invoice is a "card" that floats on the background.
    *   **Dashboard-style**: Not a long scrolling page, but a contained workspace.
*   **Signature Elements**:
    *   **Soft Shadows**: `box-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;` (Neomorphic touch).
    *   **Rounded Corners**: Moderate radius (12px-16px) to soften the strict grid.
    *   **Status Indicators**: Small, pulsing dots for processing status.
*   **Interaction Philosophy**:
    *   **Drag & Drop**: The upload area should feel physical, with a satisfying "drop" animation.
    *   **Instant Feedback**: As data is extracted, fields populate with a subtle highlight.
*   **Animation**:
    *   **Micro-interactions**: Buttons press down; toggles slide smoothly.
    *   **Loading**: A precise, geometric loader (e.g., a scanning line).
*   **Typography System**:
    *   **Headings**: *Inter* or *Roboto* (Clean, sans-serif).
    *   **Data/Numbers**: *JetBrains Mono* or *Fira Code* (Monospaced for alignment).
</text>
</response>

<response>
<probability>0.05</probability>
<text>
## Idea 2: "Cyber-Scanner" (Dark Mode / Tech)

*   **Design Movement**: Cyberpunk / High-Tech Industrial
*   **Core Principles**:
    1.  **Data Visualization**: Treat text extraction as a "decoding" process.
    2.  **High Contrast**: Dark backgrounds with neon accents for readability in low light.
    3.  **Modularity**: Components look like modules in a larger system.
    4.  **Speed**: Visuals should imply rapid processing.
*   **Color Philosophy**:
    *   **Base**: Deep Navy / Charcoal (`#0F172A`).
    *   **Accent**: Neon Cyan (`#06B6D4`) for success/active, Electric Purple (`#8B5CF6`) for AI processing.
    *   **Text**: White / Light Gray (`#E2E8F0`).
    *   **Intent**: To make the boring task of invoice processing feel like a futuristic hacker operation.
*   **Layout Paradigm**:
    *   **HUD (Heads-Up Display)**: Floating panels with thin borders.
    *   **Asymmetric Grid**: Dynamic layout that adapts to content.
*   **Signature Elements**:
    *   **Glassmorphism**: Translucent panels with background blur.
    *   **Tech Borders**: Thin, glowing borders or corner accents.
    *   **Monospace Everything**: Or at least for labels and data.
*   **Interaction Philosophy**:
    *   **Scan Effect**: When processing, a "scan line" moves across the file.
    *   **Glitch**: Subtle glitch effects on hover or error states.
*   **Animation**:
    *   **Decoding Text**: Text characters cycle before settling on the final value.
    *   **Slide-in**: Panels slide in from the sides.
*   **Typography System**:
    *   **Headings**: *Orbitron* or *Rajdhani* (Tech/Futuristic).
    *   **Body**: *Share Tech Mono* or *Space Mono*.
</text>
</response>

<response>
<probability>0.07</probability>
<text>
## Idea 3: "Paper Trail" (Brutalist / Archival)

*   **Design Movement**: Modern Brutalism / Archival
*   **Core Principles**:
    1.  **Raw Materials**: Exposed borders, high contrast, "unfinished" look.
    2.  **Typography-First**: Big, bold type. Content is the design.
    3.  **Honesty**: No hiding the structure; the grid is visible.
    4.  **Functionality**: Big buttons, clear hit areas, no fluff.
*   **Color Philosophy**:
    *   **Base**: Kraft Paper (`#E3D5CA`) or Stark White (`#FFFFFF`).
    *   **Accent**: International Orange (`#FF4500`) or Highlighter Yellow (`#FFFF00`).
    *   **Text**: Pitch Black (`#000000`).
    *   **Intent**: To emphasize the "document" nature of invoices. It feels like a well-organized physical archive.
*   **Layout Paradigm**:
    *   **Visible Grid**: Black lines separating all sections.
    *   **Split View**: Raw PDF on one side, structured data form on the other.
*   **Signature Elements**:
    *   **Thick Borders**: 2px-4px solid black borders.
    *   **No Shadows**: Flat design. Depth is created by overlapping layers with borders.
    *   **Stamps**: Statuses look like ink stamps ("PAID", "PROCESSED").
*   **Interaction Philosophy**:
    *   **Snap**: Elements snap into place rigidly.
    *   **Hover**: Invert colors on hover (Black bg, White text).
*   **Animation**:
    *   **Marquee**: Scrolling text for long filenames.
    *   **Hard Cuts**: No fades; elements appear/disappear instantly.
*   **Typography System**:
    *   **Headings**: *Archivo Black* or *Impact* (Heavy, bold).
    *   **Body**: *Courier Prime* (Typewriter style).
</text>
</response>

## Selected Approach: "Swiss Precision" (Neomorphic / Clean)

I have chosen the **"Swiss Precision"** approach.

**Reasoning**:
Invoice processing is a task that requires trust, accuracy, and clarity. While "Cyber-Scanner" is fun, it might feel too dark for a productivity tool. "Paper Trail" is stylish but can be overwhelming for data-heavy tasks. "Swiss Precision" strikes the perfect balance: it's clean, professional, and uses subtle depth (Neomorphism) to make the interface feel modern and tactile without being distracting. It emphasizes the data itself, which is the primary goal of the user.

**Implementation Plan**:
1.  **Colors**: Use a light gray background (`#F8FAFC`) with white cards (`#FFFFFF`) and soft shadows. Primary accent will be a trustworthy Blue (`#2563EB`).
2.  **Typography**: Use *Inter* for UI elements and *JetBrains Mono* for extracted data values to ensure precision.
3.  **Layout**: A clean, two-column layout (or top-bottom on mobile) separating the "Upload/List" area from the "Details/Preview" area.
4.  **Components**: Use `shadcn/ui` components but customize them with softer radii and lighter borders to fit the "Swiss" aesthetic.
