# Product Requirements Document
## CityPoster — Map-to-Poster SaaS Web App

**Version:** 1.0  
**Date:** March 2026  
**Based on:** [maptoposter](https://github.com/originalankur/maptoposter) (MIT License)  
**Status:** Draft

---

## 1. Overview

### 1.1 Product Vision

CityPoster is a web application that lets anyone generate a beautiful, minimalist map poster of any city in the world — just by typing a city name. No installation, no code, no design skills required. Users get a high-resolution downloadable poster in seconds.

### 1.2 Problem Statement

The `maptoposter` open-source project is powerful but requires Python, a local environment setup, and CLI knowledge. The vast majority of potential users — travel enthusiasts, remote workers, home decorators, and gift buyers — cannot or will not run a Python script. CityPoster wraps this capability in a simple, beautiful web interface, making it accessible to everyone.

### 1.3 Target Users

- **Casual users:** People who want a poster of their hometown, a city they visited, or a dream destination.
- **Gift buyers:** Users who want to create a unique, personalized print gift.
- **Interior designers / decorators:** Professionals looking for minimalist map art.
- **Digital nomads and travelers:** People with emotional connections to multiple cities.

---

## 2. Goals & Success Metrics

| Goal | Metric | Target (6 months) |
|------|--------|-------------------|
| Adoption | Monthly Active Users | 10,000 |
| Engagement | Posters generated per session | ≥ 2 |
| Conversion (free → paid) | Paid download rate | 15% |
| Retention | D7 return rate | 25% |
| Performance | Poster generation time (p95) | < 30 seconds |

---

## 3. User Journey

```
User visits site
     │
     ▼
Types a city name (+ optional country)
     │
     ▼
Selects theme, size, and display options
     │
     ▼
Clicks "Generate Poster"
     │
     ▼
Preview rendered in browser
     │
     ├── Tweak settings → Regenerate
     │
     └── Happy with result → Download
                                │
                                ├── Free tier: watermarked PNG (low-res)
                                └── Paid: full-res PNG / print-ready file
```

---

## 4. Features

### 4.1 Core Features (MVP)

#### 4.1.1 City Input

- A single, prominent text input field: **"Enter a city name"**
- Optional secondary field: **"Country"** (helps with disambiguation — e.g., "Valencia, Spain" vs "Valencia, Venezuela")
- Autocomplete suggestions powered by a geocoding API (Nominatim / OpenStreetMap)
- Support for non-Latin city names (Arabic, Japanese, Korean, Chinese, Thai, etc.)

#### 4.1.2 Theme Selector

Display all 17 themes visually as thumbnail cards, not a dropdown:

| Theme | Preview Label |
|-------|---------------|
| `terracotta` | Mediterranean Warmth |
| `noir` | Pure Black & White |
| `midnight_blue` | Navy & Gold |
| `neon_cyberpunk` | Electric Pink & Cyan |
| `blueprint` | Architectural Blueprint |
| `sunset` | Warm Oranges & Pinks |
| `japanese_ink` | Minimalist Ink Wash |
| `warm_beige` | Vintage Sepia |
| `ocean` | Blues & Teals |
| `forest` | Deep Greens & Sage |
| `emerald` | Lush Dark Green |
| `pastel_dream` | Soft Muted Pastels |
| `contrast_zones` | High Contrast Urban |
| `autumn` | Burnt Oranges & Reds |
| `copper_patina` | Oxidized Copper |
| `monochrome_blue` | Single Blue Family |
| `gradient_roads` | Smooth Gradient Shading |

#### 4.1.3 Size / Format Selector

Present as simple size options (not raw pixel values):

| Option | Dimensions | Use case |
|--------|-----------|----------|
| Square | 1:1 | Instagram / digital display |
| Portrait | 3:4 | Standard wall poster |
| Landscape | 4:3 | Desktop / wide format |
| A4 | A4 ratio | Print-ready |

#### 4.1.4 Map Radius

A slider labeled **"City Coverage"** with presets:
- **Neighborhood** (~5 km)
- **City Center** (~10 km) — default
- **Full Metro** (~18 km)
- **Greater Region** (~25 km)

#### 4.1.5 Poster Generation

- On "Generate" click, a backend job runs `create_map_poster.py` with the selected options
- A loading state with animated placeholder is shown (estimated wait: 10–30s)
- The resulting poster is displayed as an inline preview (scaled to fit the viewport)

#### 4.1.6 Download

- **Free tier:** Watermarked PNG at 72 DPI (suitable for digital use only)
- **Paid tier:** Full-resolution PNG at 300 DPI (print-ready), no watermark

---

### 4.2 Advanced Options (Collapsible Panel)

- **Custom display name:** Override the city text shown on the poster (e.g., "東京" instead of "Tokyo")
- **Custom country label:** Override country text on the poster
- **Font family:** Google Fonts selector for non-Latin scripts (e.g., "Cairo" for Arabic, "Noto Sans JP" for Japanese)
- **Custom coordinates:** Override latitude/longitude for the map center (for power users)
- **Custom width/height (inches):** For specific print sizes (max 20 inches each side)

---

### 4.3 Gallery / Inspiration Section

- A curated homepage gallery showing 12–20 pre-generated poster examples (various cities + themes)
- Each gallery item is clickable — clicking opens the editor pre-filled with that city and theme
- Gallery updated periodically to showcase new themes and world cities

---

### 4.4 User Accounts (Post-MVP)

- Email + password or OAuth (Google / GitHub)
- **Poster history:** View and re-download all previously generated posters
- **Saved configurations:** Save theme/size combinations as presets
- **Favorites:** Star designs for later reference

---

### 4.5 Monetization

#### Free Tier (No account required)

- Unlimited poster generation
- Low-resolution (72 DPI) PNG download with watermark
- All 17 themes available for preview
- Up to 3 downloads per day

#### Pro Plan — $5/month or $4/month billed annually

- Unlimited downloads
- Full resolution (300 DPI), no watermark
- All current and future themes
- Poster history (up to 50 stored)
- Priority generation queue (lower wait time)

#### Print Credits — Pay-per-use

- One-time payment of $2.99 per high-res download (no subscription)
- Good for occasional users who don't want a subscription

---

## 5. Technical Architecture

### 5.1 System Overview

```
Browser (React/Next.js)
        │
        ▼
API Gateway (Next.js API routes or FastAPI)
        │
        ├── Auth Service (NextAuth / Supabase Auth)
        ├── Payment Service (Stripe)
        └── Poster Generation Service
                    │
                    ▼
            Python Worker (maptoposter)
                    │
                    ├── Nominatim (Geocoding)
                    ├── OSMnx + OpenStreetMap (Map data)
                    └── Matplotlib (Rendering)
                    │
                    ▼
            Object Storage (S3 / Cloudflare R2)
```

### 5.2 Frontend Stack

- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **State management:** Zustand or React Context
- **Image preview:** Native `<img>` with lazy loading
- **Font previews:** Google Fonts API

### 5.3 Backend Stack

- **API:** FastAPI (Python) — natural fit since the core library is Python
- **Worker queue:** Celery + Redis for async poster generation jobs
- **Database:** PostgreSQL (users, orders, poster metadata)
- **Storage:** Cloudflare R2 or AWS S3 for generated poster files
- **Auth:** Supabase Auth or NextAuth
- **Payments:** Stripe (subscriptions + one-time credits)

### 5.4 Poster Generation Service

The existing `create_map_poster.py` runs as a background job:

```python
# Pseudocode: FastAPI endpoint
@app.post("/generate")
async def generate_poster(params: PosterParams):
    job = celery_task.delay(
        city=params.city,
        country=params.country,
        theme=params.theme,
        distance=params.distance,
        width=params.width,
        height=params.height,
        display_city=params.display_city,
        font_family=params.font_family,
    )
    return {"job_id": job.id}

@app.get("/status/{job_id}")
async def check_status(job_id: str):
    result = celery.AsyncResult(job_id)
    return {"status": result.status, "url": result.result}
```

The frontend polls `/status/{job_id}` every 2 seconds until the job completes.

### 5.5 Caching Strategy

- **Geocoding cache:** Cache Nominatim responses in Redis (city+country → lat/lon) to avoid rate limits
- **Poster cache:** If the exact same city + theme + size + distance combination was generated recently, return the cached result immediately (cache TTL: 24 hours)
- **Tile cache:** OSMnx map data cached per bounding box to speed up repeat generations of the same city

### 5.6 Infrastructure

- **Hosting:** Vercel (frontend) + Railway or Fly.io (Python API + workers)
- **CDN:** Cloudflare for static assets and cached poster delivery
- **Monitoring:** Sentry (errors) + Uptime Robot (availability) + Datadog (performance)

---

## 6. User Interface Design

### 6.1 Homepage Layout

```
┌────────────────────────────────────────────┐
│  🗺 CityPoster        [Log In] [Get Pro]   │
├────────────────────────────────────────────┤
│                                            │
│   Turn any city into a stunning poster.   │
│                                            │
│   ┌──────────────────────────────────┐     │
│   │  🔍 Enter a city name...         │     │
│   └──────────────────────────────────┘     │
│             [Generate Poster →]            │
│                                            │
│   ─────────── Example posters ──────────  │
│   [Paris]  [Tokyo]  [NYC]  [Marrakech]    │
│                                            │
└────────────────────────────────────────────┘
```

### 6.2 Editor / Generator View

```
┌──────────────────────┬─────────────────────┐
│  SETTINGS            │  PREVIEW            │
│                      │                     │
│  City: [Paris     ]  │                     │
│  Country: [France ]  │   [Poster Preview]  │
│                      │                     │
│  Theme:              │                     │
│  [○]noir [●]sunset   │                     │
│  [○]ocean [○]beige   │                     │
│                      │                     │
│  Size: [Portrait ▼]  │                     │
│  Coverage: [──●──]   │                     │
│                      │                     │
│  [▶ Advanced]        │                     │
│                      │                     │
│  [Generate Poster]   │   [↓ Download]      │
└──────────────────────┴─────────────────────┘
```

### 6.3 Key UX Principles

- **One primary action per screen** — the Generate button is always the dominant CTA
- **Progressive disclosure** — advanced options hidden by default, revealed by toggle
- **Optimistic UI** — show a skeleton/loading poster immediately on click; replace with real result when ready
- **Mobile-first** — settings stack vertically on mobile; preview is shown after generation, not side-by-side
- **Instant feedback** — autocomplete on city input to reduce errors before hitting Generate

---

## 7. Non-Functional Requirements

### 7.1 Performance

| Metric | Target |
|--------|--------|
| Homepage load (LCP) | < 1.5s |
| Time to interactive | < 2s |
| Poster generation (p50) | < 20s |
| Poster generation (p95) | < 40s |
| File delivery (CDN cached) | < 500ms |

### 7.2 Scalability

- Worker pool auto-scales based on queue depth (minimum 2 workers, maximum 20)
- Each worker generates one poster at a time; generation is CPU and network-bound
- Horizontal scaling via containerization (Docker + Kubernetes or Railway autoscale)

### 7.3 Availability

- Target: **99.5% uptime** (excluding planned maintenance)
- Map data fetched from OpenStreetMap — fallback: retry with exponential backoff on network errors
- Graceful degradation: if generation fails, show a clear error with "Try again" option

### 7.4 Security

- All user data encrypted at rest (AES-256) and in transit (TLS 1.3)
- Payment data never stored — handled entirely by Stripe
- Generated poster files stored with random UUIDs, not guessable paths
- Rate limiting: max 5 concurrent generations per IP (unauthenticated), 20 per account

### 7.5 Accessibility

- WCAG 2.1 AA compliance
- Theme selector thumbnails include alt text and keyboard navigation
- Loading states announced via ARIA live regions
- Color contrast ratios meet AA standards in all UI components

---

## 8. MVP Scope & Phasing

### Phase 1 — MVP (Weeks 1–6)

- [ ] City input with geocoding
- [ ] 17 theme selector (visual cards)
- [ ] Size selector (4 presets)
- [ ] Map radius slider
- [ ] Async poster generation with loading state
- [ ] Poster preview in browser
- [ ] Free watermarked download
- [ ] Basic landing page with gallery
- [ ] Stripe one-time payment ($2.99) to unlock full-res download for a single poster

### Phase 2 — Growth (Weeks 7–12)

- [ ] User accounts (email + OAuth)
- [ ] Pro subscription plan ($5/month)
- [ ] Poster history
- [ ] Advanced options panel (custom fonts, coordinates, display names)
- [ ] SEO-optimized city pages (e.g., `/poster/paris-france`)
- [ ] Social sharing (Twitter/X, Pinterest cards)

### Phase 3 — Expansion (Months 4–6)

- [ ] Custom theme builder (user can tweak colors and save as a theme)
- [ ] Print fulfillment integration (Printful / Gelato — ship a real poster)
- [ ] Bulk generation (generate all themes for a city at once)
- [ ] Affiliate / referral program
- [ ] API access for developers (B2B tier)

---

## 9. Open Questions

1. **Nominatim rate limits:** The free Nominatim API has strict rate limits. Should we run a self-hosted Nominatim instance, or pay for a commercial geocoding API (e.g., Mapbox, Positionstack) from day one?

2. **OSMnx data freshness:** OSMnx fetches live data from OpenStreetMap on each run. Should we cache map data aggressively to reduce load times, or always fetch fresh data?

3. **Custom themes for free users:** Should free users be locked to a subset of themes, or can they preview all 17 but only download watermarked results?

4. **Print fulfillment:** Is physical print delivery in scope for Phase 1, or strictly Phase 3?

5. **Legal / attribution:** The MIT-licensed `maptoposter` code requires attribution. We should include credit to the original project in the site footer and terms.

---

## 10. Dependencies & Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| OSMnx / Nominatim rate limiting at scale | High | High | Self-host Nominatim; add Redis caching for map data |
| Slow generation times causing drop-off | Medium | High | Cache popular cities; add a job queue with real-time progress |
| OSM data quality issues for smaller cities | Medium | Medium | Allow users to set custom coordinates as a fallback |
| Stripe payment failures | Low | High | Test thoroughly in staging; use Stripe's retry logic |
| Copyright concerns on generated posters | Low | Medium | Posters are derived from OSM data (ODbL license) — include correct attribution |

---

## 11. Attribution & Licensing

CityPoster is built on top of the open-source `maptoposter` project (MIT License, © originalankur). The following must be included in the product:

- Footer credit: *"Powered by maptoposter (MIT License)"* with link to the GitHub repo
- Map data attribution: *"© OpenStreetMap contributors"* on all generated posters (already included by the original script)
- ODbL license compliance for OpenStreetMap data usage

---

*Document owner: [Your Name]*  
*Last updated: March 14, 2026*
