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
    var SEEDS = {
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
            { t: "Brand and platform plan delivered", d: "2026-09-29", done: true },
            { t: "Firebase keys into the platform config", d: "", done: false },
            { t: "Real numbers for the profile and the pitch deck", d: "", done: false }
        ],
        ELITESPIN: [
            { t: "Delete Payment shipped", d: "2026-12-05", done: true },
            { t: "Renewal and billing audit", d: "2026-12-06", done: true },
            { t: "Deploy the Paid-on fix", d: "", done: false },
            { t: "Add the 66 missing register days", d: "", done: false }
        ],
        FLEXIFIT: [
            { t: "Logo final files delivered", d: "2026-11-17", done: true },
            { t: "Brand guidelines PDF sent", d: "2026-11-17", done: true },
            { t: "Final artwork delivered", d: "2026-11-20", done: true },
            { t: "The client's real contact details into the stationery", d: "", done: false }
        ],
        SOULTT: [
            { t: "His own fetch and log check of the commit", d: "", done: false },
            { t: "Merge the pull request", d: "", done: false }
        ],
        CDTTA: [
            { t: "Phase-one requirements page delivered", d: "2026-12-13", done: true },
            { t: "He confirms the requirements", d: "", done: false },
            { t: "The build starts", d: "", done: false }
        ],
        KMP: [
            { t: "Test site delivered", d: "2026-11-16", done: true },
            { t: "Admin panel so he uploads projects, photos and models", d: "", done: false },
            { t: "The real KMP logo and project photos", d: "", done: false }
        ],
        SIGNBOARD: [
            { t: "Tamil (Erode) set finished", d: "2026-12-12", done: true },
            { t: "Malayalam set from the Tamil PDFs", d: "", done: false }
        ],
        JOBPOSTIN: [
            { t: "Five post styles delivered", d: "2026-10-17", done: true },
            { t: "Lock the direction", d: "", done: false },
            { t: "Confirm the platform", d: "", done: false }
        ],
        GAMEIDEA: [
            { t: "Character reference locked", d: "", done: true },
            { t: "Run Phase 1 in Arena", d: "", done: false }
        ],
        TTROBO: [
            { t: "TTROBO V1 spec delivered", d: "2026-10-14", done: true },
            { t: "Launch-head fit drawing and fit-check gauge delivered", d: "2026-12-14", done: true },
            { t: "Buy the parts", d: "", done: false },
            { t: "Finalise the CAD", d: "", done: false }
        ],
        TTREFLEX: [
            { t: "Spec agreed: ESP32, six pods, RGB ring, mechanical button", d: "2026-11-25", done: true },
            { t: "Pod box designed through v5", d: "2026-11-25", done: true },
            { t: "His OK on the v5 layout", d: "", done: false },
            { t: "Measure the real switch with a caliper", d: "", done: false },
            { t: "Two or three Bangalore print quotes", d: "", done: false }
        ],
        TTCOACH: [
            { t: "Strip the fabricated testimonials and the conflicting pricing", d: "", done: false },
            { t: "Rewrite the landing page in his coach voice", d: "", done: false },
            { t: "Redo the mobile screens in Arena", d: "", done: false }
        ],
        TTMENTOR: [
            { t: "Foundation, Firebase and Players built", d: "", done: true },
            { t: "Google sign-in working outside the AI Studio preview", d: "", done: false }
        ],
        TTANALYSIS: [
            { t: "Browser prototype with four-corner calibration", d: "2026-10-29", done: true },
            { t: "Tracking test on his own match video", d: "2026-11-18", done: true },
            { t: "Make the two-player tracking easier to set up", d: "", done: false }
        ],
        WEBELLZ: [
            { t: "Case-study PDFs built: ADK, Pachamama, Thought Process", d: "2026-10-05", done: true },
            { t: "The ADK v3 verdict", d: "", done: false },
            { t: "Eighteen brands still to write", d: "", done: false }
        ],
        PIXELSHOP: [
            { t: "Round 1 runnable and green, live on Vercel", d: "2026-10-01", done: true },
            { t: "Fix the commit author link and redeploy", d: "", done: false },
            { t: "Round 3: walking NPCs, mini-games, per-user scores", d: "", done: false }
        ],
        FXARCH: [
            { t: "3D city demo v0.20 live", d: "2026-10-14", done: true },
            { t: "Fix the project proportions, the entrance and the walkthrough", d: "", done: false }
        ],
        NWH: [
            { t: "Hub live on Pages, all five pages", d: "2026-12-21", done: true },
            { t: "The project chat answers from Firestore", d: "2026-12-21", done: true },
            { t: "The real project conversations written into the threads", d: "", done: false }
        ],
        SWEETS: [
            { t: "Homepage design preview sent", d: "2026-10-27", done: true },
            { t: "Choose the platform", d: "", done: false },
            { t: "Cart, checkout and admin", d: "", done: false }
        ],
        ZEPTO: [
            { t: "Decide whether to sign up as a delivery partner", d: "", done: false }
        ]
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
                    .some(function (d) { return (Number(d.seedv) || 0) < SEED_V; });
                if (SEEDS[code] && SEEDS[code].length && (oldSeeds || (!live.length && !seeded))) {
                    /* first open of this project: write the record's own list once */
                    var writes = SEEDS[code].map(function (s, i) {
                        var id = "seed" + (i + 1);
                        var rec = {
                            id: id, title: s.t, date: s.d || "", done: !!s.done,
                            phase: s.p || "", po: Number(s.po) || 0, now: s.s === "now",
                            order: i + 1, createdAt: 0, seedv: SEED_V
                        };
                        return write(code, id, {
                            title: rec.title, date: rec.date, done: rec.done, order: rec.order,
                            phase: rec.phase, po: rec.po, now: rec.now, createdAt: 0, seedv: SEED_V
                        }).then(function () { return rec; });
                    });
                    return Promise.all(writes).then(function (made) {
                        if (!alive) return;
                        rows = made;
                        sort();
                        render();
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

    window.NWHMile = { mount: mount, list: list, ready: ready };
})();
