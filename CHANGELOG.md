# Changelog

All notable changes to this project are listed here, newest first.
Versions follow [Semantic Versioning](https://semver.org): MAJOR.MINOR.PATCH
(bug fix → PATCH, new feature → MINOR, breaking change → MAJOR).

## [Unreleased]
<!-- Add your changes here as you make them, then move them under a version number when you release. -->

## [1.3.0] - 2026-12-14
### Changed
- Renamed the project to **Hiretide** ("Offerbound" was already used by other products, including a job tracker).
- New logo: two waves (the tide), the top one rising to a marigold sun, which stands for the offer. Regenerated every logo file, app icon and favicon.
- New login-page headline: "Every application lifts the tide."

## [1.2.0] - 2026-12-12
### Added
- Brand identity: octagonal transit-line “O” logo with a marigold stop, outlined wordmark, light/dark/mono versions, app icons (512/192/180/32), favicon, web app manifest and a brand sheet.
- `brand-src/make_brand.py` regenerates all logo files and the in-app logo from one source; `brand-src/contrast.py` checks colour contrast.

### Changed
- Readability: body text 16px (was 15.5px), smallest text 13px (was 12.5px), body weight 450, darker secondary text.
- Every text colour now meets WCAG AA contrast in both themes, using new darker text versions of the stage colours.

## [1.1.0] - 2026-12-12
### Changed
- Renamed the project to **Offerbound**.
- Complete UI redesign around a transit-route identity (see DESIGN.md): new colours, Bricolage Grotesque + Instrument Sans type, sidebar layout.

### Added
- Drag-and-drop board view with keyboard support, optimistic updates and Undo.
- Dashboard route visualisation (stages as stops, Offer as destination, Rejected as a branch).
- Ctrl+K command palette.
- Light/dark mode with no flash on load.
- Toast notifications, skeleton loaders, animated match dial, per-application progress line.
- Split-screen login and sign-up with a one-time route animation.
- Mobile layout with bottom tab bar and vertical route.
- Respects the reduced-motion setting.

## [1.0.0] - 2026-12-12
### Added
- Sign up / log in with hashed passwords (bcrypt) and JWT sessions.
- Create, view, edit, delete applications with 6 statuses.
- Search and status filters on the applications list; quick status change from the list.
- Dashboard: totals, pipeline chart, response rate, follow-ups due.
- Profile page with resume text.
- Resume vs job description matching: keyword matcher, optional AI matcher with automatic fallback.
- Server-side validation with per-field error messages.
- SQLite database with migrations.
- 21 automated backend tests and GitHub Actions CI.
- Practice-bug tool and learning guide.
