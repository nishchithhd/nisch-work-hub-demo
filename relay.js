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

    /* What he typed goes up. Resolves with the message id, or throws. */
    function send(code, text) {
        if (!ready()) return Promise.reject(new Error("no-config"));
        var id = newId();
        var body = {
            fields: toFields({
                project: code,
                text: text,
                at: now(),
                sentAt: Date.now(),
                answered: false
            })
        };
        var path = threadPath(code) + "/messages/" + id;
        return fetch(url(path), {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        }).then(function (r) {
            if (!r.ok) throw new Error("send-" + r.status);
            return id;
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
            .filter(function (m) { return m && typeof m.text === "string" && m.text !== ""; })
            .sort(function (a, b) { return (Number(a.sentAt) || 0) - (Number(b.sentAt) || 0); })
            .map(function (m) {
                var list = (byId[m.id] || []).filter(function (r) { return r.text; });
                list.sort(function (a, b) { return (Number(a.sentAt) || 0) - (Number(b.sentAt) || 0); });
                return { id: m.id, text: m.text, at: m.at || "", sentAt: Number(m.sentAt) || 0, replies: list };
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
        replies: replies,
        messages: messages,
        watch: watch,
        merge: merge,
        awaitReply: awaitReply,
        now: now
    };
})();
