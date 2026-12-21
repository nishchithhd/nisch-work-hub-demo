/* The hub's relay. The page is static, so the thread lives in Firestore:
   what is typed goes up as a message, and a reply comes back down as a doc
   tied to that message. Nothing here writes a reply on its own, and nothing
   here invents one: if no reply arrives, the thread says so in one line. */
(function () {
    var CFG = window.NWH_RELAY || {};
    var ROOT = "https://firestore.googleapis.com/v1/projects/" + (CFG.projectId || "") +
        "/databases/(default)/documents";

    function ready() {
        return !!(CFG.projectId && CFG.apiKey);
    }

    function url(path, extra) {
        return ROOT + path + "?key=" + encodeURIComponent(CFG.apiKey) + (extra ? "&" + extra : "");
    }

    function now() {
        return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    }

    function newId() {
        var s = "m";
        for (var i = 0; i < 16; i++) s += Math.floor(Math.random() * 36).toString(36);
        return s + Date.now().toString(36);
    }

    /* Firestore REST speaks typed values. One helper each way, no library. */
    function toValue(v) {
        if (typeof v === "number") return { integerValue: String(Math.round(v)) };
        if (typeof v === "boolean") return { booleanValue: v };
        return { stringValue: String(v == null ? "" : v) };
    }

    function toFields(obj) {
        var out = {};
        for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = toValue(obj[k]);
        return out;
    }

    function fromDoc(doc) {
        var out = { id: (doc.name || "").split("/").pop() };
        var f = doc.fields || {};
        for (var k in f) if (Object.prototype.hasOwnProperty.call(f, k)) {
            var v = f[k];
            out[k] = "integerValue" in v ? Number(v.integerValue)
                : "booleanValue" in v ? v.booleanValue
                : "stringValue" in v ? v.stringValue
                : "timestampValue" in v ? v.timestampValue : "";
        }
        return out;
    }

    function threadPath(code) {
        return "/threads/" + encodeURIComponent(String(code).toLowerCase().replace(/[^a-z0-9_-]/g, "")) ;
    }

    /* A photo is downscaled in the browser before it goes up: one Firestore
       document stays under a megabyte, so a 4000px screenshot is re-encoded to a
       size that still reads instead of being refused. A small image is kept as it
       was sent, so a crisp screenshot stays crisp. */
    function fit(dataUrl) {
        return new Promise(function (resolve) {
            if (!dataUrl || typeof dataUrl !== "string" || dataUrl.indexOf("data:image") !== 0) return resolve("");
            if (dataUrl.length <= 300000) return resolve(dataUrl);
            var img = new Image();
            var tries = [{ m: 1000, q: 0.74 }, { m: 860, q: 0.62 }, { m: 700, q: 0.5 }];
            var i = 0;
            img.onload = function () {
                var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
                if (!w || !h) return resolve(dataUrl);
                (function step() {
                    var t = tries[i];
                    var s = Math.min(1, t.m / Math.max(w, h));
                    var c = document.createElement("canvas");
                    c.width = Math.max(1, Math.round(w * s));
                    c.height = Math.max(1, Math.round(h * s));
                    var ctx = c.getContext("2d");
                    if (!ctx) return resolve(dataUrl);
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.drawImage(img, 0, 0, c.width, c.height);
                    var out;
                    try { out = c.toDataURL("image/jpeg", t.q); } catch (e) { return resolve(dataUrl); }
                    i++;
                    if (out.length > 620000 && i < tries.length) return step();
                    resolve(out);
                })();
            };
            img.onerror = function () { resolve(""); };
            img.src = dataUrl;
        });
    }

    /* What he typed, and a photo if one came with it, goes up. Resolves with
       the message id, or throws. */
    function send(code, text, image) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        var id = newId();
        var path = threadPath(code) + "/messages/" + id;
        return fit(image).then(function (shot) {
            var fields = {
                project: code,
                text: text,
                at: now(),
                sentAt: Date.now(),
                answered: false
            };
            if (shot) fields.image = shot;
            return fetch(url(path), {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fields: toFields(fields) })
            }).then(function (r) {
                if (!r.ok) throw new Error("send-" + r.status);
                return id;
            });
        });
    }

    /* Replies for one thread, newest last. */
    function replies(code) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        return fetch(url(threadPath(code) + "/replies", "pageSize=50"), { cache: "no-store" })
            .then(function (r) {
                if (!r.ok) throw new Error("read-" + r.status);
                return r.json();
            })
            .then(function (data) {
                return (data.documents || []).map(fromDoc);
            });
    }

    /* Wait for the reply to one message. Calls onReply(reply) once, or
       onGiveUp() after giveUpMs with nothing back. Returns a stop function. */
    function awaitReply(code, messageId, onReply, onGiveUp) {
        var started = Date.now();
        var stopped = false;
        var timer = null;
        var giveUpMs = CFG.giveUpMs || 75000;

        function stop() {
            stopped = true;
            if (timer) window.clearTimeout(timer);
        }

        function tick() {
            if (stopped) return;
            if (Date.now() - started > giveUpMs) {
                stop();
                if (onGiveUp) onGiveUp();
                return;
            }
            replies(code).then(function (list) {
                if (stopped) return;
                var hit = null;
                for (var i = 0; i < list.length; i++) {
                    if (list[i].messageId === messageId) hit = list[i];
                }
                if (hit && hit.text) {
                    stop();
                    onReply(hit);
                } else {
                    timer = window.setTimeout(tick, CFG.pollMs || 1200);
                }
            }).catch(function () {
                /* A failed read is not an answer. Keep waiting, then give up. */
                if (stopped) return;
                timer = window.setTimeout(tick, CFG.pollMs || 1200);
            });
        }

        tick();
        return stop;
    }


    /* One thread, read as it is: every message with its replies, newest last. */
    function merge(messages, reps) {
        var byId = {};
        for (var i = 0; i < reps.length; i++) {
            var r = reps[i];
            (byId[r.messageId] = byId[r.messageId] || []).push(r);
        }
        return messages
            .filter(function (m) {
                return m && ((typeof m.text === "string" && m.text !== "") || (m.image && typeof m.image === "string"));
            })
            .sort(function (a, b) { return (Number(a.sentAt) || 0) - (Number(b.sentAt) || 0); })
            .map(function (m) {
                var list = (byId[m.id] || []).filter(function (r) { return r.text || r.image; });
                list.sort(function (a, b) { return (Number(a.sentAt) || 0) - (Number(b.sentAt) || 0); });
                return {
                    id: m.id, text: m.text || "", at: m.at || "", sentAt: Number(m.sentAt) || 0,
                    image: m.image || "", replies: list
                };
            });
    }

    function messages(code) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        return fetch(url(threadPath(code) + "/messages", "pageSize=200"), { cache: "no-store" })
            .then(function (r) {
                if (!r.ok) throw new Error("read-" + r.status);
                return r.json();
            })
            .then(function (data) { return (data.documents || []).map(fromDoc); });
    }

    /* The standing listener. Firestore's own onSnapshot when the client is
       loaded; the same merged thread from short reads when it is not, so the
       page still shows what is in the thread instead of giving up. */
    function watch(code, onChange, onError) {
        var stopped = false;
        var timer = null;
        var fails = 0;
        var sdk = null;
        try {
            if (window.firebase && window.firebase.initializeApp) {
                if (!watch._app) watch._app = window.firebase.initializeApp({ apiKey: CFG.apiKey, projectId: CFG.projectId });
                sdk = window.firebase.firestore(watch._app);
            }
        } catch (e) { sdk = null; }
        if (sdk) {
            var base = threadPath(code).replace(/^\//, "");
            var msgs = null;
            var reps = null;
            function emit() { if (msgs && reps && !stopped) onChange(merge(msgs, reps)); }
            var un1 = sdk.collection(base + "/messages").onSnapshot(function (snap) {
                msgs = snap.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; });
                emit();
            }, function (e) { if (!stopped && onError) onError(e); });
            var un2 = sdk.collection(base + "/replies").onSnapshot(function (snap) {
                reps = snap.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; });
                emit();
            }, function (e) { if (!stopped && onError) onError(e); });
            return function () { stopped = true; un1(); un2(); };
        }
        function tick() {
            if (stopped) return;
            Promise.all([messages(code), replies(code)]).then(function (res) {
                if (stopped) return;
                fails = 0;
                onChange(merge(res[0], res[1]));
                timer = window.setTimeout(tick, CFG.pollMs || 2500);
            }).catch(function () {
                if (stopped) return;
                fails++;
                if (fails >= 3 && onError) onError(new Error("unreachable"));
                timer = window.setTimeout(tick, 4000);
            });
        }
        tick();
        return function () { stopped = true; if (timer) window.clearTimeout(timer); };
    }

    window.NWHRelay = {
        ready: ready,
        send: send,
        fit: fit,
        replies: replies,
        messages: messages,
        watch: watch,
        merge: merge,
        awaitReply: awaitReply,
        now: now
    };
})();
