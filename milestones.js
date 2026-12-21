/* Milestones, one list per project, kept in the same Firestore the threads use.
   The page is static, so this speaks the same unauthenticated REST calls relay.js
   makes: read a thread's milestones, create one, flip one. The rules allow create
   and update under a thread and refuse delete, so a milestone is hidden by a flag
   rather than removed. Nothing here invents a milestone: the seed lists below were
   written from the project's own workstream, and a project with nothing recorded
   opens on an empty state that says so. */
(function () {
    var CFG = window.NWH_RELAY || {};
    var ROOT = "https://firestore.googleapis.com/v1/projects/" + (CFG.projectId || "") +
        "/databases/(default)/documents";

    /* t: title, d: date (only where the record gives one), done: met or open,
       p: the phase it belongs to, po: the phase's place in the order, s: "now" when
       the record shows it under way. A project's seeds are its feature history, so
       they carry a version: a newer set replaces an older one on the next open. */
    var SEED_V = 2;
    /* a project's list carries its own version, so rebuilding one project's history
       replaces that project's rows only and leaves every other project's ticks alone */
    var SEED_VS = { CDTTA: 3, ELITESPIN: 3, FLEXIFIT: 3, FXARCH: 3, GAMEIDEA: 3, JOBPOSTIN: 3, KMP: 3, NISH: 3, NWH: 3, PIXELSHOP: 3, SIGNBOARD: 3, SOULTT: 3, SWEETS: 3, TTANALYSIS: 3, TTCOACH: 3, TTMENTOR: 3, TTREFLEX: 3, TTROBO: 3, WEBELLZ: 3, ZEPTO: 3, ACCDO: 3 };
    function seedV(code) { return SEED_VS[code] || SEED_V; }
    var SEEDS = {
        ZEPTO: [
            { t: "Payout maths checked: slots, per-order rates and the bonus fine print", d: "2026-10-12", done: true, p: "1. Delivery partner, 12 Oct to now", po: 1 },
            { t: "Slots fitted around academy hours", done: false, p: "1. Delivery partner, 12 Oct to now", po: 1 },
            { t: "The signup form finished", done: false, p: "1. Delivery partner, 12 Oct to now", po: 1 }
        ],
        NISH: [
            { t: "Portfolio presented under the nish personal brand, not the agency name", d: "2026-10-10", done: true, p: "1. Personal brand, 10 Oct", po: 1 },
            { t: "Personal n-logo as the avatar", d: "2026-10-10", done: true, p: "1. Personal brand, 10 Oct", po: 1 },
            { t: "Behance portfolio on the nish template", d: "2026-10-10", done: true, p: "1. Personal brand, 10 Oct", po: 1 },
            { t: "LinkedIn rebuilt around the case studies", done: false, p: "2. Channels", po: 2 },
            { t: "Instagram as the visual showcase", done: false, p: "2. Channels", po: 2 },
            { t: "One case study per brand", done: false, p: "2. Channels", po: 2 },
            { t: "The portfolio site", done: false, p: "2. Channels", po: 2 }
        ],
        TTMENTOR: [
            { t: "Foundation, Firebase locked to his Gmail, and the player roster", done: false, p: "1. Mentor app, 23 Sep", po: 1, s: "now" },
            { t: "Player videos through Google Drive", done: false, p: "1. Mentor app, 23 Sep", po: 1 },
            { t: "One-shot AI analysis on upload with 24-hour auto-delete", done: false, p: "1. Mentor app, 23 Sep", po: 1 },
            { t: "Per-player saved mentor chat", done: false, p: "1. Mentor app, 23 Sep", po: 1 },
            { t: "Google sign-in working outside the preview", done: false, p: "1. Mentor app, 23 Sep", po: 1 },
            { t: "The Verified Coach Access fallback removed", done: false, p: "1. Mentor app, 23 Sep", po: 1 }
        ],
        ADK: [
            /* the whole record, in the order it happened: every phase from the first
               custom build to today, with the features inside each phase. Written from
               the project's own workstream (alphadentkart-delivery) and its states. */
            { t: "Custom build on the Railway preview, through Part 15", d: "2026-10-02", done: true, p: "1. Custom build, 2 to 12 Oct", po: 1 },
            { t: "Client data synced into the custom build", d: "2026-10-02", done: true, p: "1. Custom build, 2 to 12 Oct", po: 1 },
            { t: "Client rejected it; a fresh v1 agreed", d: "2026-10-12", done: true, p: "1. Custom build, 2 to 12 Oct", po: 1 },

            { t: "Fresh v1 rebuilt end to end", d: "2026-10-14", done: true, p: "2. v1 rebuild, 12 to 14 Oct", po: 2 },
            { t: "Catalogue and pricing loaded: 2,836 products", d: "2026-10-14", done: true, p: "2. v1 rebuild, 12 to 14 Oct", po: 2 },

            { t: "Redesign, policy pages, Homepage Studio, promo banners", d: "2026-10-17", done: true, p: "3. Launch on Render, 17 to 21 Oct", po: 3 },
            { t: "Product images copied to R2", d: "2026-10-20", done: true, p: "3. Launch on Render, 17 to 21 Oct", po: 3 },
            { t: "Customer admin and WordPress order import", d: "2026-10-21", done: true, p: "3. Launch on Render, 17 to 21 Oct", po: 3 },
            { t: "v1 release live on Render", d: "2026-10-21", done: true, p: "3. Launch on Render, 17 to 21 Oct", po: 3 },
            { t: "Admin redesign and the alphadentkart-v2 repo", d: "2026-10-21", done: true, p: "3. Launch on Render, 17 to 21 Oct", po: 3 },

            { t: "Supplier portal", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Audit fixes from the security pass", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Order emails", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Delivery selector and the Sunday rule", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Supplier removal with two-step confirmation", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Buyer sign-in repaired", d: "", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Variant fixes deployed", d: "2026-11-04", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Stock and inventory batch deployed", d: "2026-11-05", done: true, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },
            { t: "Railway production move", d: "", done: false, p: "4. Supplier portal and stability, 23 Oct to 5 Nov", po: 4 },

            { t: "Colour on all six Why cards", d: "", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Variation additional images", d: "", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Specifications split", d: "", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Quantity discount tiers", d: "", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Mobile polish across the pages", d: "", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Six-section product content rollout", d: "2026-11-20", done: true, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },
            { t: "Boxed brand section", d: "", done: false, p: "5. Client admin requests, 6 to 20 Nov", po: 5 },

            { t: "Store restored on the client's Neon", d: "2026-11-27", done: true, p: "6. Go-live run-up, 27 Nov to 4 Dec", po: 6 },
            { t: "Six-section content split", d: "", done: true, p: "6. Go-live run-up, 27 Nov to 4 Dec", po: 6 },
            { t: "Go-live pre-flight", d: "", done: true, p: "6. Go-live run-up, 27 Nov to 4 Dec", po: 6 },
            { t: "Delivery toggle and fees", d: "", done: true, p: "6. Go-live run-up, 27 Nov to 4 Dec", po: 6 },
            { t: "Notify me on out-of-stock products", d: "2026-12-04", done: true, p: "6. Go-live run-up, 27 Nov to 4 Dec", po: 6 },

            { t: "Backup and restore", d: "2026-12-07", done: true, p: "7. Delivery run, 7 to 12 Dec", po: 7 },
            { t: "Content and pricing frozen", d: "", done: true, p: "7. Delivery run, 7 to 12 Dec", po: 7 },
            { t: "Final process order", d: "", done: true, p: "7. Delivery run, 7 to 12 Dec", po: 7 },
            { t: "Paste fix live", d: "2026-12-11", done: true, p: "7. Delivery run, 7 to 12 Dec", po: 7 },
            { t: "Category already-exists fix live", d: "2026-12-12", done: true, p: "7. Delivery run, 7 to 12 Dec", po: 7 },
            { t: "Special shipping branch, built and waiting on his deploy", d: "", done: false, s: "now", p: "7. Delivery run, 7 to 12 Dec", po: 7 },

            { t: "Read-only owner monitor live", d: "2026-12-12", done: true, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "Client's catalogue update watched with no interference", d: "2026-12-14", done: true, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "Domain switch to alphadentkart.com", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "One real Razorpay payment through the live store", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "PhonePe working on the live store", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "Merge the 112 duplicate categories", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "Full sweep for small issues across admin and storefront", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 },
            { t: "Android and iOS builds", d: "", done: false, p: "8. Monitoring and handover, 12 Dec to now", po: 8 }
        ],
        ACCDO: [
            /* every ask in the Accadon record, one row each: the brand and prompt phase,
               the custom build and first live, the Playinga-parity run, the branch work,
               and what still waits on him. Met only where it went live. */
            { t: "Academy brand and the platform plan", d: "2026-09-29", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Website prompts v1 to v4 built from his references", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Dashboard with players, coaches, CRM, payments, skills, subscriptions, locations and a Courses tab", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Parent login with each kid's own dashboard", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Role logins with auto role detection from one mobile login", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Google sign-in", done: true, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Tournament match journal with pre and post-match notes and performance stats", done: false, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Real SMS one-time-code login (needs Firebase Blaze)", done: false, p: "1. Brand and prompts, 28 to 29 Sep", po: 1 },
            { t: "Custom build like ADK instead of Arena", d: "2026-10-14", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Landing page with the inquiry form", d: "2026-10-15", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Live board of public tournaments as one compact status strip", d: "2026-10-15", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Five launch sports: table tennis, badminton, football, cricket, pickleball", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Per-sport research pack in one tabbed link", d: "2026-10-15", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Superadmin console with the agreed six pages", d: "2026-10-17", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Superadmin opens any academy and logs in as it, with an audit log", d: "2026-10-17", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Separate login pages for academy owners and tournament organisers", d: "2026-10-16", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Academy onboarding profile form, step by step", d: "2026-10-16", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Player and parent login and signup", d: "2026-10-17", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Packages and plans, every academy starting on a free tier", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Academy website builder with 11 templates", d: "2026-10-18", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Organisers register and run tournaments without an academy", d: "2026-10-18", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "All demo and dummy links and pages removed", d: "2026-10-18", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Draws and match scoring", d: "2026-10-18", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Coach batches and assessments", d: "2026-10-18", done: true, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Every Playinga workflow from his 44 screenshots", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2, s: "now" },
            { t: "Six tournament formats", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2, s: "now" },
            { t: "Organiser creation flow with a venue map picker", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2, s: "now" },
            { t: "Umpire role with allocated matches", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Parent view with real rank, record and matches", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2, s: "now" },
            { t: "Entry-fee payments", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Email and WhatsApp notifications", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Custom domains for academy sites", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "Self-serve plan upgrade", done: false, p: "2. Custom build and first live, 14 to 18 Oct", po: 2 },
            { t: "UI kit page to try the whole design", d: "2026-12-05", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Tournament creation wizard inside the real Create tournament form", d: "2026-12-07", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "3D isometric arena step for table tennis", d: "2026-12-07", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Per-category prizes with his celebration clips", d: "2026-12-07", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "11-point game scores with walkover and retired", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Bracket tree for the public page and the admin, balanced connectors", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "League tables with the score-update popup", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Per-category draws", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Registration form with a share link", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Text scramble and reveal on every page and tab switch", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Self-hosted fonts: Space Grotesk, Archivo, Noto Sans", d: "2026-12-11", done: true, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Wizard for badminton, football, cricket and pickleball", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Light and dark theme with a sun and moon toggle, light default", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "One Login button with Player/Parent, Tournament organizer and Academy", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Academy approval gate with Approve and Reject", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Plans with student caps and an academy Student requests list", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Website only on the Professional plan", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Hidden plans removed", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Unlimited free tournaments for organisers", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Motion pass from his transition video", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Public tournament page with category, Draw, Matches and Standings tabs", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3, s: "now" },
            { t: "Self-scoring and umpire checkboxes on a match", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Umpire list by email with its own umpiring view", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Venue map location with a Get location button", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Smooth page transitions", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Google-only sign-in", done: false, p: "3. Playinga parity and the UI kit, 3 to 11 Dec", po: 3 },
            { t: "Ten-tab tournament workspace", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Venues and courts", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Co-organiser and umpire grants with an Umpiring page", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "More options: Branding, Sponsors, Streams, Finances, Gallery", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Notification bell", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Role spec pages", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Test-only Sign in as, five demo roles", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "One shell for the whole app", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Every listed workflow driven end to end against the database", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Roam design restyle with palette, contrast and radius audits at zero", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Demo logins on every sign-in page", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Superadmin Forgot password with a recovery code", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Players page restyle with tiles and list parity", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "No player ID shown by default", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Design page with every component section", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Umpire desk seeded with the Winter Round Robin", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Collapsible and minimisable sidebar", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Manual walk-in entry", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Sign-in history", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Motion-only pass with reduced-motion frames identical to his build", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "A tournament page of its own, not a dropdown", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Player-centric view: own entry, category, next match, court and time, results, standing", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4, s: "now" },
            { t: "Gap list against Playinga and STADIUM", done: false, p: "4. The Playinga-standard workspace, 14 to 16 Dec", po: 4 },
            { t: "Deploy the waiting branch to Render", done: false, p: "5. Waiting on his word", po: 5, s: "now" },
            { t: "Superadmin Google email and OAuth Client ID", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Mobile sidebar fix: proper workspace fix or collapse on tournament pages", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "District and ranked/non-ranked fields", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Overview as the academy landing page", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Squarer or round phone icon tiles", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Deciding set at 5", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Groups threshold", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Demo date", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Brand kit sign-off and the logo files", done: false, p: "5. Waiting on his word", po: 5 },
            { t: "Revoke the committed Firebase Admin key", done: false, p: "5. Waiting on his word", po: 5 }
        ],
        ELITESPIN: [
            { t: "Website and player app built from scratch, separate from TTCOACH and Accadon", done: true, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Five roles: super admin, owner, head coach and coach, mentor, parent and player", done: true, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Discussion chat for head coach, coaches and mentor only, admin watching hidden", done: true, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Landing page from the academy's own board artwork", done: true, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Faces in the board artwork never cropped", done: true, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Skill tracking from the coach handbook: 8 colour bands, badges and Player Passport", done: false, p: "1. Scope and landing, 22 to 31 Oct", po: 1, s: "now" },
            { t: "Four-week reviews, ladders and house points", done: false, p: "1. Scope and landing, 22 to 31 Oct", po: 1 },
            { t: "Live at elitespintta.in with every page on its own URL", d: "2026-12-03", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Google sign-in", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Database writes locked to staff", d: "2026-12-03", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Sheet sync both ways with a full backup and Excel download", d: "2026-12-03", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Plans, pricing and session counting", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Register codes and the attendance register", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Skill assessment on 66 drills with coach notes, a rallies box and dictation", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Renewal and session notifications", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Subscription tab with Update payment", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Redesigned dashboard with summary cards and needs-attention", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Player rows with sessions left, renewal and paid colours", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Remind as a WhatsApp draft he sends", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "+ Child only on parent accounts", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Convert to Player on trial cards", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Delete Payment on the billing log", d: "2026-12-05", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Edit Payment and Edit Cycle", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Renewal as start plus 30 days, joining-date edits recalculating cycles", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Paused players greyed with a reason", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Session usage log and subscription history popup", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Player photo upload on the admin form", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Install App button with the iPhone guide", d: "2026-12-04", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Paid-on date alone marks a payment paid", d: "2026-12-06", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Tournament Assess: player adds tournaments and matches, coach sees them in Assessments", d: "2026-12-08", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Paid-date month columns in Players", d: "2026-12-08", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Duplicate-name warning on Add Player", d: "2026-12-08", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Disconnect from parent inside Edit", d: "2026-12-08", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Rating undo by tapping again or the x", d: "2026-12-08", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Took defaults to the player's batch coach", d: "2026-12-11", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Admin-only Tiles and List switch with one-line rows and a session bar", d: "2026-12-15", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Read retry with backoff and a Retry bar", d: "2026-12-15", done: true, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Paused badge kept in list view", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "List view carries the five fields tiles show: joined, attendance, racket, parent phone, second timing", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "Daily class reminder with I'm in and I can't, and coach approval before anything moves", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "Skill picker as a full page of skill tiles", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "Level-upgrade rule", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "The 66 missing register days", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2, s: "now" },
            { t: "Repair Joined dates on the 10 renewed players", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Old payment history from before 5 Dec", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Parent account convertible to a player from the self option", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Per-player discount, regular or one-time", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Player and parent self photo upload", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Locked reads so a parent sees only their own children", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Gemini key locked to Gemini only", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Playo table booking and event pages", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Guided Coach Chat", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 },
            { t: "Landing copy at international standard in his own voice", done: false, p: "2. Live app, players and money, 3 to 11 Dec", po: 2 }
        ],
        FLEXIFIT: [
            { t: "Logo final artwork in every lockup, colour and one-colour version", d: "2026-11-17", done: true, p: "1. Mark and directions, 22 Sep to 10 Nov", po: 1 },
            { t: "Client's final mark: Stylescape 2 with PHYSIO, REHAB, RECOVER", d: "2026-11-10", done: true, p: "1. Mark and directions, 22 Sep to 10 Nov", po: 1 },
            { t: "Brand guidelines PDF", d: "2026-11-17", done: true, p: "1. Mark and directions, 22 Sep to 10 Nov", po: 1 },
            { t: "Logo animation cropped to the logo-forming ending", d: "2026-11-17", done: true, p: "1. Mark and directions, 22 Sep to 10 Nov", po: 1 },
            { t: "Hoarding and standee crop with the excess removed", d: "2026-11-17", done: true, p: "1. Mark and directions, 22 Sep to 10 Nov", po: 1 },
            { t: "Business card with the client's real doctor names and numbers", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2, s: "now" },
            { t: "A4 letterhead with the real details", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2, s: "now" },
            { t: "Envelope with the real details", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2, s: "now" },
            { t: "Stationery mockup on his supplied layout", d: "2026-11-17", done: true, p: "2. Stationery and applications, 17 to 20 Nov", po: 2 },
            { t: "Building hoarding, print ready", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2 },
            { t: "Advertisement visuals", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2 },
            { t: "Full brand set beyond the logo", done: false, p: "2. Stationery and applications, 17 to 20 Nov", po: 2 },
            { t: "Alexandria as the supporting font inside the guidelines", done: false, p: "3. Waiting on him or the client", po: 3, s: "now" },
            { t: "RECOVER changed to RECOVERY everywhere", done: false, p: "3. Waiting on him or the client", po: 3, s: "now" },
            { t: "Social profile images that do not look like Facebook or Flipkart", done: false, p: "3. Waiting on him or the client", po: 3 },
            { t: "QR on the card: both branch addresses or one per card", done: false, p: "3. Waiting on him or the client", po: 3 },
            { t: "Printer specs and hoarding measurements", done: false, p: "3. Waiting on him or the client", po: 3 }
        ],
        SOULTT: [
            { t: "Saves that report a cloud write failure instead of a false Saved", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Image uploads auto-compressed under 150 KB", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Pricing that stays after a hard refresh", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Firebase Auth on the admin", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Firestore rules authored and emulator-verified", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Owner runbook and the set-admin-claim script", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "Named Firestore database targeting kept in the merge", d: "2026-10-03", done: true, p: "1. Admin saves that tell the truth, 2 Oct", po: 1 },
            { t: "Inquiries kept and restorable by the admin", done: false, p: "1. Admin saves that tell the truth, 2 Oct", po: 1, s: "now" },
            { t: "His own git fetch and log check of the fix", done: false, p: "2. Waiting on him", po: 2 },
            { t: "Firestore database dropdown screenshot", done: false, p: "2. Waiting on him", po: 2 },
            { t: "Merge the pull request", done: false, p: "2. Waiting on him", po: 2 },
            { t: "Deploy the rules and grant the admin claim", done: false, p: "2. Waiting on him", po: 2 }
        ],
        CDTTA: [
            { t: "Phase-one requirements page, phone readable", d: "2026-12-13", done: true, p: "1. Phase one requirements, 13 Dec", po: 1 },
            { t: "His confirmation of the requirements", done: false, p: "1. Phase one requirements, 13 Dec", po: 1 },
            { t: "Answers to Q14, Q15 and the district scope", done: false, p: "1. Phase one requirements, 13 Dec", po: 1 },
            { t: "Logins for the association and each club, with privileges per level", done: false, p: "2. The build", po: 2 },
            { t: "Three announcement types: district, club, coach", done: false, p: "2. The build", po: 2 },
            { t: "Three tournament types with a defined host and visibility", done: false, p: "2. The build", po: 2 },
            { t: "Club data private to the club", done: false, p: "2. The build", po: 2 },
            { t: "Public landing page with events and academies", done: false, p: "2. The build", po: 2 },
            { t: "Organizer creates and allocates a tournament", done: false, p: "2. The build", po: 2 },
            { t: "Entry form and entry status for anyone with a login", done: false, p: "2. The build", po: 2 },
            { t: "Categories, match styles and day and time per category", done: false, p: "2. The build", po: 2 },
            { t: "Umpire by name or email takes a table and updates the score", done: false, p: "2. The build", po: 2 },
            { t: "Result lands on both players' profiles", done: false, p: "2. The build", po: 2 },
            { t: "Umpire-scored or self-scored chosen per tournament", done: false, p: "2. The build", po: 2 },
            { t: "Player writes his own post-match note", done: false, p: "2. The build", po: 2 },
            { t: "Tournament matches as the record, not everyday assessments", done: false, p: "2. The build", po: 2 }
        ],
        KMP: [
            { t: "Interactive 3D-city test site", d: "2026-11-16", done: true, p: "1. Test site, 16 Nov", po: 1 },
            { t: "Six procedural demo models, labelled illustrative", d: "2026-11-16", done: true, p: "1. Test site, 16 Nov", po: 1 },
            { t: "Desktop and mobile Chrome tests", d: "2026-11-16", done: true, p: "1. Test site, 16 Nov", po: 1 },
            { t: "Free Firebase and Cloudinary as the stack", d: "2026-11-17", done: true, p: "2. Backend and admin", po: 2 },
            { t: "Admin panel to upload projects, photos and 3D models", done: false, p: "2. Backend and admin", po: 2, s: "now" },
            { t: "Real KMP logo and project photos", done: false, p: "2. Backend and admin", po: 2 },
            { t: "Verified business details", done: false, p: "2. Backend and admin", po: 2 },
            { t: "His phone review of the demo", done: false, p: "2. Backend and admin", po: 2 }
        ],
        SIGNBOARD: [
            { t: "Tamil and Malayalam boards from the CAD layout, true vector at 1:10", d: "2026-10-19", done: true, p: "1. The boards, 18 to 19 Oct", po: 1 },
            { t: "Dimensions on every line, seams aligned on the 29 ft tick", d: "2026-10-19", done: true, p: "1. The boards, 18 to 19 Oct", po: 1 },
            { t: "Side names on every panel", d: "2026-10-19", done: true, p: "1. The boards, 18 to 19 Oct", po: 1 },
            { t: "Tamil (Erode) set at 3 ft", d: "2026-12-12", done: true, p: "1. The boards, 18 to 19 Oct", po: 1 },
            { t: "Malayalam (Thiruvananthapuram North) set at the same height", done: false, p: "2. Open", po: 2 },
            { t: "Malayalam spelling and lettering confirmed", done: false, p: "2. Open", po: 2 },
            { t: "Erode licensee name and board size confirmed", done: false, p: "2. Open", po: 2 },
            { t: "AN IRCTC INITIATIVE as original artwork, not typeset", done: false, p: "2. Open", po: 2 },
            { t: "The corrupted CorelDRAW file resolved", done: false, p: "2. Open", po: 2 }
        ],
        JOBPOSTIN: [
            { t: "Eight card types from his first reference", d: "2026-10-17", done: true, p: "1. The base style, 17 Oct", po: 1 },
            { t: "Glossy, light-card and agency styles on top", d: "2026-10-17", done: true, p: "1. The base style, 17 Oct", po: 1 },
            { t: "Guide PDF for the style system", d: "2026-10-17", done: true, p: "1. The base style, 17 Oct", po: 1 },
            { t: "Direction locked", done: false, p: "2. Open", po: 2 },
            { t: "Design platform confirmed", done: false, p: "2. Open", po: 2 },
            { t: "Monthly post set built on the base style", done: false, p: "2. Open", po: 2 }
        ],
        GAMEIDEA: [
            { t: "Story: five friends split onto five terrains, coordinating to meet again", d: "2026-10-18", done: true, p: "1. Story and reference, 18 Oct", po: 1 },
            { t: "His five-character image locked as the reference", d: "2026-10-18", done: true, p: "1. Story and reference, 18 Oct", po: 1 },
            { t: "Forest demo stages 1 to 3 on Vercel", d: "2026-10-18", done: true, p: "1. Story and reference, 18 Oct", po: 1 },
            { t: "Final Phase 1 Arena Code prompt handed over", d: "2026-10-19", done: true, p: "1. Story and reference, 18 Oct", po: 1 },
            { t: "Arena Code build he accepts", done: false, p: "2. Open", po: 2 },
            { t: "Coordination puzzles across the five terrains", done: false, p: "2. Open", po: 2 },
            { t: "Online multiplayer or solo with AI", done: false, p: "2. Open", po: 2 },
            { t: "Platform for the full game", done: false, p: "2. Open", po: 2 }
        ],
        TTROBO: [
            { t: "V1 portable pipe spec", d: "2026-10-14", done: true, p: "1. Spec and parts, 14 Oct to 14 Dec", po: 1 },
            { t: "Bill of materials re-priced under 10,000 rupees", d: "2026-12-14", done: true, p: "1. Spec and parts, 14 Oct to 14 Dec", po: 1 },
            { t: "Launch-head fit drawing, every dimension sourced or marked to measure", d: "2026-12-14", done: true, p: "1. Spec and parts, 14 Oct to 14 Dec", po: 1 },
            { t: "Fit-check gauge STL to print first", d: "2026-12-14", done: true, p: "1. Spec and parts, 14 Oct to 14 Dec", po: 1 },
            { t: "ESP32-S3 chosen as the controller", d: "2026-11-21", done: true, p: "1. Spec and parts, 14 Oct to 14 Dec", po: 1 },
            { t: "Printer access and bed size answered", done: false, p: "2. Build", po: 2 },
            { t: "Parts measured and the bill of materials locked", done: false, p: "2. Build", po: 2 },
            { t: "CAD for every printed part", done: false, p: "2. Build", po: 2 },
            { t: "One part printed and the fit checked", done: false, p: "2. Build", po: 2 },
            { t: "All parts bought", done: false, p: "2. Build", po: 2 },
            { t: "Flutter app over BLE and the ESP32 web UI", done: false, p: "2. Build", po: 2 },
            { t: "Apple developer account for iOS", done: false, p: "2. Build", po: 2 }
        ],
        TTREFLEX: [
            { t: "Six pods, ESP32, RGB ring, mechanical button and an app", d: "2026-11-25", done: true, p: "1. Spec and enclosure, 13 to 25 Nov", po: 1 },
            { t: "Pod box v5: 140 mm, frosted top, four switch towers, retainer ring", d: "2026-11-25", done: true, p: "1. Spec and enclosure, 13 to 25 Nov", po: 1 },
            { t: "His OK on the v5 layout", done: false, p: "2. Build", po: 2 },
            { t: "His real switch measured with a caliper", done: false, p: "2. Build", po: 2 },
            { t: "Two or three Bangalore print quotes", done: false, p: "2. Build", po: 2 },
            { t: "One prototype pod printed", done: false, p: "2. Build", po: 2 },
            { t: "Electronics bought", done: false, p: "2. Build", po: 2 },
            { t: "The app", done: false, p: "2. Build", po: 2 }
        ],
        TTCOACH: [
            { t: "Animated coaching site with public pages, dashboards and an enquiry flow", done: false, p: "1. Coaching site, 22 Sep", po: 1, s: "now" },
            { t: "Firebase Auth and Firestore on the existing build", done: false, p: "1. Coaching site, 22 Sep", po: 1, s: "now" },
            { t: "Fabricated testimonials, claims and conflicting prices stripped out", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Landing rewritten in his coach voice, much shorter", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Coach navigation cut down from 15 items", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Parent screens down to one obvious next action", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "An admin that can create, edit and delete", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Deployed to Vercel", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Brand name settled", done: false, p: "1. Coaching site, 22 Sep", po: 1 },
            { t: "Full role and feature scope: super admin, office admin, coach, parent and player", d: "2026-10-06", done: true, p: "2. Academy management app, 6 Oct", po: 2 },
            { t: "Eleven screens for four roles designed in Arena", done: false, p: "2. Academy management app, 6 Oct", po: 2, s: "now" },
            { t: "Mobile screens redone so batch cards and the skill scale fit", done: false, p: "2. Academy management app, 6 Oct", po: 2 },
            { t: "Built in AI Studio", done: false, p: "2. Academy management app, 6 Oct", po: 2 }
        ],
        TTANALYSIS: [
            { t: "Browser prototype with four-corner calibration", d: "2026-10-29", done: true, p: "1. Prototype, 29 Oct", po: 1 },
            { t: "Detection check on his clips: body, ball, table outline", d: "2026-10-29", done: true, p: "1. Prototype, 29 Oct", po: 1 },
            { t: "Ten-part pre-build plan", d: "2026-11-18", done: true, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Ball tracking tested on his match video", d: "2026-11-18", done: true, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Twelve-page UI with mobile layouts", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2, s: "now" },
            { t: "Ball tracking reliable enough for bounce and landing maps", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2, s: "now" },
            { t: "Automatic rally cuts", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Serve, receive, third and fifth ball maps linked to clips", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Automatic scoring matched to an umpire board", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Google sign-in to save data", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2 },
            { t: "Low-quality saved video with high-quality live analysis", done: false, p: "2. PongLens depth, 17 to 18 Nov", po: 2 }
        ],
        WEBELLZ: [
            { t: "Story-format case studies: ADK, Pachamama, Thought Process", d: "2026-10-05", done: true, p: "1. Case studies and brand, 5 to 6 Oct", po: 1 },
            { t: "Webellz brand guidelines v2 and Brand Story v4", d: "2026-10-05", done: true, p: "1. Case studies and brand, 5 to 6 Oct", po: 1 },
            { t: "29-brand catalogue assembled from his own files", d: "2026-10-05", done: true, p: "1. Case studies and brand, 5 to 6 Oct", po: 1 },
            { t: "Explainer video v6 with fixed type and margins", done: false, p: "1. Case studies and brand, 5 to 6 Oct", po: 1, s: "now" },
            { t: "3D designer Nish character with poses and outfits", done: false, p: "1. Case studies and brand, 5 to 6 Oct", po: 1, s: "now" },
            { t: "ADK case study redone in the new story format", done: false, p: "2. Open", po: 2 },
            { t: "Photoreal mockups resumed on his go", done: false, p: "2. Open", po: 2 },
            { t: "Master portfolio PDF v4 verdict", done: false, p: "2. Open", po: 2 },
            { t: "Portfolio website", done: false, p: "2. Open", po: 2 },
            { t: "LinkedIn and Behance rollout", done: false, p: "2. Open", po: 2 }
        ],
        PIXELSHOP: [
            { t: "Runnable 3D isometric build, 30 of 30 tests green", d: "2026-10-01", done: true, p: "1. Prototype, 26 Sep to 1 Oct", po: 1 },
            { t: "Town, river, bridge, train, four shops and catalogue to cart", d: "2026-10-01", done: true, p: "1. Prototype, 26 Sep to 1 Oct", po: 1 },
            { t: "Firebase and Google sign-in", d: "2026-10-01", done: true, p: "1. Prototype, 26 Sep to 1 Oct", po: 1 },
            { t: "Catalogue reads open, admin writes locked", d: "2026-10-01", done: true, p: "1. Prototype, 26 Sep to 1 Oct", po: 1 },
            { t: "User and admin dashboards", done: false, p: "2. Round two and three", po: 2, s: "now" },
            { t: "E-commerce checkout", done: false, p: "2. Round two and three", po: 2, s: "now" },
            { t: "Billboard", done: false, p: "2. Round two and three", po: 2, s: "now" },
            { t: "Walking NPCs and the dog and cat bridge logic", done: false, p: "2. Round two and three", po: 2 },
            { t: "Game Corner with three mini-games and per-user scores", done: false, p: "2. Round two and three", po: 2 },
            { t: "Order button wired to the client's WhatsApp number", done: false, p: "2. Round two and three", po: 2 },
            { t: "Vercel deploys unblocked", done: false, p: "2. Round two and three", po: 2 },
            { t: "Mobile shop interior and joystick fixed", done: false, p: "2. Round two and three", po: 2 }
        ],
        FXARCH: [
            { t: "Interactive 3D city live on GitHub Pages", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Orbit, zoom, fly and the compass", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Plot filters: roadside, corner, centre block", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Day and night with the project lit at night", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Moving traffic, people, metro and train", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Low-poly trees from his own pack", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Demo admin page saving in the browser", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Side menu that focuses a project and blurs the rest", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Open project button above the building", d: "2026-10-14", done: true, p: "1. The 3D city, 13 to 14 Oct", po: 1 },
            { t: "Admin on free Firebase with models on Cloudinary", done: false, p: "2. Production and admin", po: 2, s: "now" },
            { t: "Interiors and the walkthrough visible", done: false, p: "2. Production and admin", po: 2 },
            { t: "Projects proportionate to the city", done: false, p: "2. Production and admin", po: 2 },
            { t: "Real F(x) projects and a domain", done: false, p: "2. Production and admin", po: 2 }
        ],
        NWH: [
            { t: "Home with what needs your word, newest first", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Projects list with every project and its stage", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "A page per project with Overview, Chat, Milestones and Folder", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Details sheet with Code, Stage, Blocker, Seat, Tags and Pinned items", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Details sheet that scrolls inside itself with Close held at the top", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Milestones page per project, grouped in phases with counts", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Tick a milestone, and the tick persists", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Add a milestone of your own", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Header that reserves its real measured height", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Wordmark Nish in the header on a phone", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Installable app with manifest, service worker and icons", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Live on GitHub Pages as the app", d: "2026-12-21", done: true, p: "1. The hub, 21 Dec", po: 1 },
            { t: "Every project filled with its feature-level milestones", done: false, p: "2. Open", po: 2, s: "now" },
            { t: "Every project conversation carried into its own chat", done: false, p: "2. Open", po: 2, s: "now" },
            { t: "Install confirmed on his phone", done: false, p: "2. Open", po: 2 },
            { t: "His own mark as the app icon", done: false, p: "2. Open", po: 2 }
        ],
        SWEETS: [
            { t: "Homepage design preview in the heritage style", d: "2026-10-27", done: true, p: "1. Store, 27 Oct", po: 1 },
            { t: "Weight choices with a price per weight", done: false, p: "2. Build", po: 2 },
            { t: "Sweets, snacks and combo sections", done: false, p: "2. Build", po: 2 },
            { t: "Cart and checkout", done: false, p: "2. Build", po: 2 },
            { t: "Coupons", done: false, p: "2. Build", po: 2 },
            { t: "Order tracking", done: false, p: "2. Build", po: 2 },
            { t: "WhatsApp support", done: false, p: "2. Build", po: 2 },
            { t: "Name, prices and business details from the client", done: false, p: "2. Build", po: 2 }
        ],
    };

    function ready() { return !!(CFG.projectId && CFG.apiKey); }

    function slug(code) {
        return String(code).toLowerCase().replace(/[^a-z0-9_-]/g, "");
    }

    function base(code) { return "/threads/" + slug(code) + "/milestones"; }

    function url(path, extra) {
        return ROOT + path + "?key=" + encodeURIComponent(CFG.apiKey) + (extra ? "&" + extra : "");
    }

    function newId() {
        var s = "ms";
        for (var i = 0; i < 12; i++) s += Math.floor(Math.random() * 36).toString(36);
        return s + Date.now().toString(36);
    }

    function toFields(obj) {
        var out = {};
        for (var k in obj) {
            if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
            var v = obj[k];
            out[k] = typeof v === "boolean" ? { booleanValue: v }
                : typeof v === "number" ? { integerValue: String(Math.round(v)) }
                : { stringValue: String(v == null ? "" : v) };
        }
        return out;
    }

    function fromDoc(doc) {
        var out = { id: (doc.name || "").split("/").pop() };
        var f = doc.fields || {};
        for (var k in f) {
            if (!Object.prototype.hasOwnProperty.call(f, k)) continue;
            var v = f[k];
            out[k] = "booleanValue" in v ? v.booleanValue
                : "integerValue" in v ? Number(v.integerValue)
                : "stringValue" in v ? v.stringValue
                : "timestampValue" in v ? v.timestampValue : "";
        }
        return out;
    }

    function list(code) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        return fetch(url(base(code), "pageSize=200"), { cache: "no-store" })
            .then(function (r) {
                if (!r.ok) throw new Error("read-" + r.status);
                return r.json();
            })
            .then(function (data) { return (data.documents || []).map(fromDoc); });
    }

    /* Create or replace one milestone. */
    function write(code, id, fields) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        return fetch(url(base(code) + "/" + id), {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fields: toFields(fields) })
        }).then(function (r) {
            if (!r.ok) throw new Error("write-" + r.status);
            return id;
        });
    }

    /* Change one field and leave the rest of the document alone. */
    function patch(code, id, key, value) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        return fetch(url(base(code) + "/" + id, "updateMask.fieldPaths=" + key), {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fields: toFields({ [key]: value }) })
        }).then(function (r) {
            if (!r.ok) throw new Error("write-" + r.status);
            return id;
        });
    }


    /* Write a project's seed list once. Idempotent: every row has a fixed id, so a
       repeat write replaces the same document instead of adding a second copy. */
    function seedRows(code) {
        var list_ = SEEDS[code] || [];
        var writes = list_.map(function (s, i) {
            var id = "seed" + (i + 1);
            return write(code, id, {
                title: s.t, date: s.d || "", done: !!s.done, order: i + 1,
                phase: s.p || "", po: Number(s.po) || 0, now: s.s === "now",
                createdAt: 0, seedv: seedV(code)
            });
        });
        return Promise.all(writes);
    }

    /* The first open of a project used to sit on "Reading the milestones" while its
       rows were written, which reads as broken on a big list. So every project's rows
       are written in the background as soon as the hub loads, one project at a time,
       and a project already written at this version is skipped without a read. */
    function warm() {
        if (!ready()) return;
        var memo = {};
        try { memo = JSON.parse(localStorage.getItem("nwh.milewarm") || "{}"); } catch (e) { memo = {}; }
        var codes = Object.keys(SEEDS).filter(function (c) {
            return SEEDS[c] && SEEDS[c].length && Number(memo[c] || 0) < seedV(c);
        });
        var i = 0;
        function step() {
            if (i >= codes.length) return;
            var code = codes[i++];
            list(code).then(function (docs) {
                var live = docs.filter(function (d) { return !d.removed; });
                var seeded = docs.some(function (d) { return /^seed\d+$/.test(d.id); });
                var oldSeeds = docs.filter(function (d) { return /^seed\d+$/.test(d.id); })
                    .some(function (d) { return (Number(d.seedv) || 0) < seedV(code); });
                if (oldSeeds || (!live.length && !seeded)) return seedRows(code);
            }).catch(function () {
                return "skip";
            }).then(function (r) {
                if (r !== "skip") {
                    memo[code] = seedV(code);
                    try { localStorage.setItem("nwh.milewarm", JSON.stringify(memo)); } catch (e) {}
                }
                setTimeout(step, 350);
            });
        }
        setTimeout(step, 900);
    }

    function fmtDate(d) {
        if (!d) return "";
        var t = new Date(d + "T12:00:00");
        if (isNaN(t.getTime())) return d;
        return t.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    }

    function h(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }

    function tick(done) {
        var b = h("button", "hub-tick" + (done ? " is-done" : ""));
        b.type = "button";
        b.setAttribute("role", "checkbox");
        b.setAttribute("aria-checked", done ? "true" : "false");
        b.setAttribute("aria-label", done ? "Mark as not met" : "Mark as met");
        b.innerHTML = done
            ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.6 9.6 17 19 7.6"/></svg>'
            : "";
        return b;
    }

    function mount(el, code, name) {
        var rows = [];
        var alive = true;
        var busy = false;

        el.innerHTML = "";
        var card = h("section", "hub-card hub-milecard");
        var label = h("p", "hub-label", "Milestones");
        var head = h("div", "hub-card-head");
        var title = h("h2", "hub-h2", "Reading the milestones");
        var aside = h("span", "hub-aside", "");
        head.appendChild(title);
        head.appendChild(aside);
        var bar = h("div", "hub-milebar");
        var barFill = h("span", "hub-milebar-fill");
        bar.appendChild(barFill);
        var listEl = h("ul", "hub-rows hub-milerows");
        var addForm = h("form", "hub-mileadd");
        var input = h("input", "hub-input hub-mileadd-title");
        input.type = "text";
        input.placeholder = "What has to be achieved";
        input.setAttribute("aria-label", "New milestone");
        var dateInput = h("input", "hub-input hub-mileadd-date");
        dateInput.type = "date";
        dateInput.setAttribute("aria-label", "Date, if one is known");
        var addBtn = h("button", "hub-btn hub-btn-primary", "Add");
        addBtn.type = "submit";
        addForm.appendChild(input);
        addForm.appendChild(dateInput);
        addForm.appendChild(addBtn);
        var note = h("p", "hub-note", "");

        card.appendChild(label);
        card.appendChild(head);
        card.appendChild(bar);
        /* the add row sits above the list, so it is never the thing the floating
           bar covers on a phone; the list scrolls under it */
        card.appendChild(addForm);
        card.appendChild(listEl);
        card.appendChild(note);
        el.appendChild(card);

        function render() {
            var met = rows.filter(function (r) { return r.done; }).length;
            var pct = rows.length ? Math.round(met / rows.length * 100) : 0;
            title.textContent = rows.length
                ? (rows.length === 1 ? "One milestone" : rows.length + " milestones")
                : "No milestone set";
            aside.textContent = rows.length ? met + " of " + rows.length + " met" : "";
            bar.style.display = rows.length ? "" : "none";
            barFill.style.width = pct + "%";

            listEl.innerHTML = "";
            if (!rows.length) {
                var li = h("li", "hub-row");
                var body = h("div", "hub-row-body");
                body.appendChild(h("p", "hub-row-title", "No milestone has been set for " + name));
                body.appendChild(h("p", "hub-row-meta", "A milestone appears here when something is actually agreed, and it stays until it is met."));
                li.appendChild(body);
                listEl.appendChild(li);
                return;
            }
            /* the list reads as the project's process: the phases in the order they
               happened, the features inside each one, and where each one stands */
            var groups = [], byKey = {};
            rows.forEach(function (r) {
                var key = r.phase || "";
                if (!byKey[key]) {
                    byKey[key] = { title: key, po: r.po || 999, items: [] };
                    groups.push(byKey[key]);
                }
                byKey[key].items.push(r);
            });
            groups.sort(function (a, b) { return (a.po || 999) - (b.po || 999); });
            groups.forEach(function (g) {
                if (g.title) {
                    var gh = h("li", "hub-milephase");
                    gh.appendChild(h("p", "hub-milephase-title", g.title));
                    var gmet = g.items.filter(function (i) { return i.done; }).length;
                    gh.appendChild(h("p", "hub-milephase-meta", gmet + " of " + g.items.length + " met"));
                    listEl.appendChild(gh);
                }
                g.items.forEach(function (r) {
                    var li = h("li", "hub-row hub-mile" + (r.done ? " is-done" : "") + (!r.done && r.now ? " is-now" : ""));
                    var b = tick(!!r.done);
                    b.addEventListener("click", function () { toggle(r); });
                    li.appendChild(b);
                    var body = h("div", "hub-row-body");
                    body.appendChild(h("p", "hub-row-title", r.title));
                    var state = r.done ? "met" : (r.now ? "in progress" : "pending");
                    var meta = (r.date ? fmtDate(r.date) + " \u00b7 " : "") + state;
                    body.appendChild(h("p", "hub-row-meta", meta));
                    li.appendChild(body);
                    var end = h("div", "hub-row-end");
                    var hide = h("button", "hub-mile-hide", "Hide");
                    hide.type = "button";
                    hide.title = "Hides this milestone from the list";
                    hide.addEventListener("click", function () { hideRow(r); });
                    end.appendChild(hide);
                    li.appendChild(end);
                    listEl.appendChild(li);
                });
            });
        }

        function sort() {
            rows.sort(function (a, b) {
                var oa = Number(a.order) || 0, ob = Number(b.order) || 0;
                if (oa !== ob) return oa - ob;
                return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
            });
        }

        function toggle(r) {
            if (busy) return;
            busy = true;
            var next = !r.done;
            r.done = next;
            render();
            note.textContent = "";
            patch(code, r.id, "done", next).catch(function () {
                r.done = !next;
                render();
                note.textContent = "That tick did not save. The milestone is as it was.";
            }).then(function () { busy = false; });
        }

        function hideRow(r) {
            if (busy) return;
            busy = true;
            var idx = rows.indexOf(r);
            rows.splice(idx, 1);
            render();
            note.textContent = "Hidden from the list.";
            patch(code, r.id, "removed", true).catch(function () {
                rows.splice(idx, 0, r);
                sort();
                render();
                note.textContent = "That did not save, so the milestone stays.";
            }).then(function () { busy = false; });
        }

        function add(ev) {
            ev.preventDefault();
            var t = input.value.trim();
            if (!t) { input.focus(); return; }
            var maxOrder = rows.reduce(function (m, r) { return Math.max(m, Number(r.order) || 0); }, 0);
            var rec = {
                id: newId(),
                title: t,
                date: dateInput.value || "",
                done: false,
                order: maxOrder + 1,
                phase: "",
                po: 999,
                createdAt: Date.now()
            };
            rows.push(rec);
            sort();
            render();
            input.value = "";
            dateInput.value = "";
            note.textContent = "";
            write(code, rec.id, {
                title: rec.title, date: rec.date, done: false,
                order: rec.order, createdAt: rec.createdAt
            }).catch(function () {
                rows = rows.filter(function (r) { return r.id !== rec.id; });
                render();
                note.textContent = "That milestone did not save, so it is not in the list.";
            });
        }

        addForm.addEventListener("submit", add);

        function fail(msg) {
            if (!alive) return;
            title.textContent = "Milestones could not be read";
            aside.textContent = "";
            bar.style.display = "none";
            listEl.innerHTML = "";
            note.textContent = msg;
        }

        function load() {
            note.textContent = "";
            list(code).then(function (docs) {
                if (!alive) return;
                var live = docs.filter(function (d) { return !d.removed; });
                var seeded = docs.some(function (d) { return /^seed\d+$/.test(d.id); });
                var oldSeeds = docs.filter(function (d) { return /^seed\d+$/.test(d.id); })
                    .some(function (d) { return (Number(d.seedv) || 0) < seedV(code); });
                if (SEEDS[code] && SEEDS[code].length && (oldSeeds || (!live.length && !seeded))) {
                    /* the record's own list is written once; the page shows it as soon
                       as the writes land, and the background warm pass normally has it
                       already, so this branch rarely waits */
                    return seedRows(code).then(function () {
                        return list(code).then(function (again) {
                            if (!alive) return;
                            rows = again.filter(function (d) { return !d.removed; }).map(function (d) {
                                return {
                                    id: d.id, title: d.title || "", date: d.date || "",
                                    done: !!d.done, phase: d.phase || "", po: Number(d.po) || 0,
                                    now: !!d.now, order: Number(d.order) || 0,
                                    createdAt: Number(d.createdAt) || 0
                                };
                            }).filter(function (r) { return r.title; });
                            sort();
                            render();
                        });
                    });
                }
                rows = live.map(function (d) {
                    return {
                        id: d.id,
                        title: d.title || "",
                        date: d.date || "",
                        done: !!d.done,
                        phase: d.phase || "",
                        po: Number(d.po) || 0,
                        now: !!d.now,
                        order: Number(d.order) || 0,
                        createdAt: Number(d.createdAt) || 0
                    };
                }).filter(function (r) { return r.title; });
                sort();
                render();
            }).catch(function (e) {
                fail("The milestones could not be read just now (" + (e && e.message ? e.message : "no answer") + "). Nothing is lost; reopen this tab to try again.");
            });
        }

        if (!ready()) {
            fail("The relay is not set up in this build, so milestones cannot be saved.");
        } else {
            load();
        }

        return function () { alive = false; };
    }

    window.NWHMile = { mount: mount, list: list, ready: ready, warm: warm };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", warm);
    } else {
        warm();
    }
})();
