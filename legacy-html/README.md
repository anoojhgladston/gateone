# GateOne — Legacy HTML Applications

**Status:** Archive & Reference | **Date:** Oct 6, 2026 | **Location:** `/Users/gladosky/Documents/gateone/legacy-html/`

---

## 📋 Overview

These are the final single-file HTML applications built before the Next.js/React migration. They represent the complete feature set and visual design language that informed the current platform architecture.

---

## 📁 Files

### 1. **final.html** (213 KB)
**Purpose:** Web application — desktop/admin interface for GateOne  
**Status:** Complete, feature-rich, fully functional  
**Deployment:** Not yet integrated into Vercel multi-platform strategy

**Features:**
- Full login and authentication flow
- Sidebar navigation with role-based menu
- Multiple screens (dashboard, visitors, entry, exit management)
- KPI cards and analytics
- Global search and notifications
- Visitor directory and management
- Complete visitor lifecycle (entry → approval → exit)
- QR code generation and scanning
- Light theme with glassmorphism UI

**Design System:**
- Dark navy sidebar (#07111f)
- Light panel backgrounds (#f4f7fb, white)
- Teal primary color (#0f766e, #14b8a6)
- Gradient accents (blue #2563eb, violet #7c3aed, orange #ea580c)
- 14px base radius with scaled variants (11px, 18px, 28px)
- Premium shadow hierarchy
- Manrope font throughout

**Last Modified:** Oct 6, 2026

---

### 2. **Mobile.html** (397 KB)
**Purpose:** Mobile application — iPhone-optimized interface for GateOne  
**Status:** Complete, feature-rich, fully functional  
**Deployment:** Not yet integrated into Vercel multi-platform strategy

**Features:**
- Mobile-first responsive layout (390-430px width)
- Login flow optimized for touch
- Switch hub for platform selection
- Direct entry workflow (5-step form)
- Pre-approved entry (QR scan + verification)
- Self-check-in flow
- Self-registration (QR generation for visitors)
- Exit management
- Visitor directory
- Dark/light theme toggle
- Dynamic Island + safe-area support
- Touch-optimized component sizing

**Design System:**
- Glacier theme with Lovable design tokens
- Oklch color space (oklch notation)
- Radius scale: 10px (sm) → 14px (base) → 18px (xl) → 28px (card)
- Glass effects with backdrop blur
- Moss green success (#30b870)
- Red alerts (#d94040)
- Amber warnings (#c89020)
- Manrope font family
- Light theme focus (oklch-based, high contrast)

**Last Modified:** Oct 6, 2026

---

## 🔄 Historical Development

### Chat References

1. **iPad/Vercel Development** — [Chat 4eacdc58-579c-4cdb-932a-1f63b9eea581](https://claude.ai/chat/4eacdc58-579c-4cdb-932a-1f63b9eea581)
   - Title: GateOne screen HTML/CSS replacement workflow
   - Date: Jul 15, 2026
   - Work: Design system extraction, CSS optimization, light theme audit
   - Output: `GateOne_Gate_v10.html` (319 KB, iPad reference)

2. **Mobile Development** — [Chat 5a5d489f-35ae-40a7-b559-02ffffef408e](https://claude.ai/chat/5a5d489f-35ae-40a7-b559-02ffffef408e)
   - Title: Running attached prompt with HTML
   - Date: Jul 9, 2026
   - Work: Mobile adaptation, iPhone optimization, responsive layouts
   - Output: `GateOne_v2.html` / `GateOne_v3.html` (200+ KB variants)

3. **iPad Responsive Foundations** — [Chat 076f5f19-8caa-4255-8ec7-3524e83fab39](https://claude.ai/chat/076f5f19-8caa-4255-8ec7-3524e83fab39)
   - Title: Inserting images into iPad mockup
   - Date: Jun 9, 2026
   - Work: Responsive CSS, portrait/landscape support, safe-area handling

---

## 🎨 Design Tokens (Inherited)

### Color Palette
```css
/* Web Application (final.html) */
--primary: #0f766e (teal base)
--primary2: #14b8a6 (teal bright)
--blue: #2563eb
--violet: #7c3aed
--orange: #ea580c
--danger: #dc2626
--ok: #16a34a

/* Mobile Application (Mobile.html) */
--g-500: #3A9ED0 (glacier light)
--glacier-soft: #A0CDE8
--moss: #30B870 (success)
--red: #D94040 (danger)
--amber: #C89020 (warning)
```

### Typography
- **Font Family:** Manrope (400, 500, 600, 700, 800, 900 weights)
- **Fallback:** Inter, Segoe UI, system fonts

### Radius System
```css
/* Base: 14px (Lovable standard) */
--r-base: 14px
--r-sm: 10px
--r-md: 12px
--r-lg: 14px (base)
--r-xl: 18px
--r-2xl: 22px
--r-3xl: 26px
--r-4xl: 30px
--r-card: 28px (nav/login)
```

### Glass Effects
- `backdrop-filter: blur(12-15px)` on navigation, cards
- Opacity: 0.70–0.94 on glass backgrounds
- Soft shadows: `0 4px 14px rgba(0,0,0,.05)`
- Elevation shadows: `0 12px 30px rgba(0,0,0,.10)`

---

## 🚀 Integration Plan

### Next Steps

1. **Extract Design Tokens**
   - Export color palette to CSS variables
   - Create Tailwind configuration from token system
   - Document radius, spacing, and shadow scales

2. **Map to Next.js Application**
   - Import design tokens into `src/mobile/assets/tokens.css`
   - Apply to mobile components (already in progress)
   - Maintain parity with web/desktop variant

3. **Deploy Web Application**
   - Create `/web` route in Next.js app
   - Adapt `final.html` screens to React components
   - Integrate with existing state management (Zustand)

4. **Verify Cross-Platform Consistency**
   - Compare visual output across iPad, Mobile, Web
   - Ensure workflows are identical (entry/exit/approval)
   - Test responsive breakpoints

---

## 🔐 Code Quality Notes

### Strengths
- ✅ Complete, self-contained, no external dependencies (except Google Fonts)
- ✅ Consistent design language across both apps
- ✅ Comprehensive feature coverage (all workflows implemented)
- ✅ Proper accessibility considerations (semantic HTML, ARIA)
- ✅ Responsive across device sizes
- ✅ Light/dark theme support

### Migration Considerations
- Modern vanilla JavaScript (ES6+)
- No build tools required (static deployment ready)
- Event-driven architecture (click handlers, form submissions)
- In-memory state management (localStorage fallback)
- Direct API integration patterns

---

## 📖 How to Use These Files

### Local Preview
```bash
# Open in browser directly
open ~/Documents/gateone/legacy-html/final.html      # Web app
open ~/Documents/gateone/legacy-html/Mobile.html     # Mobile app

# Or start a local server
cd ~/Documents/gateone/legacy-html
python3 -m http.server 8000
# Then visit http://localhost:8000/final.html or /Mobile.html
```

### Reference for Development
- Use as visual/workflow reference when building React components
- Extract color palette for CSS tokens
- Copy interaction patterns and state management logic
- Reference responsive breakpoints and media query strategy

### For Improvements
- Make localized edits directly to HTML
- Test changes in browser DevTools
- Document modifications in this README
- Version updates in git with detailed commit messages

---

## 📝 Modification Log

| Date | Description | File(s) |
|------|-------------|---------|
| Oct 6, 2026 | Archived from Downloads, documented | both |
| Jul 15, 2026 | iPad app finalized (CSS optimization) | final.html |
| Jul 9, 2026 | Mobile app finalized (iPhone optimization) | Mobile.html |
| Jun 9, 2026 | Responsive foundations established | both |

---

## 🔗 Related Resources

- **Next.js Application:** `/Users/gladosky/Documents/gateone/src/`
- **Design Tokens:** `/Users/gladosky/Documents/gateone/src/mobile/assets/tokens.css`
- **Source of Truth:** `GATEONE_FINAL_SOURCE_OF_TRUTH.md`
- **Project Rules:** `CLAUDE.md`

---

**Last Updated:** Oct 6, 2026  
**Archive Status:** Complete and documented  
**Next Action:** Integrate web app into Next.js; migrate mobile HTML to React components
