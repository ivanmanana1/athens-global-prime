// Login, accounts, enquiries and admin, powered by Firebase.
// Until js/firebase-config.js is filled in, the rest of the site works
// normally and the login pages show a setup notice.
import { firebaseConfig } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const page = document.body.dataset.page || "";
const $ = (id) => document.getElementById(id);
const configured = Boolean(firebaseConfig.apiKey);
const STATUSES = ["new", "contacted", "booked", "closed"];

window.AGP = { ready: false };

function say(el, text, kind) {
  if (!el) return;
  el.textContent = text;
  el.className = "form-status " + (kind || "");
}

function friendly(err) {
  const c = (err && err.code) || "";
  if (/invalid-credential|wrong-password|user-not-found/.test(c)) return "Email or password is incorrect.";
  if (c.includes("email-already-in-use")) return "An account with this email already exists. Try logging in.";
  if (c.includes("weak-password")) return "Password must be at least 6 characters.";
  if (c.includes("invalid-email")) return "Please enter a valid email address.";
  if (c.includes("too-many-requests")) return "Too many attempts. Please wait a few minutes and try again.";
  if (c.includes("network")) return "Network problem. Check your connection and try again.";
  if (c.includes("permission-denied")) return "You do not have permission to do that.";
  return "Something went wrong. Please try again.";
}

function showSetupNotice() {
  const n = $("setup-notice");
  if (n) n.hidden = false;
  document.querySelectorAll("[data-needs-auth]").forEach((el) => (el.hidden = true));
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function when(ts) {
  try { return ts && ts.toDate ? ts.toDate().toLocaleString() : ""; } catch (e) { return ""; }
}

async function init() {
  if (!configured) {
    if (["login", "account", "admin"].includes(page)) showSetupNotice();
    return;
  }

  const [appM, authM, fsM] = await Promise.all([
    import(SDK + "firebase-app.js"),
    import(SDK + "firebase-auth.js"),
    import(SDK + "firebase-firestore.js"),
  ]);
  const app = appM.initializeApp(firebaseConfig);
  const auth = authM.getAuth(app);
  const db = fsM.getFirestore(app);
  let signingUp = false;

  async function checkAdmin(user) {
    if (!user) return false;
    try {
      const snap = await fsM.getDoc(fsM.doc(db, "admins", user.uid));
      return snap.exists();
    } catch (e) {
      return false;
    }
  }

  // Used by the contact form (js/main.js)
  window.AGP = {
    ready: true,
    saveEnquiry: (d) =>
      fsM.addDoc(fsM.collection(db, "enquiries"), {
        uid: auth.currentUser ? auth.currentUser.uid : null,
        name: d.name,
        email: d.email,
        phone: d.phone || "",
        message: d.message,
        status: "new",
        createdAt: fsM.serverTimestamp(),
      }),
  };

  function updateNav(user) {
    document.querySelectorAll("[data-auth-link]").forEach((a) => {
      a.textContent = user ? "My account" : "Login";
      a.href = user ? "account.html" : "login.html";
    });
  }

  function prefill(user) {
    const n = $("c-name"), m = $("c-email");
    if (user && n && !n.value) n.value = user.displayName || "";
    if (user && m && !m.value) m.value = user.email || "";
  }

  // ---------- Log in / sign up / reset ----------
  function setupLoginPage() {
    const msg = $("auth-msg");
    const tabs = document.querySelectorAll("[data-tab]");
    const panels = document.querySelectorAll("[data-panel]");
    function showTab(name) {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
      panels.forEach((p) => (p.hidden = p.dataset.panel !== name));
      say(msg, "");
    }
    tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));
    if (location.hash === "#signup") showTab("signup");

    $("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      say(msg, "Logging in...");
      try {
        await authM.signInWithEmailAndPassword(auth, $("l-email").value.trim(), $("l-pass").value);
        location.href = "account.html";
      } catch (err) {
        say(msg, friendly(err), "err");
      }
    });

    $("signup-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if ($("s-pass").value !== $("s-pass2").value) { say(msg, "Passwords do not match.", "err"); return; }
      say(msg, "Creating your account...");
      signingUp = true;
      try {
        const cred = await authM.createUserWithEmailAndPassword(auth, $("s-email").value.trim(), $("s-pass").value);
        await authM.updateProfile(cred.user, { displayName: $("s-name").value.trim() });
        location.href = "account.html";
      } catch (err) {
        signingUp = false;
        say(msg, friendly(err), "err");
      }
    });

    $("forgot").addEventListener("click", async () => {
      const email = $("l-email").value.trim();
      if (!email) { say(msg, "Enter your email above first, then click 'Forgot password'.", "err"); return; }
      try {
        await authM.sendPasswordResetEmail(auth, email);
        say(msg, "If an account exists for that email, a reset link is on its way.", "ok");
      } catch (err) {
        say(msg, friendly(err), "err");
      }
    });
  }

  // ---------- Enquiry cards ----------
  function card(snap, admin) {
    const d = snap.data();
    const c = el("article", "enq");
    const head = el("div", "enq-head");
    head.append(el("strong", "", admin ? d.name || "(no name)" : "Trip enquiry"), el("span", "enq-date", when(d.createdAt)));
    c.append(head);
    if (admin) c.append(el("p", "enq-meta", [d.email, d.phone].filter(Boolean).join(" · ")));
    c.append(el("p", "enq-msg", d.message || ""));
    const foot = el("div", "enq-foot");
    if (admin) {
      const label = el("label", "", "Status ");
      const sel = el("select");
      STATUSES.forEach((s) => {
        const o = el("option", "", s);
        o.value = s;
        if (s === d.status) o.selected = true;
        sel.append(o);
      });
      sel.addEventListener("change", async () => {
        try { await fsM.updateDoc(snap.ref, { status: sel.value }); } catch (err) { alert(friendly(err)); }
      });
      label.append(sel);
      foot.append(label);
    } else {
      foot.append(el("span", "pill pill-" + d.status, "Status: " + d.status));
    }
    c.append(foot);
    return c;
  }

  async function renderAccount(user) {
    if (!user) { location.replace("login.html"); return; }
    $("acct-name").textContent = user.displayName || "traveller";
    $("acct-email").textContent = user.email;
    $("admin-link").hidden = !(await checkAdmin(user));
    const list = $("enq-list");
    list.textContent = "Loading...";
    try {
      const q = fsM.query(fsM.collection(db, "enquiries"), fsM.where("uid", "==", user.uid));
      const res = await fsM.getDocs(q);
      const docs = res.docs.sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));
      list.textContent = "";
      if (!docs.length) {
        const p = el("p", "muted", "You have no enquiries yet. ");
        const a = el("a", "text-link", "Plan your first trip");
        a.href = "contact.html";
        p.append(a);
        list.append(p);
      }
      docs.forEach((d) => list.append(card(d, false)));
    } catch (err) {
      list.textContent = friendly(err);
    }
  }

  async function renderAdmin(user) {
    if (!user) { location.replace("login.html"); return; }
    const ok = await checkAdmin(user);
    $("admin-denied").hidden = ok;
    $("admin-panel").hidden = !ok;
    if (!ok) return;
    const list = $("admin-list");
    const count = $("admin-count");
    list.textContent = "Loading...";
    try {
      const res = await fsM.getDocs(fsM.query(fsM.collection(db, "enquiries"), fsM.orderBy("createdAt", "desc")));
      list.textContent = "";
      count.textContent = res.size + " enquiries";
      if (!res.size) list.append(el("p", "muted", "No enquiries yet."));
      res.docs.forEach((d) => list.append(card(d, true)));
    } catch (err) {
      list.textContent = friendly(err);
    }
  }

  document.querySelectorAll("[data-logout]").forEach((b) =>
    b.addEventListener("click", async () => {
      await authM.signOut(auth);
      location.href = "index.html";
    })
  );

  if (page === "login") setupLoginPage();

  authM.onAuthStateChanged(auth, (user) => {
    updateNav(user);
    prefill(user);
    if (page === "login" && user && !signingUp) location.replace("account.html");
    if (page === "account") renderAccount(user);
    if (page === "admin") renderAdmin(user);
  });
}

init().catch((err) => console.error("Login system failed to start:", err));
