const firebaseConfig = {
  apiKey: "AIzaSyAMt3bDm-DtkwAHizrs6f2EB8rsXAu9FKs",
  authDomain: "prosper-movie-36bfb.firebaseapp.com",
  projectId: "prosper-movie-36bfb",
  storageBucket: "prosper-movie-36bfb.firebasestorage.app",
  messagingSenderId: "869131612157",
  appId: "1:869131612157:web:145fdd0bf412d623b3b394",
  measurementId: "G-SD5Q1203YP"
};
const OMDB_API_KEY = "d0349ee";
const ADMINS = ["prospermgimba9@gmail.com", "erickturwa0@gmail.com"];

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const $ = id => document.getElementById(id);

let currentUser = null, authMode = "login", searchToken = 0, currentImdbID = null, heroSet = false;

/* ---- malipo ---- */
let purchased = new Set();      // id za vitu ambavyo mtumiaji amefungua
let myPayments = [];            // malipo ya mtumiaji
let ownList = [];               // filamu zetu (zikiwa na id)
let seriesList = [];            // series (zikiwa na id)
let connList = [];              // connection (zinajitegemea, zikiwa na id)
let payItem = null;             // kitu kinacholipiwa sasa
let progressList = [];          // endelea kutazama
let playCtx = null;             // kinachochezwa sasa (kwa kuhifadhi progress)
let seriesCtx = null;           // muktadha wa series (episode inayofuata)
let pendingSeek = 0;            // sekunde za kuendelea
let lastSave = 0;
let speedIdx = 2;               // 1x
let watchedMap = {};            // id -> makundi (kwa mapendekezo)
let adsCfg = null;              // mipangilio ya matangazo
let adPending = false;          // onyesha pre-roll kwa episode ya kwanza
let deferredInstall = null;     // kitufe cha kusakinisha app

$("yearNow").textContent = new Date().getFullYear();

const placeholderPoster = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#1e1a38"/>' +
  '<text x="50%" y="50%" fill="#a29dbd" font-size="20" text-anchor="middle">Prosper Movies</text></svg>');

/* ---------- helpers ---------- */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function isAdminUser(u) { return !!u && ADMINS.includes((u.email || "").toLowerCase()); }
function fmtPrice(n) { return "TSh " + Number(n || 0).toLocaleString("en-US"); }

let toastTimer;
function showMessage(text, error = false) {
  const t = $("toast");
  t.textContent = text;
  t.className = "toast" + (error ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 4500);
}
function openModal(id) { $(id).classList.remove("hidden"); }
function closeModal(id) { $(id).classList.add("hidden"); }

document.querySelectorAll("[data-close]").forEach(b =>
  b.addEventListener("click", () => closeModal(b.dataset.close)));

document.querySelectorAll(".modal").forEach(m =>
  m.addEventListener("click", e => {
    if (e.target === m) {
      if (m.id === "playerModal") closePlayer(); else closeModal(m.id);
    }
  }));

function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "Barua pepe hii tayari imesajiliwa.",
    "auth/invalid-email": "Barua pepe si sahihi.",
    "auth/weak-password": "Nenosiri liwe na angalau herufi 6.",
    "auth/user-not-found": "Akaunti haijapatikana.",
    "auth/wrong-password": "Barua pepe au nenosiri si sahihi.",
    "auth/invalid-credential": "Barua pepe au nenosiri si sahihi.",
    "auth/too-many-requests": "Majaribio yamezidi. Jaribu tena baadaye.",
    "permission-denied": "Huna ruhusa ya kufanya kitendo hiki.",
    "auth/requires-recent-login": "Ingia tena kisha ujaribu.",
    "auth/popup-blocked": "Browser imezuia dirisha la Google. Liruhusu kisha ujaribu tena.",
    "auth/unauthorized-domain": "Tovuti hii haijaruhusiwa kwenye Firebase (Authorized domains).",
    "auth/operation-not-allowed": "Kuingia kwa Google bado hakujawashwa kwenye Firebase.",
    "auth/account-exists-with-different-credential": "Barua pepe hii tayari ina akaunti kwa njia nyingine. Ingia kwa nenosiri."
  };
  return messages[error.code] || error.message || "Hitilafu imetokea.";
}

/* ---------- navigation ---------- */
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view" + name));
  document.querySelectorAll(".nav button[data-view], .side-nav button[data-view], .desk-nav button[data-view]").forEach(b => {
    b.classList.toggle("on", b.dataset.view === name);
  });
  window.scrollTo({ top: 0 });
  if (name === "Saved") loadSaved();
  if (name === "Search") $("searchInput").focus();
  if (name === "Account") { refreshMine(); loadHistory(); }
  if (name === "Chat") startChat(); else stopChat();
}
document.querySelectorAll(".nav button[data-view], .side-nav button[data-view], .desk-nav button[data-view]").forEach(b =>
  b.addEventListener("click", () => showView(b.dataset.view)));
const deskSearchBtn = $("deskSearchBtn");
if (deskSearchBtn) deskSearchBtn.addEventListener("click", () => showView("Search"));

/* ---------- cards ---------- */
function makeCard({ title, sub, poster, badge, badgeClass, onClick }) {
  const card = el("button", "card");
  card.type = "button";
  const p = el("div", "poster");
  const img = document.createElement("img");
  img.loading = "lazy";
  img.decoding = "async";
  img.alt = "Poster ya " + title;
  img.src = poster || placeholderPoster;
  img.onerror = () => { img.src = placeholderPoster; };
  p.append(img);
  if (badge) p.append(el("span", "badge" + (badgeClass ? " " + badgeClass : ""), badge));
  card.append(p, el("div", "t", title), el("div", "s", sub || ""));
  card.addEventListener("click", onClick);
  return card;
}

/* ---------- hero ---------- */
let heroItems = [], heroIdx = 0, heroTimer = null, heroKey = "";

function setHero() { /* imebadilishwa na buildHero() */ }

function heroPlayLabel(item, kind) {
  if (isComing(item)) return "Inakuja";
  return item.price > 0 && !isUnlocked(item)
    ? "Lipia " + fmtPrice(item.price)
    : (kind === "series" ? "Tazama" : "Cheza sasa");
}

function renderHero() {
  const h = heroItems[heroIdx];
  if (!h) return;
  const item = h.item, kind = h.kind;
  const body = document.querySelector("#hero .hero-body");
  const bg = document.querySelector("#hero .hero-bg");
  body.style.opacity = 0;
  setTimeout(() => {
    $("heroTag").textContent = item._conn ? "Connection" : kind === "series" ? "Series" : (isNew(item) ? "Mpya kwenye Prosper" : "Filamu");
    $("heroTitle").textContent = item.title || "Bila jina";
    $("heroText").textContent = item.description || (item.year ? "Mwaka " + item.year : "");
    $("heroPlayText").textContent = heroPlayLabel(item, kind);
    bg.style.backgroundImage = item.poster ? "url('" + item.poster.replace(/'/g, "%27") + "')" : "";
    $("heroPlay").onclick = () => { if (kind === "series") openSeries(item); else playOwn(item); };
    $("heroInfo").onclick = async () => {
      const b = $("heroInfo");
      b.disabled = true;
      try { await toggleSaveOwn(item, kind); } finally { b.disabled = false; }
      refreshHeroSave();
    };
    $("heroTitle").onclick = () => openDetailOwn(item, kind);
    refreshHeroSave();
    const dots = heroItems.map((_, i) => {
      const d = document.createElement("i");
      if (i === heroIdx) d.className = "on";
      return d;
    });
    $("heroDots").replaceChildren(...dots);
    body.style.opacity = 1;
  }, 180);
}

function refreshHeroSave() {
  const h = heroItems[heroIdx], t = $("heroInfoText"), b = $("heroInfo");
  if (!h || !t || !b) return;
  const on = savedOwn.has("own_" + h.item.id);
  t.textContent = on ? "Kwenye orodha" : "Orodha yangu";
  b.classList.toggle("saved", on);
}

function buildHero() {
  const items = [];
  featuredIds.forEach(id => {
    const m = ownList.find(x => x.id === id);
    if (m) { items.push({ item: m, kind: "movie" }); return; }
    const sr = seriesList.find(x => x.id === id) || connList.find(x => x.id === id);
    if (sr) items.push({ item: sr, kind: "series" });
  });
  if (!items.length) {
    ownList.slice(0, 3).forEach(x => items.push({ item: x, kind: "movie" }));
    seriesList.slice(0, 3).forEach(x => items.push({ item: x, kind: "series" }));
    connList.slice(0, 1).forEach(x => items.push({ item: x, kind: "series" }));
  }
  if (!items.length) return;

  const key = items.map(x => x.item.id).join(",");
  if (key === heroKey && heroItems.length) {
    const cur = heroItems[heroIdx];
    if (cur) $("heroPlayText").textContent = heroPlayLabel(cur.item, cur.kind);
    return;
  }
  heroKey = key;
  heroItems = items;
  heroIdx = 0;
  renderHero();

  clearInterval(heroTimer);
  if (items.length > 1) {
    heroTimer = setInterval(() => {
      if (!$("viewHome").classList.contains("active")) return;
      heroIdx = (heroIdx + 1) % heroItems.length;
      renderHero();
    }, 7000);
  }
}
$("heroPlay").onclick = () => showView("Search");

/* =====================================================
   MALIPO: kufungua, kulipa, na historia
===================================================== */
function isUnlocked(item) {
  if (!(item.price > 0)) return true;
  if (isAdminUser(currentUser)) return true;
  if (passActive()) return true;
  return purchased.has(item.id);
}

async function loadPurchases() {
  purchased = new Set();
  if (!currentUser) return;
  try {
    const snap = await db.collection("users").doc(currentUser.uid).collection("purchases").get();
    purchased = new Set(snap.docs.map(d => d.id));
  } catch (error) { console.error("Purchases", error); }
}

async function loadMyPayments() {
  myPayments = [];
  if (!currentUser) return;
  try {
    const snap = await db.collection("payments").where("uid", "==", currentUser.uid).get();
    myPayments = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => ((b.createdAt || {}).seconds || 0) - ((a.createdAt || {}).seconds || 0));
  } catch (error) { console.error("Payments", error); }
}

function renderMyPayments() {
  const box = $("myPayments");
  box.replaceChildren();
  if (!myPayments.length) {
    box.append(el("span", "muted", "Bado hujafanya malipo yoyote."));
    return;
  }
  const labels = { pending: "Inasubiri", approved: "Imeidhinishwa", rejected: "Imekataliwa" };
  myPayments.forEach(p => {
    const row = el("div", "pay-row");
    const info = el("div", "i");
    info.append(el("strong", "", p.movieTitle || p.movieId));
    info.append(el("small", "", fmtPrice(p.amount) + " · " + p.txCode));
    const st = el("span", "status " + (p.status || "pending"), labels[p.status] || "Inasubiri");
    row.append(info, st);
    box.append(row);
  });
}

async function refreshMine() {
  if (!currentUser) return;
  $("payBox").classList.remove("hidden");
  await Promise.all([loadPurchases(), loadMyPayments()]);
  renderMyPayments();
  renderOwn();
  renderSeriesList();
}
$("refreshMine").addEventListener("click", async () => {
  await refreshMine();
  showMessage("Taarifa zimesasishwa.");
});

/* ---- Usasishaji wa moja kwa moja ---- */
let unsubPay = null, unsubPur = null, unsubProg = null, unsubPass = null;

function stopLive() {
  if (unsubPay) { unsubPay(); unsubPay = null; }
  if (unsubPur) { unsubPur(); unsubPur = null; }
  if (unsubProg) { unsubProg(); unsubProg = null; }
  if (unsubPass) { unsubPass(); unsubPass = null; }
}

function startLive() {
  stopLive();
  if (!currentUser) return;
  let firstPur = true;

  unsubPur = db.collection("users").doc(currentUser.uid).collection("purchases")
    .onSnapshot(snap => {
      const before = purchased.size;
      purchased = new Set(snap.docs.map(d => d.id));
      renderOwn();
      renderSeriesList();
      if (!firstPur && purchased.size > before) {
        showMessage("Malipo yameidhinishwa! Unaweza kutazama sasa.");
      }
      if (payItem && purchased.has(payItem.id)) closeModal("payModal");
      firstPur = false;
    }, err => console.error("Purchases live", err));

  unsubPay = db.collection("payments").where("uid", "==", currentUser.uid)
    .onSnapshot(snap => {
      myPayments = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => ((b.createdAt || {}).seconds || 0) - ((a.createdAt || {}).seconds || 0));
      renderMyPayments();
    }, err => console.error("Payments live", err));

  unsubProg = db.collection("users").doc(currentUser.uid).collection("progress")
    .onSnapshot(snap => {
      progressList = snap.docs.map(d => d.data()).sort((a, b) =>
        ((b.updatedAt && b.updatedAt.seconds) || Date.now() / 1000) -
        ((a.updatedAt && a.updatedAt.seconds) || Date.now() / 1000));
      renderContinue();
      renderRecs();
    }, err => console.error("Progress live", err));

  unsubPass = db.collection("users").doc(currentUser.uid).collection("pass").doc("current")
    .onSnapshot(snap => {
      const e = snap.exists && snap.data().expiresAt && snap.data().expiresAt.toMillis ? snap.data().expiresAt.toMillis() : 0;
      const wasActive = passActive();
      passExpiry = e;
      renderPass();
      renderOwn();
      renderSeriesList();
      buildHero();
      if (!wasActive && passActive()) showMessage("Kifurushi chako kimewashwa! Unaweza kutazama zote.");
      if (payItem && payItem.id === "pass" && passActive()) closeModal("payModal");
    }, err => console.error("Pass live", err));
}

function pendingFor(id) {
  return myPayments.some(p => p.movieId === id && p.status === "pending");
}

function openPay(item) {
  payItem = item;
  $("payTitle").textContent = item.id === "pass" ? "Lipia kifurushi" : "Lipia kutazama";
  const pi = passItem();
  const pl = $("payPassLink");
  pl.classList.toggle("hidden", !(pi && item.id !== "pass"));
  if (pi) pl.textContent = "💳 Au nunua kifurushi cha mwezi (" + fmtPrice(pi.price) + ") kufungua zote";
  $("payItemName").textContent = item.title;
  $("payAmount").textContent = fmtPrice(item.price);
  $("payAmount2").textContent = fmtPrice(item.price);
  $("payPendingNote").classList.toggle("hidden", !pendingFor(item.id));
  $("txCode").value = "";
  openModal("payModal");
}

$("copyNumber").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("0675295764");
    showMessage("Namba imenakiliwa.");
  } catch (e) { showMessage("Nakili kwa mkono: 0675295764", true); }
});

$("payForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!currentUser) return openAuth("login");
  if (!payItem) return;

  const code = $("txCode").value.toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z0-9._-]{6,29}$/.test(code)) {
    return showMessage("Namba ya muamala si sahihi. Tumia herufi na namba tu (6 hadi 29).", true);
  }

  $("paySubmit").disabled = true;
  try {
    await db.collection("payments").doc(code).set({
      uid: currentUser.uid,
      email: currentUser.email,
      movieId: payItem.id,
      movieTitle: payItem.title,
      amount: payItem.price,
      txCode: code,
      status: "pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    closeModal("payModal");
    showMessage("Malipo yametumwa. Subiri idhini ya admin.");
    await loadMyPayments();
    renderMyPayments();
  } catch (error) {
    if (error.code === "permission-denied") {
      showMessage("Imekataliwa: namba hii imeshatumika, au kiasi hakilingani na bei. Kagua kisha jaribu tena.", true);
    } else {
      showMessage(friendlyError(error), true);
    }
  } finally {
    $("paySubmit").disabled = false;
  }
});

/* ---------- AUTH ---------- */
function updateAuthMode() {
  $("authTitle").textContent = authMode === "login" ? "Ingia kwenye akaunti" : "Tengeneza akaunti";
  $("authSubmit").textContent = authMode === "login" ? "Ingia" : "Jisajili";
  $("toggleAuth").textContent = authMode === "login" ? "Tengeneza akaunti" : "Nina akaunti tayari";
}
function openAuth(mode) { authMode = mode || "login"; updateAuthMode(); openModal("authModal"); }

$("toggleAuth").addEventListener("click", () => { authMode = authMode === "login" ? "signup" : "login"; updateAuthMode(); });

$("authForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("email").value.trim(), password = $("password").value;
  $("authSubmit").disabled = true;
  try {
    if (authMode === "signup") {
      const c = await auth.createUserWithEmailAndPassword(email, password);
      await c.user.sendEmailVerification();
      closeModal("authModal");
      showMessage("Akaunti imetengenezwa! Angalia barua pepe yako kuthibitisha.");
    } else {
      await auth.signInWithEmailAndPassword(email, password);
      closeModal("authModal");
      showMessage("Umeingia kwenye akaunti yako.");
    }
  } catch (err) { showMessage(friendlyError(err), true); }
  finally { $("authSubmit").disabled = false; }
});

/* ---------- KUINGIA KWA GOOGLE ---------- */
async function googleSignIn(btn) {
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  if (btn) btn.disabled = true;
  try {
    await auth.signInWithPopup(provider);
    closeModal("authModal");
  } catch (err) {
    if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) {
      try { await auth.signInWithRedirect(provider); return; } catch (e2) { err = e2; }
    }
    if (err && err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
      showMessage(friendlyError(err), true);
    }
  } finally { if (btn) btn.disabled = false; }
}
$("gGoogle").addEventListener("click", e => googleSignIn(e.currentTarget));
$("authGoogle").addEventListener("click", e => googleSignIn(e.currentTarget));
auth.getRedirectResult().catch(err => {
  if (err && err.code !== "auth/popup-closed-by-user") showMessage(friendlyError(err), true);
});

/* ---------- FUTA AKAUNTI ---------- */
function isGoogleUser(u) {
  return !!u && u.providerData.some(p => p.providerId === "google.com");
}

function openDeleteAccount() {
  if (!currentUser) return;
  $("deletePwRow").classList.toggle("hidden", isGoogleUser(currentUser));
  $("deletePw").value = "";
  $("deleteGo").disabled = false;
  openModal("deleteModal");
}

async function deleteAllIn(ref) {
  const snap = await ref.get();
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = db.batch();
    snap.docs.slice(i, i + 400).forEach(d => batch.delete(d.ref));
    await batch.commit();
  }
}

$("deleteForm").addEventListener("submit", async e => {
  e.preventDefault();
  const user = currentUser;
  if (!user) return;
  const google = isGoogleUser(user);
  const pw = $("deletePw").value;
  if (!google && !pw) return showMessage("Andika nenosiri lako kuthibitisha.", true);
  $("deleteGo").disabled = true;
  try {
    // 1) Thibitisha tena (Firebase inahitaji hivyo kabla ya kufuta akaunti)
    if (google) await user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
    else await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, pw));

    // 2) Futa data yako
    const base = db.collection("users").doc(user.uid);
    for (const sub of ["savedMovies", "progress", "watched", "blocked"]) await deleteAllIn(base.collection(sub));
    await db.collection("profiles").doc(user.uid).delete().catch(() => {});

    // 3) Futa akaunti yenyewe
    await user.delete();
    closeModal("deleteModal");
    showMessage("Akaunti yako imefutwa.");
  } catch (err) {
    if (err && err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
      showMessage(friendlyError(err), true);
    }
  } finally { $("deleteGo").disabled = false; }
});

$("resetPassword").addEventListener("click", async () => {
  const email = $("email").value.trim();
  if (!email) return showMessage("Andika barua pepe yako kwanza.", true);
  try {
    await auth.sendPasswordResetEmail(email);
    closeModal("authModal");
    showMessage("Kiungo cha kubadilisha nenosiri kimetumwa kwenye barua pepe yako.");
  } catch (err) { showMessage(friendlyError(err), true); }
});

function makeLayoutBtn() {
  let desk = false;
  try { desk = localStorage.getItem("pm_layout") === "desktop"; } catch (e) {}
  const b = el("button", "ghost", desk ? "📱 Rudi muonekano wa simu" : "🖥 Muonekano wa desktop");
  b.addEventListener("click", () => {
    try { if (desk) localStorage.removeItem("pm_layout"); else localStorage.setItem("pm_layout", "desktop"); } catch (e) {}
    location.reload();
  });
  return b;
}

function renderAccount() {
  const box = $("accountBox");
  const old = document.getElementById("adminCard");
  if (old) old.remove();
  box.replaceChildren();
  if (!currentUser) return;

  const admin = isAdminUser(currentUser);
  const email = currentUser.email || "";

  const dn = ((myProfile && myProfile.displayName) || "").trim();
  const av = el("div", "avatar", ((dn || email)[0] || "?").toUpperCase());
  av.style.background = AVATARS[(myProfile && myProfile.avatar) || 0] || AVATARS[0];
  box.append(av);
  box.append(el("h3", "", dn || email));
  if (dn) { const em = el("p", "muted", email); em.style.cssText = "margin:0 0 6px;font-size:13px"; box.append(em); }
  box.append(el("span", "role" + (admin ? " admin" : ""), admin ? "Admin" : "Mtumiaji"));
  const stack = el("div", "stack");
  const out = el("button", "ghost", "Toka");
  out.addEventListener("click", async () => {
    try { await auth.signOut(); } catch (err) { showMessage(friendlyError(err), true); }
  });
  if (deferredInstall) {
    const inst = el("button", "", "📲 Sakinisha app");
    inst.addEventListener("click", async () => {
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch (e) {}
      deferredInstall = null;
      renderAccount();
    });
    stack.append(inst);
  }
  const hist = el("button", "ghost", "Futa historia ya kutazama");
  hist.addEventListener("click", clearHistory);
  const prof = el("button", "ghost", "✏️ Hariri wasifu");
  prof.addEventListener("click", openProfile);
  const delBtn = el("button", "ghost", "Futa akaunti");
  delBtn.style.color = "var(--danger)";
  delBtn.addEventListener("click", openDeleteAccount);
  stack.append(prof, hist, makeLayoutBtn(), out, delBtn);

  const links = el("div", "footlinks");
  links.style.marginTop = "14px";
  [["privacy.html", "Faragha"], ["terms.html", "Masharti"],
   ["https://wa.me/255675295764?text=Habari%2C%20nahitaji%20msaada%20wa%20Prosper%20Movies.", "Msaada"]].forEach(([h, t]) => {
    const a = el("a", "", t);
    a.href = h;
    if (h.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
    links.append(a);
  });
  box.append(stack, links);

  /* Sehemu ya admin inaonekana kwa admin tu */
  if (admin) {
    const card = el("div", "admin-card");
    card.id = "adminCard";
    const h = el("h3");
    h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>';
    h.append(document.createTextNode("Zana za Admin"));
    card.append(h, el("p", "muted", "Zinaonekana kwa akaunti za admin tu."));
    const st = el("div", "stack");
    [["./admin.html", "Simamia Filamu na Malipo"], ["./series-admin.html", "Simamia Series"], ["./connection-admin.html", "Simamia Connection"]].forEach(([href, label]) => {
      const a = el("a", "linkbtn", label); a.href = href; st.append(a);
    });
    card.append(st);
    box.after(card);
  }
}

let contentLoaded = false;

function loadContent() {
  if (contentLoaded) return;
  contentLoaded = true;
  loadIntro();
  loadAds();
  loadWatched();
  loadSavedOwnIds();
  loadPassCfg();
  loadFeatured();
  loadConnections();
  loadOwnMovies();
  loadSeries();
}

let gateMode = "login";
function updateGate() {
  $("gSubmit").textContent = gateMode === "login" ? "Ingia" : "Jisajili";
  $("gToggle").textContent = gateMode === "login" ? "Tengeneza akaunti" : "Nina akaunti tayari";
  $("gPassword").autocomplete = gateMode === "login" ? "current-password" : "new-password";
}
$("gToggle").addEventListener("click", () => { gateMode = gateMode === "login" ? "signup" : "login"; updateGate(); });

$("gateForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("gEmail").value.trim(), password = $("gPassword").value;
  $("gSubmit").disabled = true;
  try {
    if (gateMode === "signup") {
      const c = await auth.createUserWithEmailAndPassword(email, password);
      c.user.sendEmailVerification().catch(() => {});
      showMessage("Akaunti imetengenezwa!");
    } else {
      await auth.signInWithEmailAndPassword(email, password);
    }
  } catch (err) { showMessage(friendlyError(err), true); }
  finally { $("gSubmit").disabled = false; }
});

$("gReset").addEventListener("click", async () => {
  const email = $("gEmail").value.trim();
  if (!email) return showMessage("Andika barua pepe yako kwanza.", true);
  try { await auth.sendPasswordResetEmail(email); showMessage("Kiungo cha kubadilisha nenosiri kimetumwa kwenye barua pepe yako."); }
  catch (err) { showMessage(friendlyError(err), true); }
});

auth.onAuthStateChanged(async user => {
  currentUser = user;
  renderAccount();

  if (user) {
    if (!(await deviceGate(user))) return;
    enterApp(user);
  } else {
    stopLive();
    stopAnnouncements();
    stopChat();
    document.body.classList.add("locked");
    contentLoaded = false;
    heroSet = false;
    clearInterval(heroTimer); heroItems = []; heroKey = "";
    purchased = new Set();
    myPayments = [];
    ownList = [];
    seriesList = [];
    connList = [];
    progressList = [];
    watchedMap = {};
    savedOwn = new Set();
    passExpiry = 0; passCfg = null; myProfile = {}; featuredIds = [];
    renderPass();
    $("payBox").classList.add("hidden");
    closePlayer();
    closeModal("payModal");
    $("gateText").textContent = "Ingia kwenye akaunti yako ili kutazama filamu na series.";
    $("gateForm").classList.remove("hidden");
  }
});
renderAccount();

/* ---------- SEARCH (OMDb) ---------- */
$("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const q = $("searchInput").value.trim();
  if (!q) return showMessage("Andika jina la filamu kwanza.", true);
  searchMovies(q);
});

function ownMatches(q) {
  q = q.toLowerCase();
  return ownList.map(x => ({ item: x, kind: "movie" }))
    .concat(seriesList.map(x => ({ item: x, kind: "series" })))
    .concat(connList.map(x => ({ item: x, kind: "series" })))
    .filter(({ item }) =>
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.genres || []).some(g => g.toLowerCase().includes(q)));
}

function gridHeading(grid, text, sub) {
  const h = el("div", "hlabel", text);
  if (sub) h.append(el("small", "", sub));
  grid.append(h);
}

function renderOwnResults(grid, matches) {
  gridHeading(grid, "Kwenye Prosper", matches.length + (matches.length === 1 ? " kitu" : " vitu"));
  matches.forEach(({ item, kind }) => grid.append(makeCard({
    title: item.title || "Bila jina",
    sub: (item.year ? item.year + " · " : "") + kindLabel(item, kind),
    poster: item.poster,
    badge: item.price > 0 ? (isUnlocked(item) ? "Imefunguliwa" : fmtPrice(item.price)) : "",
    badgeClass: item.price > 0 ? (isUnlocked(item) ? "open" : "paid") : "",
    onClick: () => openDetailOwn(item, kind)
  })));
}

/* matokeo ya papo hapo kutoka kwenye maktaba ya Prosper unapoandika */
let liveTimer = null;
$("searchInput").addEventListener("input", () => {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const q = $("searchInput").value.trim();
    if (q.length < 2) return;
    searchToken++;
    $("sectionTitle").textContent = "Kwenye Prosper";
    const grid = $("movieGrid");
    grid.replaceChildren();
    const m = ownMatches(q);
    if (m.length) renderOwnResults(grid, m);
    else grid.append(el("div", "empty", "Hakuna kwenye Prosper. Bonyeza Tafuta kutafuta mtandaoni."));
  }, 250);
});

async function searchMovies(query) {
  const token = ++searchToken;
  $("sectionTitle").textContent = "Matokeo ya: " + query;
  const grid = $("movieGrid");
  grid.replaceChildren();

  const mine = ownMatches(query);
  if (mine.length) renderOwnResults(grid, mine);
  const status = el("div", "empty", "Inatafuta mtandaoni...");
  grid.append(status);

  try {
    const url = "https://www.omdbapi.com/?apikey=" + encodeURIComponent(OMDB_API_KEY) +
      "&s=" + encodeURIComponent(query) + "&type=movie";
    const response = await fetch(url);
    if (!response.ok) throw new Error("Huduma ya utafutaji haipatikani.");
    const data = await response.json();
    if (token !== searchToken) return;
    status.remove();

    if (data.Response !== "True") {
      if (!mine.length) grid.append(el("div", "empty", "Hakuna filamu iliyopatikana. Jaribu jina jingine."));
      return;
    }
    gridHeading(grid, "Kutoka mtandaoni", "OMDb");
    (data.Search || []).forEach(m => grid.append(makeCard({
      title: m.Title, sub: m.Year || "",
      poster: m.Poster && m.Poster !== "N/A" ? m.Poster : "",
      onClick: () => showMovieDetails(m.imdbID)
    })));
  } catch (error) {
    if (token !== searchToken) return;
    status.remove();
    if (!mine.length) {
      grid.append(el("div", "empty", "Imeshindikana kutafuta mtandaoni. Kagua intaneti."));
      showMessage(error.message, true);
    }
  }
}

/* ---------- DETAILS ---------- */
async function showMovieDetails(imdbID) {
  openModal("detailModal");
  $("detailContent").textContent = "Inapakia maelezo ya filamu...";
  try {
    const url = "https://www.omdbapi.com/?apikey=" + encodeURIComponent(OMDB_API_KEY) +
      "&i=" + encodeURIComponent(imdbID) + "&plot=full";
    const movie = await (await fetch(url)).json();
    if (movie.Response !== "True") throw new Error("Maelezo ya filamu hayapatikani.");

    const layout = el("div", "detail");
    const poster = document.createElement("img");
    poster.src = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : placeholderPoster;
    poster.alt = "Poster ya " + movie.Title;
    poster.onerror = () => { poster.src = placeholderPoster; };

    const info = el("div");
    const meta = el("p", "muted", [movie.Year, movie.Runtime, movie.Genre,
      movie.imdbRating && movie.imdbRating !== "N/A" ? "IMDb " + movie.imdbRating : ""].filter(Boolean).join(" · "));
    const plot = el("p", "", movie.Plot && movie.Plot !== "N/A" ? movie.Plot : "Maelezo hayapo.");

    const row = el("div", "actions-row");
    const play = el("button", "", "▶ Cheza Filamu");
    play.addEventListener("click", () => openVideo(movie.Title, movie.imdbID));
    const save = el("button", "ghost", "Hifadhi");
    save.addEventListener("click", () => saveMovie(movie));
    row.append(play, save);

    info.append(el("h3", "", movie.Title), meta, plot, row);
    layout.append(poster, info);
    $("detailContent").replaceChildren(layout);
  } catch (error) {
    $("detailContent").textContent = friendlyError(error);
  }
}

/* ---------- PLAYER ---------- */
function toEmbedUrl(url) {
  url = (url || "").trim();
  const m = url.match(/youtube\.com\/embed\/([\w-]{11})/) ||
            url.match(/youtube\.com\/watch\?v=([\w-]{11})/) ||
            url.match(/youtu\.be\/([\w-]{11})/);
  if (m) return { type: "frame", src: "https://www.youtube.com/embed/" + m[1] };
  if (url.includes("dropbox.com")) {
    return { type: "video", src: url.replace("www.dropbox.com", "dl.dropboxusercontent.com").replace("?dl=0", "").replace("&dl=0", "") };
  }
  if (/\.(mp4|webm|m4v)(\?|$)/i.test(url)) return { type: "video", src: url };
  return { type: "frame", src: url };
}

function loadInPlayer(url, sub, q) {
  const frame = $("playerFrame"), video = $("playerVideo");
  introEnd = Number(q && q.intro) || 0;
  hideIntro();
  let r = toEmbedUrl(url);
  if (r.type === "video") {
    setupQuality(url, q);
    r = toEmbedUrl(qOpts[qIdx].url);
  } else {
    qOpts = []; qIdx = 0;
    $("pQual").classList.add("hidden");
  }
  $("episodePanel").classList.add("hidden");
  if (r.type === "video") {
    frame.src = "about:blank";
    frame.style.display = "none";
    $("pwrap").style.display = "block";
    video.controls = false;
    video.muted = prefOn("pm_muted", false);
    video.disablePictureInPicture = true;
    video.oncontextmenu = ev => ev.preventDefault();
    vidFails = {};
    video.src = r.src;
    applySpeed();
    syncMute();
    showControls();
    setSubtitle(sub || "");
    video.play().catch(() => {});
  } else {
    $("pwrap").style.display = "none";
    setSubtitle("");
    video.pause();
    video.removeAttribute("src");
    frame.style.display = "block";
    frame.src = r.src;
  }
}

function closePlayer() {
  saveProgress(true);
  exitPfs();
  cancelPreroll();
  hideBelow();
  resetSleep();
  playCtx = null; seriesCtx = null; pendingSeek = 0;
  $("pwrap").style.display = "none";
  setSubtitle("");
  const video = $("playerVideo");
  video.pause();
  video.removeAttribute("src");
  $("playerFrame").src = "about:blank";
  $("episodePanel").classList.add("hidden");
  closeModal("playerModal");
  currentImdbID = null;
}
$("closePlayer").addEventListener("click", closePlayer);

/* Server 1-3 zinaonekana kwa filamu za OMDb tu */
function setServers(show) { $("serverRow").classList.toggle("hidden", !show); }

function openVideo(title, imdbID) {
  currentImdbID = imdbID;
  hideBelow();
  playCtx = null; seriesCtx = null; pendingSeek = 0;
  $("pNext").classList.add("hidden");
  $("playerTitle").textContent = title;
  setServers(true);
  loadServer(1);
  closeModal("detailModal");
  openModal("playerModal");
}

function loadServer(num) {
  if (!currentImdbID) return;
  const urls = {
    1: "https://vidsrc.to/embed/movie/" + currentImdbID,
    2: "https://www.2embed.cc/embed/" + currentImdbID,
    3: "https://multiembed.mov/?video_id=" + currentImdbID + "&tmdb=0"
  };
  loadInPlayer(urls[num]);
}
$("src1").addEventListener("click", () => loadServer(1));
$("src2").addEventListener("click", () => loadServer(2));
$("src3").addEventListener("click", () => loadServer(3));

$("customUrlBtn").addEventListener("click", () => {
  const input = prompt("Bandika HTTPS URL yako ya video (YouTube, Dropbox au .mp4):");
  if (!input) return;
  try {
    const url = new URL(input);
    if (url.protocol !== "https:") throw new Error("Lazima iwe HTTPS");
    loadInPlayer(url.href);
  } catch (e) { showMessage("Kiungo si sahihi. Tumia URL ya HTTPS.", true); }
});

$("playerVideo").addEventListener("loadedmetadata", () => {
  const v = $("playerVideo");
  if (v.src && v.videoWidth === 0) {
    showMessage("Video hii ina codec ambayo browser haisapoti (H.265?). Ibadilishe kuwa H.264 + AAC.", true);
  }
});

/* Video ikishindwa kupakia: jaribu ubora mwingine, kisha jaribu tena mara moja */
let vidFails = {};
$("playerVideo").addEventListener("error", () => {
  const v = $("playerVideo");
  if (!v.getAttribute("src") || !qOpts.length) return;
  const code = v.error ? v.error.code : 0;
  if (code === 1) return;                        // tumesimamisha wenyewe
  const t = v.currentTime || pendingSeek || 0;
  vidFails[qIdx] = (vidFails[qIdx] || 0) + 1;

  if (navigator.onLine === false) {
    showMessage("Hakuna intaneti. Rudi mtandaoni kisha ujaribu tena.", true);
    return;
  }
  for (let i = 1; i < qOpts.length; i++) {       // ubora mwingine ambao haujashindwa
    const n = (qIdx + i) % qOpts.length;
    if (!vidFails[n]) {
      qIdx = n; pendingSeek = t;
      v.src = toEmbedUrl(qOpts[n].url).src;
      syncQual();
      v.play().catch(() => {});
      showMessage("Video imekwama. Nimebadilisha ubora kuwa " + qOpts[n].label + ".");
      return;
    }
  }
  if (code !== 4 && vidFails[qIdx] === 1) {      // jaribu tena mara moja (mtandao unaweza kuwa umekatika kwa muda)
    pendingSeek = t;
    setTimeout(() => { if (v.getAttribute("src")) { v.load(); v.play().catch(() => {}); } }, 1500);
    showMessage("Naanza tena video...");
    return;
  }
  showMessage("Video hii haipatikani kwa sasa. Jaribu tena baadaye.", true);
});

/* =====================================================
   KICHEZA CHA KISASA: vidhibiti vyake vyenyewe
===================================================== */
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
let swipeDone = false, introEnd = 0, sleepIdx = 0, sleepTimer = null;
const IC = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
};

let hideTimer = null, seeking = false, lastTap = 0;

function fmtT(t) {
  t = Math.max(0, Math.floor(t || 0));
  const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
}

function applySpeed() {
  $("playerVideo").playbackRate = SPEEDS[speedIdx];
  $("pSpeed").textContent = SPEEDS[speedIdx] + "x";
}
function syncMute() { $("pMute").innerHTML = $("playerVideo").muted ? IC.mute : IC.vol; }
function syncPlay() { $("pPlay").innerHTML = $("playerVideo").paused ? IC.play : IC.pause; }

function updateSeek() {
  const v = $("playerVideo"), d = v.duration || 0;
  $("pCur").textContent = fmtT(v.currentTime);
  $("pDur").textContent = fmtT(d);
  if (seeking) return;
  const frac = d ? v.currentTime / d : 0;
  $("pSeek").value = Math.round(frac * 1000);
  $("pSeek").style.setProperty("--p", (frac * 100) + "%");
}

function showControls() {
  const pc = $("pc");
  $("pTitle").textContent = $("playerTitle").textContent;
  pc.classList.add("show");
  clearTimeout(hideTimer);
  if (!$("playerVideo").paused) {
    hideTimer = setTimeout(() => pc.classList.remove("show"), 3000);
  }
}

function skip(sec) {
  const v = $("playerVideo");
  v.currentTime = Math.min(Math.max(0, v.currentTime + sec), v.duration || 1e9);
}

/* gusa video: onyesha/ficha vidhibiti; gusa mara mbili kushoto/kulia: ruka sekunde 10 */
$("pc").addEventListener("click", e => {
  if (swipeDone) { swipeDone = false; return; }
  if (e.target.closest("button, input")) return showControls();
  const now = Date.now();
  if (now - lastTap < 300) {
    const x = e.offsetX / $("pc").clientWidth;
    if (x < 0.4) skip(-10);
    else if (x > 0.6) skip(10);
    lastTap = 0;
    return showControls();
  }
  lastTap = now;
  if ($("pc").classList.contains("show")) $("pc").classList.remove("show");
  else showControls();
});

$("pPlay").addEventListener("click", () => {
  const v = $("playerVideo");
  if (v.paused) v.play().catch(() => {}); else v.pause();
});
$("pBack").addEventListener("click", () => skip(-10));
$("pFwd").addEventListener("click", () => skip(10));
$("pMute").addEventListener("click", () => {
  const v = $("playerVideo");
  v.muted = !v.muted;
  setPref("pm_muted", v.muted);
  syncMute();
});
$("pSpeed").addEventListener("click", () => {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  try { localStorage.setItem("pm_speed", String(SPEEDS[speedIdx])); } catch (e) {}
  applySpeed();
});

$("pSeek").addEventListener("input", () => {
  const v = $("playerVideo");
  seeking = true;
  if (v.duration) v.currentTime = $("pSeek").value / 1000 * v.duration;
  $("pSeek").style.setProperty("--p", ($("pSeek").value / 10) + "%");
  $("pCur").textContent = fmtT(v.currentTime);
});
$("pSeek").addEventListener("change", () => { seeking = false; updateSeek(); });

$("pNext").addEventListener("click", () => { nextEpisode(); });

function nextEpisode() {
  if (!seriesCtx) return false;
  const { s, seasons, si, ei } = seriesCtx;
  const eps = (seasons[si].episodes || []);
  if (ei + 1 < eps.length) { selectEpisode(s, seasons, si, ei + 1); return true; }
  if (si + 1 < seasons.length && (seasons[si + 1].episodes || []).length) {
    selectEpisode(s, seasons, si + 1, 0);
    return true;
  }
  return false;
}

/* ---- Skrini nzima: ya kweli kwanza; ikishindikana (WebView ya APK) ya app yenyewe ---- */
function updatePfsOrientation() {
  if (!document.body.classList.contains("pfs")) return;
  const land = window.innerWidth > window.innerHeight;
  document.body.classList.toggle("land", land);
  document.body.classList.toggle("port", !land);
}
function enterPfs() {
  document.body.classList.add("pfs");
  updatePfsOrientation();
  showControls();
}
function exitPfs() {
  document.body.classList.remove("pfs", "land", "port");
}
function realFsElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}
function exitRealFs() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen;
  if (fn) { try { fn.call(document); } catch (e) {} }
}

window.addEventListener("resize", updatePfsOrientation);
window.addEventListener("orientationchange", () => setTimeout(updatePfsOrientation, 150));
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && screen.orientation && screen.orientation.unlock) {
    try { screen.orientation.unlock(); } catch (e) {}
  }
});

$("pBackBtn").addEventListener("click", () => {
  if (realFsElement()) exitRealFs(); else exitPfs();
});

$("pFull").addEventListener("click", async () => {
  if (document.body.classList.contains("pfs")) return exitPfs();
  if (realFsElement()) return exitRealFs();

  const t = $("pwrap");
  const fn = t.requestFullscreen || t.webkitRequestFullscreen || t.msRequestFullscreen;
  if (!fn) return enterPfs();

  try {
    const r = fn.call(t);
    if (r && r.then) await r;
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }
  } catch (e) {
    enterPfs();
  }
});

/* ---- matukio ya video ---- */
$("playerVideo").addEventListener("volumechange", syncMute);
$("playerVideo").addEventListener("play", () => { syncPlay(); showControls(); });
$("playerVideo").addEventListener("pause", () => { syncPlay(); showControls(); saveProgress(true); });
$("playerVideo").addEventListener("durationchange", updateSeek);
$("playerVideo").addEventListener("timeupdate", () => { updateSeek(); updateIntro(); saveProgress(false); });
$("playerVideo").addEventListener("loadedmetadata", () => {
  const v = $("playerVideo");
  if (pendingSeek > 0) {
    try { v.currentTime = pendingSeek; } catch (e) {}
    pendingSeek = 0;
  }
  applySpeed();
  updateSeek();
});
$("playerVideo").addEventListener("ended", () => {
  syncPlay();
  if (seriesCtx && nextEpisode()) return;
  clearProgress();
});

syncMute();
syncPlay();

/* =====================================================
   ENDELEA KUTAZAMA
===================================================== */
function progressRef(id) {
  return db.collection("users").doc(currentUser.uid).collection("progress").doc(id);
}

function saveProgress(force) {
  if (!currentUser || !playCtx) return;
  const v = $("playerVideo");
  if ($("pwrap").style.display === "none" || v.ended || !v.duration || isNaN(v.duration)) return;
  const now = Date.now();
  if (!force && now - lastSave < 15000) return;
  lastSave = now;
  const pos = Math.floor(v.currentTime), dur = Math.floor(v.duration);

  if (playCtx.kind === "movie") {
    if (dur - pos < 30) { progressRef(playCtx.id).delete().catch(() => {}); return; }
    if (pos < 10) return;
  }
  progressRef(playCtx.id).set({
    itemId: playCtx.id, kind: playCtx.kind, title: playCtx.title, poster: playCtx.poster,
    position: pos, duration: dur, si: playCtx.si || 0, ei: playCtx.ei || 0,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }).catch(() => {});
}

function savePointer(seekPos) {
  if (!currentUser || !playCtx) return;
  progressRef(playCtx.id).set({
    itemId: playCtx.id, kind: "series", title: playCtx.title, poster: playCtx.poster,
    position: seekPos || 0, duration: 0, si: playCtx.si || 0, ei: playCtx.ei || 0,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }).catch(() => {});
}

function clearProgress() {
  if (!currentUser || !playCtx) return;
  progressRef(playCtx.id).delete().catch(() => {});
}

function renderContinue() {
  const grid = $("contGrid"), h = $("contH");
  grid.replaceChildren();
  const items = [];
  progressList.forEach(p => {
    const item = findItem(p.itemId);
    if (item) items.push({ p, item });
  });
  grid.classList.toggle("hidden", !items.length);
  h.classList.toggle("hidden", !items.length);

  items.forEach(({ p, item }) => {
    const pct = p.duration > 0 ? Math.min(100, Math.round(p.position / p.duration * 100)) : 0;
    const card = makeCard({
      title: item.title || "Bila jina",
      sub: p.kind === "series" ? "Ep " + ((p.ei || 0) + 1) + (pct ? " · " + pct + "%" : "") : pct + "% imetazamwa",
      poster: item.poster, badge: "Endelea",
      onClick: () => resumeItem(item, p)
    });
    const bar = el("div", "prog");
    const fill = document.createElement("i");
    fill.style.width = pct + "%";
    bar.append(fill);
    card.querySelector(".poster").append(bar);
    grid.append(card);
  });
}

function resumeItem(item, p) {
  if (p.kind === "series") openSeries(item, { si: p.si, ei: p.ei, seek: p.position });
  else playOwn(item, p.position);
}

/* =====================================================
   HESABU YA KUTAZAMA (kwa admin dashboard)
===================================================== */
function countView(item, kind) {
  if (!currentUser || !item || !item.id) return;
  db.collection("viewCounts").doc(item.id).set({
    title: item.title || "", kind: kind,
    count: firebase.firestore.FieldValue.increment(1),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: true }).catch(() => {});

  /* kwa mapendekezo */
  watchedMap[item.id] = item.genres || [];
  db.collection("users").doc(currentUser.uid).collection("watched").doc(item.id).set({
    title: item.title || "", kind: kind, genres: item.genres || [],
    at: firebase.firestore.FieldValue.serverTimestamp()
  }).catch(() => {});
}

/* =====================================================
   MANUKUU (subtitles): .srt au .vtt
===================================================== */
let subTrack = null, subOn = true, subBlob = null, subToken = 0;

function srtToVtt(t) {
  t = t.replace(/\r+/g, "").replace(/^\uFEFF/, "");
  if (/^WEBVTT/.test(t)) return t;
  return "WEBVTT\n\n" + t.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
}

function syncCC() { $("pCC").classList.toggle("on", subOn); }

async function setSubtitle(url) {
  const v = $("playerVideo");
  const my = ++subToken;
  v.querySelectorAll("track").forEach(t => t.remove());
  if (subBlob) { URL.revokeObjectURL(subBlob); subBlob = null; }
  subTrack = null;
  $("pCC").classList.add("hidden");
  if (!url) return;

  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error("subtitle");
    const text = srtToVtt(await r.text());
    if (my !== subToken) return;
    subBlob = URL.createObjectURL(new Blob([text], { type: "text/vtt" }));
    const tr = document.createElement("track");
    tr.kind = "subtitles";
    tr.label = "Manukuu";
    tr.srclang = "sw";
    tr.src = subBlob;
    v.append(tr);
    tr.track.mode = subOn ? "showing" : "hidden";
    subTrack = tr;
    $("pCC").classList.remove("hidden");
    syncCC();
  } catch (e) {
    if (my === subToken) {
      showMessage("Manukuu hayapatikani. Weka faili ndani ya repo (mfano subs/jina.srt) au link ya HTTPS.", true);
    }
  }
}

$("pCC").addEventListener("click", () => {
  subOn = !subOn;
  if (subTrack) subTrack.track.mode = subOn ? "showing" : "hidden";
  syncCC();
});

/* =====================================================
   TANGAZO, "MPYA" NA MAPENDEKEZO
===================================================== */
function isNew(item) {
  const sec = item && item.createdAt && item.createdAt.seconds;
  return !!sec && (Date.now() / 1000 - sec) < 7 * 86400;
}

async function loadWatched() {
  if (!currentUser) return;
  try {
    const snap = await db.collection("users").doc(currentUser.uid).collection("watched").get();
    watchedMap = {};
    snap.forEach(d => { watchedMap[d.id] = d.data().genres || []; });
    renderRecs();
  } catch (e) { console.info("Watched", e); }
}

function renderRecs() {
  const grid = $("recGrid"), h = $("recH");
  grid.replaceChildren();

  const taste = {};
  Object.keys(watchedMap).forEach(id => (watchedMap[id] || []).forEach(g => { taste[g] = (taste[g] || 0) + 1; }));
  progressList.forEach(p => {
    const it = findItem(p.itemId);
    if (it) (it.genres || []).forEach(g => { taste[g] = (taste[g] || 0) + 1; });
  });

  const all = ownList.map(x => ({ item: x, kind: "movie" }))
    .concat(seriesList.map(x => ({ item: x, kind: "series" })))
    .concat(connList.map(x => ({ item: x, kind: "series" })));

  const picks = all
    .filter(({ item }) => !(item.id in watchedMap) && !progressList.some(p => p.itemId === item.id))
    .map(({ item, kind }) => ({
      item, kind,
      score: (item.genres || []).reduce((n, g) => n + (taste[g] || 0), 0)
    }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  grid.classList.toggle("hidden", !picks.length);
  h.classList.toggle("hidden", !picks.length);

  picks.forEach(({ item, kind }) => grid.append(makeCard({
    title: item.title || "Bila jina",
    sub: (item.year ? item.year + " · " : "") + kindLabel(item, kind),
    poster: item.poster,
    badge: item.price > 0 ? (isUnlocked(item) ? "Imefunguliwa" : fmtPrice(item.price)) : "",
    badgeClass: item.price > 0 ? (isUnlocked(item) ? "open" : "paid") : "",
    onClick: () => openDetailOwn(item, kind)
  })));
}

/* =====================================================
   MATANGAZO KWENYE KICHEZA (pre-roll na banner chini ya video)
   Hayaonekani kwa admin wala kwa filamu/series za kulipia.
===================================================== */
let adTimer = null, adToken = 0;

async function loadAds() {
  try {
    const snap = await db.collection("settings").doc("ads").get();
    adsCfg = snap.exists ? snap.data() : null;
  } catch (e) { adsCfg = null; }
}

function adsActive(item) {
  return !!(adsCfg && adsCfg.enabled && item && !(item.price > 0) && !isAdminUser(currentUser));
}

function sendAd(frame, html) {
  frame.onload = () => {
    try { frame.contentWindow.postMessage({ html: html }, "*"); } catch (e) {}
  };
  frame.src = "ad.html?t=" + Date.now();
}

function startPlayback(item, go) {
  if (!adsActive(item)) { hideBelow(); go(); return; }
  showBelow();
  if (adsCfg.preroll) showPreroll(go); else go();
}

function showPreroll(done) {
  const my = ++adToken;
  const layer = $("adLayer"), frame = $("adFrame"), skip = $("adSkip"), count = $("adCount");
  const total = Math.min(Math.max(parseInt(adsCfg.prerollSeconds, 10) || 8, 5), 20);
  const skipAt = Math.min(Math.max(parseInt(adsCfg.skipAfter, 10) || 5, 3), total);
  let left = total, elapsed = 0;

  frame.style.width = (parseInt(adsCfg.prerollW, 10) || 300) + "px";
  frame.style.height = (parseInt(adsCfg.prerollH, 10) || 250) + "px";
  skip.classList.add("hidden");
  count.textContent = "Video inaanza baada ya " + left + "s";
  layer.classList.remove("hidden");
  sendAd(frame, adsCfg.preroll);

  function finish() {
    if (my !== adToken) return;
    clearInterval(adTimer); adTimer = null;
    layer.classList.add("hidden");
    frame.onload = null;
    frame.src = "about:blank";
    done();
  }

  clearInterval(adTimer);
  adTimer = setInterval(() => {
    left--; elapsed++;
    count.textContent = left > 0 ? "Video inaanza baada ya " + left + "s" : "Inaanza...";
    if (elapsed >= skipAt) skip.classList.remove("hidden");
    if (left <= 0) finish();
  }, 1000);
  skip.onclick = finish;
}

function cancelPreroll() {
  adToken++;
  clearInterval(adTimer); adTimer = null;
  $("adLayer").classList.add("hidden");
  $("adFrame").onload = null;
  $("adFrame").src = "about:blank";
}

function showBelow() {
  if (!adsCfg || !adsCfg.below) return hideBelow();
  const box = $("adBelow"), frame = $("adBelowFrame");
  frame.style.width = (parseInt(adsCfg.belowW, 10) || 320) + "px";
  frame.style.height = (parseInt(adsCfg.belowH, 10) || 50) + "px";
  box.classList.remove("hidden");
  sendAd(frame, adsCfg.below);
}

function hideBelow() {
  $("adBelow").classList.add("hidden");
  $("adBelowFrame").onload = null;
  $("adBelowFrame").src = "about:blank";
}

/* =====================================================
   UBORA WA VIDEO (480p / 720p)
===================================================== */
let qOpts = [], qIdx = 0;

function syncQual() {
  $("pQual").textContent = qOpts[qIdx] ? qOpts[qIdx].label : "";
  $("pQual").classList.toggle("hidden", qOpts.length < 2);
}

function setupQuality(url, q) {
  qOpts = [{ label: "Kawaida", url: url }];
  if (q && q.q720) qOpts.push({ label: "HD 720p", url: q.q720 });
  if (q && q.q480) qOpts.push({ label: "480p", url: q.q480 });
  qIdx = 0;
  const c = navigator.connection || {};
  const slow = c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || "");
  if (slow) {
    const i = qOpts.findIndex(o => o.label === "480p");
    if (i > 0) qIdx = i;
  }
  syncQual();
}

$("pQual").addEventListener("click", () => {
  if (qOpts.length < 2) return;
  const v = $("playerVideo"), t = v.currentTime, was = !v.paused;
  qIdx = (qIdx + 1) % qOpts.length;
  pendingSeek = t;
  v.src = toEmbedUrl(qOpts[qIdx].url).src;
  syncQual();
  if (was) v.play().catch(() => {});
  showMessage("Ubora: " + qOpts[qIdx].label);
});

/* =====================================================
   HIFADHI (filamu na series zetu), SHIRIKI, FUTA HISTORIA
===================================================== */
let savedOwn = new Set();

async function loadSavedOwnIds() {
  if (!currentUser) return;
  try {
    const snap = await db.collection("users").doc(currentUser.uid).collection("savedMovies").get();
    savedOwn = new Set();
    snap.forEach(d => { if (d.data().own) savedOwn.add(d.id); });
  } catch (e) { console.info("Saved ids", e); }
  try { refreshHeroSave(); } catch (e) {}
}

async function toggleSaveOwn(item, kind) {
  if (!currentUser) {
    showMessage("Ingia kwenye akaunti kwanza ili kuhifadhi.", true);
    openAuth("login");
    return false;
  }
  const sid = "own_" + item.id;
  const ref = db.collection("users").doc(currentUser.uid).collection("savedMovies").doc(sid);
  try {
    if (savedOwn.has(sid)) {
      await ref.delete();
      savedOwn.delete(sid);
      showMessage("Imeondolewa kwenye orodha yako.");
      return false;
    }
    await ref.set({
      own: true, itemId: item.id, kind: kind,
      title: item.title || "", year: item.year || "", poster: item.poster || "",
      savedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    savedOwn.add(sid);
    showMessage("Imehifadhiwa.");
    return true;
  } catch (error) {
    showMessage(friendlyError(error), true);
    return savedOwn.has(sid);
  }
}

function openSaved(movie) {
  if (movie.own) {
    const it = findItem(movie.itemId);
    if (it) return openDetailOwn(it, movie.kind);
    return showMessage("Hii haipatikani tena kwenye Prosper.", true);
  }
  showMovieDetails(movie.imdbID);
}

async function shareItem(item) {
  const data = {
    title: "Prosper Movies",
    text: (item.title || "Filamu") + " kwenye Prosper Movies",
    url: location.origin + location.pathname.replace(/[^/]*$/, "") + (item && item.id ? "?w=" + encodeURIComponent(item.id) : "")
  };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); showMessage("Link imenakiliwa."); }
  } catch (e) {}
}

/* =====================================================
   KIUNGO CHA KUSHIRIKI: ?w=<id> inafungua filamu moja kwa moja
===================================================== */
let deepLinkId = (() => {
  try {
    const w = new URLSearchParams(location.search).get("w") || "";
    return /^[A-Za-z0-9._-]{1,60}$/.test(w) ? w : "";
  } catch (e) { return ""; }
})();
let deepLinkTimer = null;

function clearDeepLink() {
  deepLinkId = "";
  clearInterval(deepLinkTimer); deepLinkTimer = null;
  try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
}

function openDeepLink() {
  if (!deepLinkId || deepLinkTimer) return;
  const id = deepLinkId;
  let tries = 0;
  deepLinkTimer = setInterval(() => {
    const it = findItem(id);
    if (it) {
      clearDeepLink();
      openDetailOwn(it, (seriesList.includes(it) || it._conn) ? "series" : "movie");
    } else if (++tries > 30) {
      clearDeepLink();
      showMessage("Hii haipatikani tena kwenye Prosper.", true);
    }
  }, 400);
}

async function clearHistory() {
  if (!currentUser) return;
  if (!confirm("Futa historia yote ya kutazama (Endelea kutazama na mapendekezo)?")) return;
  try {
    const base = db.collection("users").doc(currentUser.uid);
    const [p, w] = await Promise.all([base.collection("progress").get(), base.collection("watched").get()]);
    const batch = db.batch();
    p.forEach(d => batch.delete(d.ref));
    w.forEach(d => batch.delete(d.ref));
    await batch.commit();
    watchedMap = {}; progressList = [];
    renderContinue(); renderRecs();
    showMessage("Historia imefutwa.");
  } catch (error) { showMessage(friendlyError(error), true); }
}

/* =====================================================
   TAARIFA (matangazo ya admin): zinaonekana juu papo hapo
===================================================== */
let annList = [], annUnsub = null, annFirst = true, notifQueue = [], notifBusy = false, notifTimer = null;

function seenKey() { return "ann_seen_" + (currentUser ? currentUser.uid : "x"); }
function getSeen() { try { return parseInt(localStorage.getItem(seenKey()), 10) || 0; } catch (e) { return 0; } }
function setSeen(v) { try { localStorage.setItem(seenKey(), String(v)); } catch (e) {} }
function annSec(a) { return (a.createdAt && a.createdAt.seconds) || 0; }
function unreadCount() { const s = getSeen(); return annList.filter(a => annSec(a) > s).length; }

function updateBell() {
  const n = unreadCount();
  const dot = $("bellDot");
  dot.textContent = n > 9 ? "9+" : String(n);
  dot.classList.toggle("hidden", !n);
  $("bellBtn").classList.toggle("ring", n > 0);
}

function agoStr(sec) {
  const d = Math.max(0, Date.now() / 1000 - sec);
  if (d < 60) return "sasa hivi";
  if (d < 3600) return "dakika " + Math.floor(d / 60) + " zilizopita";
  if (d < 86400) return "saa " + Math.floor(d / 3600) + " zilizopita";
  return "siku " + Math.floor(d / 86400) + " zilizopita";
}

function showNotif(a) {
  notifQueue.push(a);
  if (!notifBusy) nextNotif();
}

function nextNotif() {
  const a = notifQueue.shift();
  if (!a) { notifBusy = false; return; }
  notifBusy = true;
  $("notifTitle").textContent = a.title || "Taarifa mpya";
  $("notifText").textContent = a.text || "";
  $("notif").classList.add("show");
  try { if (navigator.vibrate && prefOn("pm_vibrate", true)) navigator.vibrate(60); } catch (e) {}
  clearTimeout(notifTimer);
  notifTimer = setTimeout(hideNotif, 8000);
}

function hideNotif() {
  $("notif").classList.remove("show");
  clearTimeout(notifTimer);
  setTimeout(nextNotif, 450);
}

function startAnnouncements() {
  stopAnnouncements();
  if (!currentUser) return;
  annFirst = true;
  annUnsub = db.collection("announcements").orderBy("createdAt", "desc").limit(30)
    .onSnapshot(snap => {
      annList = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(a => a.createdAt);
      if (annFirst) {
        annFirst = false;
        let seen = getSeen();
        if (!seen) { seen = Math.floor(Date.now() / 1000) - 3 * 86400; setSeen(seen); }
        annList.filter(a => annSec(a) > seen).slice(0, 2).reverse().forEach(showNotif);
      } else {
        snap.docChanges().forEach(ch => {
          if (ch.type === "added") {
            const a = { id: ch.doc.id, ...ch.doc.data() };
            if (a.createdAt) { showNotif(a); if (document.hidden) systemNotify(a); }
          }
        });
      }
      updateBell();
    }, err => console.info("Taarifa", err));
}

function stopAnnouncements() {
  if (annUnsub) { annUnsub(); annUnsub = null; }
  annList = []; notifQueue = [];
  hideNotif();
  updateBell();
}

function openInbox() {
  const list = $("inboxList");
  list.replaceChildren();
  if (!annList.length) list.append(el("p", "muted", "Hakuna taarifa bado."));
  const seen = getSeen();
  annList.forEach(a => {
    const row = el("div", "inbox-item" + (annSec(a) > seen ? " new" : ""));
    row.append(el("strong", "", a.title || "Taarifa"), el("p", "", a.text || ""), el("small", "", agoStr(annSec(a))));
    list.append(row);
  });
  openModal("inboxModal");
  const latest = annList.reduce((m, a) => Math.max(m, annSec(a)), 0);
  if (latest) { setSeen(latest); updateBell(); }
}

$("bellBtn").addEventListener("click", openInbox);
$("notif").addEventListener("click", e => {
  hideNotif();
  if (!e.target.closest("#notifX")) openInbox();
});

/* =====================================================
   MANDHARI (themes)
===================================================== */
const THEMES = [
  ["violet", "Violet", "#8b6bff", "#ffc857"],
  ["ocean", "Bahari", "#3aa0ff", "#ffd166"],
  ["sunset", "Machweo", "#ff7a45", "#ffd166"],
  ["forest", "Msitu", "#35c98a", "#ffd166"],
  ["rose", "Waridi", "#ff5fa2", "#ffc857"],
  ["amoled", "Usiku", "#8b6bff", "#16161d"]
];

function applyTheme(key) {
  if (!THEMES.some(t => t[0] === key)) key = "violet";
  if (key === "violet") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", key);
  try { localStorage.setItem("pm_theme", key); } catch (e) {}
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  const m = document.querySelector('meta[name="theme-color"]');
  if (m && bg) m.setAttribute("content", bg);
  document.querySelectorAll("#themeGrid .sw").forEach(b => b.classList.toggle("on", b.dataset.k === key));
}

function buildThemes() {
  const g = $("themeGrid");
  g.replaceChildren();
  THEMES.forEach(([k, label, c1, c2]) => {
    const b = el("button", "sw");
    b.type = "button";
    b.dataset.k = k;
    const i = document.createElement("i");
    i.style.background = "linear-gradient(135deg," + c1 + "," + c2 + ")";
    b.append(i, document.createTextNode(label));
    b.addEventListener("click", () => applyTheme(k));
    g.append(b);
  });
  let cur = "violet";
  try { cur = localStorage.getItem("pm_theme") || "violet"; } catch (e) {}
  applyTheme(cur);
}
buildThemes();

/* =====================================================
   CHAT YA WOTE: maandishi, stika, jibu, @jina, hariri/futa, maombi
   Salama na ya bure: ujumbe mfupi, bila links, kila sekunde 6
===================================================== */
const BAD_WORDS = ["fuck", "shit", "bitch", "asshole", "dick", "pussy", "kuma", "malaya", "mwanaharamu", "kumamayako", "kunguru wewe"];
const LINK_RE = /(https?:|www\.|\.com|\.net|\.org|wa\.me|t\.me)/i;

const EMOJIS = ("😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🙄 😬 😴 🤤 😪 🤐 🥴 🤢 🤧 😷 🤒 " +
  "👍 👎 👌 ✌️ 🤞 🤟 🤘 👏 🙌 🙏 💪 👋 🤝 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💕 💖 🔥 ✨ ⭐ 🌟 🎉 🎊 🎬 🍿 📺 🎥 🎶 🎵 ⚽ 🏆 💯 ✅ ❌ ⚠️ 😈 👀 🙈 🙉 🙊 💃 🕺 🥂 🍻 ☕ 🍕 🍔 🌍 🇹🇿").split(" ");

const STICKERS = [
  { id: "poa", e: "😎", t: "Poa!", g: "#7c5cff,#3a2b86" },
  { id: "asante", e: "🙏", t: "Asante", g: "#35c98a,#17694a" },
  { id: "hahaha", e: "😂", t: "Hahaha", g: "#ffb347,#c2410c" },
  { id: "karibu", e: "🤗", t: "Karibu", g: "#3aa0ff,#14507f" },
  { id: "pole", e: "🥺", t: "Pole", g: "#9aa4b2,#3b4452" },
  { id: "safi", e: "🔥", t: "Safi!", g: "#ff7a45,#8a3a1a" },
  { id: "mambo", e: "👋", t: "Mambo!", g: "#00d4c8,#0a6b72" },
  { id: "hongera", e: "🎉", t: "Hongera", g: "#ff5fa2,#8a2a63" },
  { id: "aisee", e: "😮", t: "Aisee!", g: "#f5c542,#a16207" },
  { id: "sawa", e: "👍", t: "Sawa", g: "#4ade80,#166534" },
  { id: "moyo", e: "❤️", t: "Moyo", g: "#fb7185,#9f1239" },
  { id: "lala", e: "😴", t: "Lala salama", g: "#818cf8,#312e81" },
  { id: "filamu", e: "🎬", t: "Filamu!", g: "#a78bfa,#4c1d95" },
  { id: "tazama", e: "🍿", t: "Tazama", g: "#fbbf24,#b45309" },
  { id: "shida", e: "😅", t: "Shida gani", g: "#38bdf8,#075985" },
  { id: "tupo", e: "🤝", t: "Tupo pamoja", g: "#34d399,#065f46" }
];

let chatUnsub = null, chatCur = [], chatOld = [], chatFirst = true, chatPane = "chat";
let chatEnabled = false, chatBanned = false, myNick = "", hasNickDoc = false, chatPinned = "", myLastReq = 0;
let blockedSet = new Set(), lastSend = 0, chatSeq = 0, replyTarget = null, newCount = 0, lastTopId = "", editingId = null;

function maskBad(t) {
  let out = t || "";
  BAD_WORDS.forEach(w => {
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    out = out.replace(re, m => "*".repeat(m.length));
  });
  return out;
}

function dayLabel(d) {
  const t = new Date(), y = new Date(Date.now() - 86400000);
  if (d.toDateString() === t.toDateString()) return "Leo";
  if (d.toDateString() === y.toDateString()) return "Jana";
  return d.toLocaleDateString();
}

function stickerOf(t) {
  const m = /^\[\[s:([a-z]+)\]\]$/.exec(t || "");
  return m ? (STICKERS.find(x => x.id === m[1]) || null) : null;
}

function stickerEl(st) {
  const d = el("div", "stk");
  d.style.background = "linear-gradient(135deg," + st.g + ")";
  d.append(el("div", "e", st.e), el("div", "t", st.t));
  return d;
}

function snippet(t) {
  const st = stickerOf(t);
  if (st) return "🖼 Stika: " + st.t;
  return maskBad(t || "").slice(0, 100);
}

function canWrite() {
  return !!(chatEnabled && !chatBanned && currentUser && currentUser.emailVerified && myNick);
}

async function loadChatState() {
  const uid = currentUser.uid;
  const [cfg, nick, ban, blk] = await Promise.all([
    db.collection("settings").doc("chat").get().catch(() => null),
    db.collection("chatUsers").doc(uid).get().catch(() => null),
    db.collection("chatBans").doc(uid).get().catch(() => null),
    db.collection("users").doc(uid).collection("blocked").get().catch(() => null)
  ]);
  chatEnabled = !!(cfg && cfg.exists && cfg.data().enabled);
  chatPinned = cfg && cfg.exists ? (cfg.data().pinned || "") : "";
  hasNickDoc = !!(nick && nick.exists);
  myNick = hasNickDoc ? (nick.data().name || "") : "";
  const lr = hasNickDoc ? nick.data().lastReqAt : null;
  myLastReq = lr && lr.toMillis ? lr.toMillis() : 0;
  chatBanned = !!(ban && ban.exists);
  blockedSet = new Set();
  if (blk) blk.forEach(d => blockedSet.add(d.id));
  updateChatNote();
}

function noteInto(note, writeReason) {
  note.replaceChildren();
  const add = (text, btnText, onClick) => {
    note.append(el("span", "", text));
    if (btnText) {
      const b = el("button", "ghost sm", btnText);
      b.type = "button";
      b.addEventListener("click", onClick);
      note.append(b);
    }
  };
  if (!chatEnabled) add("Chat imezimwa kwa sasa na msimamizi.");
  else if (chatBanned) add("Umezuiwa kuandika kwenye chat.");
  else if (!currentUser.emailVerified) {
    add("Thibitisha barua pepe yako ili uandike. Angalia kisanduku chako cha barua.", "Tuma tena", async () => {
      try { await currentUser.sendEmailVerification(); showMessage("Kiungo kimetumwa. Kisha rudi hapa."); }
      catch (e) { showMessage(friendlyError(e), true); }
    });
  }
  else if (!myNick) add("Chagua jina la chat ili uanze.", "Chagua jina", openNick);
  else { add(writeReason || ("Unaandika kama " + myNick), "Badilisha jina", openNick); return true; }
  return false;
}

function updateChatNote() {
  const note = $("chatNote"), form = $("chatForm"), cnt = $("chatCountRow");
  const ok = noteInto(note, null);
  if (ok && blockedSet.size) {
    const b = el("button", "ghost sm", "Ondoa vizuizi (" + blockedSet.size + ")");
    b.type = "button";
    b.addEventListener("click", unblockAll);
    note.append(b);
  }
  note.classList.remove("hidden");
  form.classList.toggle("hidden", !ok);
  cnt.classList.toggle("hidden", !ok);
  if (!ok) { $("emojiPanel").classList.add("hidden"); clearReply(); }

  const pin = $("chatPin");
  pin.textContent = chatPinned ? "📌 " + chatPinned : "";
  pin.classList.toggle("hidden", !chatPinned);

  /* maombi */
  const rn = $("reqNote"), rf = $("reqForm");
  const rok = noteInto(rn, "Unaomba kama " + myNick);
  rn.classList.remove("hidden");
  rf.classList.toggle("hidden", !rok);
}

function setPane(p) {
  chatPane = p;
  $("chatPane").classList.toggle("hidden", p !== "chat");
  $("reqPane").classList.toggle("hidden", p !== "req");
  $("segChat").classList.toggle("on", p === "chat");
  $("segReq").classList.toggle("on", p === "req");
  startChat();
}
$("segChat").addEventListener("click", () => setPane("chat"));
$("segReq").addEventListener("click", () => setPane("req"));

async function startChat() {
  if (!currentUser) return;
  const my = ++chatSeq;
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }

  if (!currentUser.emailVerified) {
    try { await currentUser.reload(); if (currentUser.emailVerified) await currentUser.getIdToken(true); } catch (e) {}
  }
  await loadChatState();
  if (my !== chatSeq) return;

  if (chatPane === "req") { loadRequests(); return; }

  $("chatList").replaceChildren(el("div", "empty", "Inapakia..."));
  chatFirst = true; chatCur = []; chatOld = []; lastTopId = ""; newCount = 0;
  chatUnsub = db.collection("globalChat").orderBy("createdAt", "desc").limit(30)
    .onSnapshot(snap => {
      chatCur = snap.docs;
      $("chatMore").classList.toggle("hidden", snap.size < 30 && !chatOld.length);
      renderChat(false);
    }, err => {
      $("chatList").replaceChildren(el("div", "empty", "Imeshindikana kupakia chat."));
      console.info("Chat", err);
    });
}

function stopChat() {
  chatSeq++;
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }
}

function nearBottom(box) { return box.scrollHeight - box.scrollTop - box.clientHeight < 140; }

function updateDown() {
  const box = $("chatBox"), b = $("chatDown");
  const near = nearBottom(box);
  b.classList.toggle("hidden", near);
  b.textContent = newCount ? "↓ " + newCount : "↓";
  if (near) newCount = 0;
}
$("chatBox").addEventListener("scroll", updateDown);
$("chatDown").addEventListener("click", () => { const box = $("chatBox"); box.scrollTop = box.scrollHeight; newCount = 0; updateDown(); });

function renderRichText(box, text) {
  const t = maskBad(text);
  const re = /@[A-Za-z0-9._-]{2,24}/g;
  let last = 0, m, mentioned = false;
  while ((m = re.exec(t)) !== null) {
    if (m.index > last) box.append(document.createTextNode(t.slice(last, m.index)));
    box.append(el("span", "mention", m[0]));
    if (myNick && m[0].slice(1).toLowerCase() === myNick.toLowerCase()) mentioned = true;
    last = m.index + m[0].length;
  }
  if (last < t.length) box.append(document.createTextNode(t.slice(last)));
  return mentioned;
}

function jumpTo(id) {
  const node = $("chatList").querySelector('[data-id="' + id + '"]');
  if (!node) return showMessage("Ujumbe wa awali haupo kwenye orodha. Bonyeza 'Pakia za zamani'.", true);
  node.scrollIntoView({ block: "center", behavior: "smooth" });
  const bub = node.querySelector(".cbub");
  if (bub) { bub.classList.remove("flash"); void bub.offsetWidth; bub.classList.add("flash"); }
}

function mention(name) {
  if (!canWrite() || !name) return;
  const ta = $("chatInput");
  ta.value = (ta.value ? ta.value + " " : "") + "@" + name + " ";
  updateCount();
  ta.focus();
}

function renderChat(keepPos) {
  const box = $("chatBox"), list = $("chatList");
  const prevH = box.scrollHeight;
  const wasNear = nearBottom(box);

  const seen = new Set(), all = [];
  chatCur.concat(chatOld).forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); all.push(d); } });
  all.reverse();

  list.replaceChildren();
  let lastDay = "";
  all.forEach(d => {
    const m = d.data({ serverTimestamps: "estimate" });
    if (!m || blockedSet.has(m.uid)) return;
    const dt = m.createdAt && m.createdAt.toDate ? m.createdAt.toDate() : new Date();
    const day = dt.toDateString();
    if (day !== lastDay) { lastDay = day; list.append(el("div", "csys", dayLabel(dt))); }

    const mine = !!(currentUser && m.uid === currentUser.uid);
    const st = stickerOf(m.text);
    const row = el("div", "cmsg" + (mine ? " me" : ""));
    row.dataset.id = d.id;
    row.append(el("div", "cav", ((m.name || "?")[0] || "?").toUpperCase()));

    const bub = el("div", "cbub" + (st ? " sticker" : ""));
    if (!mine) {
      const nm = el("div", "cname", m.name || "Mtumiaji");
      nm.addEventListener("click", () => mention(m.name));
      bub.append(nm);
    }
    if (m.replyTo) {
      const q = el("div", "quote");
      q.append(el("b", "", m.replyTo.name || ""), el("span", "", snippet(m.replyTo.text || "")));
      q.addEventListener("click", () => jumpTo(m.replyTo.id));
      bub.append(q);
    }
    if (st) bub.append(stickerEl(st));
    else {
      const tx = el("div", "ctext");
      if (renderRichText(tx, m.text)) bub.classList.add("hl");
      bub.append(tx);
    }

    const meta = el("div", "cmeta");
    meta.append(el("span", "", dt.getHours().toString().padStart(2, "0") + ":" + dt.getMinutes().toString().padStart(2, "0")));
    if (m.editedAt) meta.append(el("span", "edited", "imehaririwa"));
    const more = el("button", "cmore", "⋯");
    more.type = "button";
    more.setAttribute("aria-label", "Chaguzi");
    more.addEventListener("click", () => openMsgMenu(d.id, m, mine));
    meta.append(more);
    bub.append(meta);

    row.append(bub);
    list.append(row);
  });

  if (!list.children.length) list.append(el("div", "empty", "Hakuna ujumbe bado. Karibu uanze mazungumzo!"));

  const topId = all.length ? all[all.length - 1].id : "";
  if (keepPos) box.scrollTop += box.scrollHeight - prevH;
  else if (chatFirst || wasNear) { box.scrollTop = box.scrollHeight; chatFirst = false; newCount = 0; }
  else if (lastTopId && topId !== lastTopId) newCount++;
  lastTopId = topId;
  updateDown();
}

$("chatLoadMore").addEventListener("click", async () => {
  const oldest = (chatOld.length ? chatOld : chatCur).slice(-1)[0];
  if (!oldest) return;
  try {
    const snap = await db.collection("globalChat").orderBy("createdAt", "desc").startAfter(oldest).limit(30).get();
    chatOld = chatOld.concat(snap.docs);
    if (snap.size < 30) $("chatMore").classList.add("hidden");
    renderChat(true);
  } catch (e) { showMessage(friendlyError(e), true); }
});

/* ---- kuandika ---- */
function updateCount() {
  const ta = $("chatInput");
  $("chatCount").textContent = ta.value.length + "/300";
  ta.style.height = "auto";
  ta.style.height = Math.min(ta.scrollHeight, 110) + "px";
}
$("chatInput").addEventListener("input", updateCount);
$("chatInput").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("chatForm").requestSubmit(); }
});

function setReply(id, m) {
  replyTarget = { id: id, name: m.name || "Mtumiaji", text: snippet(m.text) };
  $("replyName").textContent = "Unajibu " + replyTarget.name;
  $("replyText").textContent = replyTarget.text;
  $("replyBar").classList.remove("hidden");
  $("chatInput").focus();
}
function clearReply() {
  replyTarget = null;
  $("replyBar").classList.add("hidden");
}
$("replyX").addEventListener("click", clearReply);

async function sendChatText(text) {
  if (!canWrite()) return false;
  const wait = 6000 - (Date.now() - lastSend);
  if (wait > 0) { showMessage("Subiri sekunde " + Math.ceil(wait / 1000) + " kisha utume tena.", true); return false; }
  $("chatSend").disabled = true;
  try {
    const ts = firebase.firestore.FieldValue.serverTimestamp();
    const msg = { uid: currentUser.uid, name: myNick, text: text, createdAt: ts };
    if (replyTarget) msg.replyTo = { id: replyTarget.id, name: replyTarget.name, text: replyTarget.text };
    const batch = db.batch();
    batch.set(db.collection("globalChat").doc(), msg);
    batch.update(db.collection("chatUsers").doc(currentUser.uid), { lastMsgAt: ts });
    await batch.commit();
    lastSend = Date.now();
    clearReply();
    return true;
  } catch (error) {
    if (error.code === "permission-denied") {
      showMessage("Imekataliwa: huenda chat imezimwa, umezuiwa, au unatuma haraka sana. Jaribu tena baada ya muda.", true);
      loadChatState();
    } else showMessage(friendlyError(error), true);
    return false;
  } finally {
    $("chatSend").disabled = false;
  }
}

$("chatForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!canWrite()) return;
  const text = $("chatInput").value.replace(/\s+/g, " ").trim();
  if (!text) return;
  if (text.length > 300) return showMessage("Ujumbe ni mrefu mno (herufi 300).", true);
  if (LINK_RE.test(text)) return showMessage("Links hazaruhusiwi kwenye chat.", true);
  if (await sendChatText(text)) {
    $("chatInput").value = "";
    updateCount();
    $("emojiPanel").classList.add("hidden");
  }
});

/* ---- emoji na stika ---- */
let emojiBuilt = false;
function buildEmojiPanel() {
  if (emojiBuilt) return;
  emojiBuilt = true;
  const g = $("emojiGrid");
  EMOJIS.forEach(em => {
    const b = el("button", "", em);
    b.type = "button";
    b.addEventListener("click", () => {
      const ta = $("chatInput");
      const pos = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
      if ((ta.value + em).length > 300) return;
      ta.value = ta.value.slice(0, pos) + em + ta.value.slice(pos);
      ta.focus();
      ta.selectionStart = ta.selectionEnd = pos + em.length;
      updateCount();
    });
    g.append(b);
  });
  const sg = $("stickerGrid");
  STICKERS.forEach(st => {
    const d = stickerEl(st);
    d.addEventListener("click", async () => {
      if (await sendChatText("[[s:" + st.id + "]]")) $("emojiPanel").classList.add("hidden");
    });
    sg.append(d);
  });
}

function emojiTab(which) {
  $("emojiGrid").classList.toggle("hidden", which !== "e");
  $("stickerGrid").classList.toggle("hidden", which !== "s");
  $("emTabE").classList.toggle("on", which === "e");
  $("emTabS").classList.toggle("on", which === "s");
}
$("emTabE").addEventListener("click", () => emojiTab("e"));
$("emTabS").addEventListener("click", () => emojiTab("s"));
$("emojiBtn").addEventListener("click", () => {
  buildEmojiPanel();
  $("emojiPanel").classList.toggle("hidden");
});

/* ---- jina la chat ---- */
function openNick() {
  $("nickInput").value = myNick || "";
  openModal("nickModal");
}

$("nickForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("nickInput").value.trim().replace(/\s+/g, " ");
  if (!/^[A-Za-z0-9 ._-]{2,24}$/.test(name)) {
    return showMessage("Jina: herufi 2 hadi 24 (herufi za kawaida, namba, nafasi, . _ -).", true);
  }
  if (!isAdminUser(currentUser) && /admin|prosper|msimamizi/i.test(name)) {
    return showMessage("Jina hilo haliruhusiwi. Chagua jingine.", true);
  }
  $("nickSave").disabled = true;
  try {
    const ref = db.collection("chatUsers").doc(currentUser.uid);
    if (hasNickDoc) await ref.update({ name: name });
    else await ref.set({ uid: currentUser.uid, name: name, lastMsgAt: firebase.firestore.Timestamp.fromMillis(0) });
    myNick = name; hasNickDoc = true;
    closeModal("nickModal");
    updateChatNote();
    showMessage("Jina limehifadhiwa.");
  } catch (error) {
    showMessage(error.code === "permission-denied"
      ? "Imekataliwa. Thibitisha barua pepe yako na uchague jina linaloruhusiwa."
      : friendlyError(error), true);
  } finally { $("nickSave").disabled = false; }
});

/* ---- chaguzi za ujumbe ---- */
function canEditOwn(m) {
  return !!(m.createdAt && m.createdAt.toMillis && Date.now() - m.createdAt.toMillis() < 110000);
}

function openMsgMenu(id, m, mine) {
  $("msgPreview").textContent = (m.name || "Mtumiaji") + ": " + snippet(m.text);
  const box = $("msgActions");
  box.replaceChildren();

  const add = (label, cls, fn) => {
    const b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", fn);
    box.append(b);
  };

  if (canWrite()) add("↩️ Jibu", "ghost", () => { closeModal("msgModal"); setReply(id, m); });

  if (mine) {
    if (canEditOwn(m)) {
      if (!stickerOf(m.text)) add("✏️ Hariri (dakika 2)", "ghost", () => {
        closeModal("msgModal");
        editingId = id;
        $("editText").value = m.text || "";
        openModal("editModal");
      });
      add("🗑 Futa ujumbe wangu", "ghost", async () => {
        if (!confirm("Futa ujumbe huu?")) return;
        try { await db.collection("globalChat").doc(id).delete(); closeModal("msgModal"); showMessage("Ujumbe umefutwa."); }
        catch (e) { showMessage("Muda wa kufuta umeisha (dakika 2).", true); }
      });
    }
  } else {
    add("🚩 Ripoti: matusi", "ghost", () => reportMsg(id, m, "matusi"));
    add("🚩 Ripoti: spam au utapeli", "ghost", () => reportMsg(id, m, "spam"));
    add("🚩 Ripoti: maudhui yasiyofaa", "ghost", () => reportMsg(id, m, "mengineyo"));
    add("🙈 Usinionyeshe mtu huyu", "ghost", () => blockUser(m.uid));
  }
  if (isAdminUser(currentUser)) {
    if (!mine) add("🗑 Futa ujumbe (admin)", "ghost", async () => {
      try { await db.collection("globalChat").doc(id).delete(); closeModal("msgModal"); showMessage("Ujumbe umefutwa."); }
      catch (e) { showMessage(friendlyError(e), true); }
    });
    if (!mine) add("⛔ Mzuie kuandika (admin)", "ghost", async () => {
      if (!confirm("Mzuie " + (m.name || "mtu huyu") + " kuandika kwenye chat?")) return;
      try {
        await db.collection("chatBans").doc(m.uid).set({
          uid: m.uid, reason: "admin", by: currentUser.uid,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        closeModal("msgModal");
        showMessage("Amezuiwa kuandika.");
      } catch (e) { showMessage(friendlyError(e), true); }
    });
  }
  openModal("msgModal");
}

$("editForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!editingId) return;
  const text = $("editText").value.replace(/\s+/g, " ").trim();
  if (!text) return showMessage("Ujumbe hauwezi kuwa tupu.", true);
  if (text.length > 300) return showMessage("Ujumbe ni mrefu mno (herufi 300).", true);
  if (LINK_RE.test(text)) return showMessage("Links hazaruhusiwi kwenye chat.", true);
  $("editSave").disabled = true;
  try {
    await db.collection("globalChat").doc(editingId).update({
      text: text, editedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    closeModal("editModal");
    showMessage("Ujumbe umehaririwa.");
  } catch (error) {
    showMessage(error.code === "permission-denied" ? "Muda wa kuhariri umeisha (dakika 2)." : friendlyError(error), true);
  } finally { $("editSave").disabled = false; editingId = null; }
});

async function reportMsg(id, m, reason) {
  try {
    await db.collection("chatReports").doc(currentUser.uid + "_" + id).set({
      reporterId: currentUser.uid, reportedUid: m.uid, msgId: id,
      text: (m.text || "").slice(0, 300), reason: reason,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(), status: "pending"
    });
    closeModal("msgModal");
    showMessage("Ripoti imetumwa. Asante.");
  } catch (error) {
    showMessage(error.code === "permission-denied"
      ? "Umesharipoti ujumbe huu, au huwezi kuuripoti."
      : friendlyError(error), true);
  }
}

async function blockUser(uid) {
  try {
    await db.collection("users").doc(currentUser.uid).collection("blocked").doc(uid).set({
      uid: uid, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    blockedSet.add(uid);
    closeModal("msgModal");
    updateChatNote();
    renderChat(true);
    showMessage("Hutamwona tena mtu huyu kwenye chat.");
  } catch (error) { showMessage(friendlyError(error), true); }
}

async function unblockAll() {
  if (!confirm("Ondoa vizuizi vyote?")) return;
  try {
    const col = db.collection("users").doc(currentUser.uid).collection("blocked");
    const snap = await col.get();
    const b = db.batch();
    snap.forEach(d => b.delete(d.ref));
    await b.commit();
    blockedSet = new Set();
    updateChatNote();
    renderChat(true);
    showMessage("Vizuizi vimeondolewa.");
  } catch (error) { showMessage(friendlyError(error), true); }
}

/* =====================================================
   MAOMBI YA FILAMU / SERIES / CONNECTION
===================================================== */
let reqCache = [], reqVoted = new Set(), reqFilter = "open";
const REQ_KIND = { filamu: "🎬 Filamu", series: "📺 Series", connection: "🔗 Connection" };

async function loadRequests() {
  if (!currentUser) return;
  const list = $("reqList");
  list.replaceChildren(el("div", "empty", "Inapakia..."));
  try {
    const [snap, vs] = await Promise.all([
      db.collection("requests").orderBy("votes", "desc").limit(40).get(),
      db.collection("users").doc(currentUser.uid).collection("reqVoted").get()
    ]);
    reqCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    reqVoted = new Set(vs.docs.map(d => d.id));
  } catch (e) {
    list.replaceChildren(el("div", "empty", "Imeshindikana kupakia maombi."));
    return;
  }
  renderRequests();
}

function renderRequests() {
  const chips = $("reqChips");
  chips.replaceChildren();
  [["open", "Yanayosubiri"], ["done", "Yaliyowekwa ✅"], ["all", "Yote"]].forEach(([k, label]) => {
    const b = el("button", "chip" + (k === reqFilter ? " on" : ""), label);
    b.type = "button";
    b.addEventListener("click", () => { reqFilter = k; renderRequests(); });
    chips.append(b);
  });

  const list = $("reqList");
  list.replaceChildren();
  const shown = reqCache.filter(r => reqFilter === "all" || (reqFilter === "done") === (r.status === "done"));
  if (!shown.length) { list.append(el("div", "empty", "Hakuna maombi hapa bado.")); return; }

  shown.forEach(r => {
    const card = el("div", "req-card");
    const votes = el("div", "req-votes");
    votes.append(el("b", "", String(r.votes || 0)), el("small", "", "kura"));
    const body = el("div", "req-body");
    body.append(el("div", "", r.text || ""));
    body.append(el("small", "", (REQ_KIND[r.kind] || r.kind) + " · " + (r.name || "Mtumiaji") + (r.status === "done" ? " · ✅ Imewekwa" : "")));

    const mineVoted = reqVoted.has(r.id);
    const b = el("button", mineVoted || r.status === "done" ? "ghost sm" : "sm", mineVoted ? "Umeunga mkono" : "👍 Unga mkono");
    b.type = "button";
    b.disabled = mineVoted || r.status === "done" || !currentUser.emailVerified;
    b.style.marginTop = "8px";
    b.addEventListener("click", () => voteReq(r));
    body.append(b);

    card.append(votes, body);
    list.append(card);
  });
}

async function voteReq(r) {
  const rRef = db.collection("requests").doc(r.id);
  const vRef = db.collection("users").doc(currentUser.uid).collection("reqVoted").doc(r.id);
  try {
    await db.runTransaction(async tx => {
      const [a, b] = await Promise.all([tx.get(rRef), tx.get(vRef)]);
      if (!a.exists) throw new Error("Ombi halipo tena.");
      if (b.exists) throw new Error("Umeshaunga mkono ombi hili.");
      tx.update(rRef, { votes: (a.data().votes || 0) + 1 });
      tx.set(vRef, { createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    });
    reqVoted.add(r.id);
    r.votes = (r.votes || 0) + 1;
    renderRequests();
    showMessage("Asante kwa kuunga mkono!");
  } catch (error) {
    showMessage(error.code === "permission-denied" ? "Imeshindikana kupiga kura." : (error.message || friendlyError(error)), true);
  }
}

$("reqForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!canWrite()) return;
  const text = $("reqText").value.replace(/\s+/g, " ").trim();
  if (text.length < 5) return showMessage("Andika ombi lenye angalau herufi 5.", true);
  if (LINK_RE.test(text)) return showMessage("Links hazaruhusiwi.", true);
  const wait = 600000 - (Date.now() - myLastReq);
  if (wait > 0) return showMessage("Unaweza kutuma ombi lingine baada ya dakika " + Math.ceil(wait / 60000) + ".", true);

  $("reqSend").disabled = true;
  try {
    const ts = firebase.firestore.FieldValue.serverTimestamp();
    const ref = db.collection("requests").doc();
    const batch = db.batch();
    batch.set(ref, { uid: currentUser.uid, name: myNick, text: text, kind: $("reqKind").value, createdAt: ts, votes: 1, status: "open" });
    batch.update(db.collection("chatUsers").doc(currentUser.uid), { lastReqAt: ts });
    batch.set(db.collection("users").doc(currentUser.uid).collection("reqVoted").doc(ref.id), { createdAt: ts });
    await batch.commit();
    myLastReq = Date.now();
    $("reqText").value = "";
    showMessage("Ombi lako limetumwa. Asante!");
    loadRequests();
  } catch (error) {
    showMessage(error.code === "permission-denied"
      ? "Imekataliwa: subiri dakika 10 tangu ombi la mwisho, au chat imezimwa."
      : friendlyError(error), true);
  } finally { $("reqSend").disabled = false; }
});

/* =====================================================
   VIUNGO VYA HARAKA (shortcuts za icon): #search #chat #saved
===================================================== */
function goHash() {
  const map = { search: "Search", chat: "Chat", saved: "Saved", account: "Account", home: "Home" };
  const h = (location.hash || "").replace("#", "").toLowerCase();
  if (h === "inbox" && currentUser) {
    showView("Home");
    let tries = 0;
    const t = setInterval(() => {
      if (annList.length || ++tries > 8) { clearInterval(t); openInbox(); }
    }, 400);
    return;
  }
  const v = map[h];
  if (v && currentUser) showView(v);
}
window.addEventListener("hashchange", goHash);

/* =====================================================
   MIPANGILIO: ARIFA NA RUHUSA ZA APP
===================================================== */
function prefOn(key, def) {
  try { const v = localStorage.getItem(key); return v === null ? def : v === "on"; }
  catch (e) { return def; }
}
function setPref(key, on) {
  try { localStorage.setItem(key, on ? "on" : "off"); } catch (e) {}
}

function notifPerm() {
  return ("Notification" in window) ? Notification.permission : "unsupported";
}

/* Arifa ya mfumo (inaonekana hata app ikiwa chini). Inahitaji ruhusa na swichi ya Arifa iwe ON. */
async function systemNotify(a, force) {
  if (notifPerm() !== "granted") return;
  if (!force && !prefOn("pm_notif", true)) return;
  const title = a.title || "Taarifa mpya";
  const opts = {
    body: a.text || "",
    icon: "icons/icon-192.png",
    badge: "icons/favicon-48.png",
    tag: "pm-" + (a.id || Date.now()),
    data: { url: "./index.html#inbox" }
  };
  try {
    const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) { await reg.showNotification(title, opts); return; }
  } catch (e) {}
  try { new Notification(title, opts); } catch (e) {}
}

async function setNotifications(on) {
  if (!on) {
    setPref("pm_notif", false);
    showMessage("Arifa za mfumo zimezimwa.");
    return renderSettings();
  }
  const p = notifPerm();
  if (p === "unsupported") {
    showMessage("Kifaa hiki hakisapoti arifa.", true);
    return renderSettings();
  }
  if (p === "denied") {
    showMessage("Arifa zimekataliwa kwenye simu. Ziruhusu kupitia mipangilio ya browser.", true);
    return renderSettings(true);
  }
  let res = p;
  if (p === "default") {
    try { res = await Notification.requestPermission(); } catch (e) { res = "default"; }
  }
  if (res === "granted") {
    setPref("pm_notif", true);
    showMessage("Arifa zimewashwa.");
    systemNotify({ title: "Prosper Movies", text: "Arifa zinafanya kazi! 🎉", id: "welcome" }, true);
  } else {
    showMessage("Ruhusa ya arifa haikutolewa.", true);
  }
  renderSettings(res === "denied");
}

function settingRow(first, title, desc, right) {
  const row = el("div", "set-row" + (first ? " first" : ""));
  const t = el("div", "t");
  t.append(el("b", "", title));
  if (desc) t.append(el("small", "", desc));
  row.append(t, right);
  return row;
}

function makeSwitch(checked, disabled, onChange) {
  const label = el("label", "switch");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.disabled = !!disabled;
  input.addEventListener("change", () => onChange(input.checked));
  label.append(input, document.createElement("span"));
  return label;
}

function pill(text, cls) { return el("span", "pill" + (cls ? " " + cls : ""), text); }

async function renderSettings(showHelp) {
  const box = $("settingsBox");
  if (!box) return;
  box.replaceChildren();
  box.append(el("h3", "", "Mipangilio na Ruhusa"));
  box.append(el("p", "muted", "Dhibiti arifa na ruhusa za app hapa."));
  box.lastChild.style.cssText = "margin:6px 0 4px;font-size:13.5px";

  /* Arifa */
  const perm = notifPerm();
  const on = perm === "granted" && prefOn("pm_notif", true);
  box.append(settingRow(true, "Arifa za app",
    perm === "unsupported" ? "Kifaa hiki hakisapoti arifa."
      : perm === "denied" ? "Zimekataliwa kwenye simu."
      : "Pata taarifa mpya za admin hata app ikiwa chini.",
    makeSwitch(on, perm === "unsupported", setNotifications)));

  if (showHelp || perm === "denied") {
    const h = el("div", "help");
    h.append(el("b", "", "Jinsi ya kuruhusu arifa:"));
    const ol = document.createElement("ol");
    ol.style.cssText = "margin:6px 0 0;padding-left:18px";
    ["Fungua menyu ya browser (⋮) kisha Settings.",
     "Chagua Site settings, kisha Notifications.",
     "Tafuta pros0675.github.io na uchague Allow.",
     "Kama umesakinisha app: bonyeza icon kwa muda mrefu, App info, Notifications, washa.",
     "Rudi hapa na ubonyeze swichi ya Arifa tena."].forEach(x => ol.append(el("li", "", x)));
    h.append(ol);
    box.append(h);
  }

  const test = el("button", "ghost sm", "Jaribu arifa");
  test.type = "button";
  test.addEventListener("click", () => {
    if (notifPerm() !== "granted") return showMessage("Washa arifa kwanza.", true);
    systemNotify({ title: "Prosper Movies", text: "Hii ni arifa ya majaribio. ✅", id: "test" }, true);
  });
  box.append(settingRow(false, "Jaribu arifa", "Tuma arifa ya majaribio sasa.", test));

  /* Mtetemo */
  box.append(settingRow(false, "Mtetemo wa taarifa", "Simu itetemeke taarifa ya juu ikishuka.",
    makeSwitch(prefOn("pm_vibrate", true), !navigator.vibrate, v => { setPref("pm_vibrate", v); showMessage(v ? "Mtetemo umewashwa." : "Mtetemo umezimwa."); })));

  /* Ruhusa za app */
  box.append(el("h3", "", "Ruhusa za app"));
  box.lastChild.style.cssText = "margin:18px 0 0;font-size:16px";

  const permPill = perm === "granted" ? pill("Imeruhusiwa", "ok")
    : perm === "denied" ? pill("Imekataliwa", "no")
    : perm === "unsupported" ? pill("Haisapotiwi")
    : pill("Haijaulizwa");
  box.append(settingRow(true, "Arifa", "Kuonyesha taarifa juu ya skrini.", permPill));

  let persisted = false, canPersist = !!(navigator.storage && navigator.storage.persist);
  try { if (navigator.storage && navigator.storage.persisted) persisted = await navigator.storage.persisted(); } catch (e) {}
  let persistRight;
  if (persisted) persistRight = pill("Imewashwa", "ok");
  else if (canPersist) {
    persistRight = el("button", "ghost sm", "Omba");
    persistRight.type = "button";
    persistRight.addEventListener("click", async () => {
      let ok = false;
      try { ok = await navigator.storage.persist(); } catch (e) {}
      showMessage(ok ? "Hifadhi ya kudumu imewashwa." : "Browser haikuruhusu sasa. Jaribu baada ya kusakinisha app.", !ok);
      renderSettings();
    });
  } else persistRight = pill("Haisapotiwi");
  box.append(settingRow(false, "Hifadhi ya kudumu", "Kuzuia simu isifute login na data ya app.", persistRight));

  const standalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  let instRight;
  if (standalone) instRight = pill("Imesakinishwa", "ok");
  else if (deferredInstall) {
    instRight = el("button", "ghost sm", "Sakinisha");
    instRight.type = "button";
    instRight.addEventListener("click", async () => {
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch (e) {}
      deferredInstall = null;
      renderAccount(); renderSettings();
    });
  } else instRight = pill("Bado");
  box.append(settingRow(false, "Sakinisha app", "Kuiweka kwenye skrini ya simu.", instRight));

  box.append(settingRow(false, "Mtandao", "Hali ya intaneti sasa hivi.", navigator.onLine ? pill("Upo mtandaoni", "ok") : pill("Hakuna intaneti", "no")));

  box.append(settingRow(false, "Skrini nzima na mzunguko", "Hazihitaji ruhusa. Zinafanya kazi ndani ya kicheza.", pill("Tayari", "ok")));

  const note = el("p", "muted", "App haitumii kamera, maikrofoni wala eneo lako, kwa hiyo haihitaji ruhusa hizo.");
  note.style.cssText = "margin:12px 0 0;font-size:12.5px";
  box.append(note);
}

try {
  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: "notifications" }).then(p => { p.onchange = () => renderSettings(); }).catch(() => {});
  }
} catch (e) {}
renderSettings();

/* =====================================================
   KICHEZA: kumbukumbu ya kasi/sauti, kuruka intro, kuteleza, kipima muda
===================================================== */
try {
  const sv = parseFloat(localStorage.getItem("pm_speed"));
  const si = SPEEDS.indexOf(sv);
  if (si >= 0) speedIdx = si;
} catch (e) {}

function hideIntro() { $("pIntro").classList.add("hidden"); }

function updateIntro() {
  const t = $("playerVideo").currentTime || 0;
  let show = false;
  if (introEnd > 0) show = t >= 2 && t < introEnd - 1;
  else show = !!seriesCtx && t >= 5 && t < 180;
  $("pIntro").textContent = introEnd > 0 ? "Ruka intro" : "+85s";
  $("pIntro").classList.toggle("hidden", !show);
}
$("pIntro").addEventListener("click", () => {
  if (introEnd > 0) $("playerVideo").currentTime = introEnd;
  else skip(85);
});

const SLEEPS = [0, 15, 30, 60];
function syncSleep() {
  const m = SLEEPS[sleepIdx];
  $("pSleep").textContent = m ? "🌙 " + m + "d" : "🌙";
  $("pSleep").classList.toggle("on", !!m);
}
function resetSleep() {
  clearTimeout(sleepTimer);
  sleepTimer = null;
  sleepIdx = 0;
  syncSleep();
}
$("pSleep").addEventListener("click", () => {
  clearTimeout(sleepTimer);
  sleepIdx = (sleepIdx + 1) % SLEEPS.length;
  const m = SLEEPS[sleepIdx];
  if (m) {
    sleepTimer = setTimeout(() => {
      $("playerVideo").pause();
      sleepIdx = 0;
      syncSleep();
      showMessage("Kipima muda kimeisha: video imesimamishwa. Lala salama! 🌙");
    }, m * 60000);
    showMessage("Video itajisimamisha baada ya dakika " + m + ".");
  } else showMessage("Kipima muda kimezimwa.");
  syncSleep();
});
syncSleep();

/* kuteleza kidole kushoto/kulia kuruka video (4px = sekunde 1) */
let tStart = null, swipeDelta = 0;
function showHint(text) {
  const h = $("pHint");
  h.textContent = text;
  h.classList.remove("hidden");
}
$("pc").addEventListener("touchstart", e => {
  if (e.target.closest("button, input")) { tStart = null; return; }
  const t = e.touches[0];
  tStart = { x: t.clientX, y: t.clientY };
  swipeDelta = 0;
}, { passive: true });
$("pc").addEventListener("touchmove", e => {
  if (!tStart) return;
  const t = e.touches[0];
  let dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
  if (document.body.classList.contains("pfs") && document.body.classList.contains("port")) {
    const nx = dy, ny = -dx;
    dx = nx; dy = ny;
  }
  if (Math.abs(dx) < 24 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  swipeDelta = Math.round(dx / 4);
  showHint((swipeDelta > 0 ? "+" : "") + swipeDelta + "s");
}, { passive: true });
$("pc").addEventListener("touchend", () => {
  if (tStart && swipeDelta) { skip(swipeDelta); swipeDone = true; showControls(); }
  tStart = null;
  swipeDelta = 0;
  $("pHint").classList.add("hidden");
}, { passive: true });

/* =====================================================
   INAKUJA HIVI KARIBUNI
===================================================== */
function relMs(item) {
  const r = item && item.releaseAt;
  return r && r.toMillis ? r.toMillis() : 0;
}
function isComing(item) { return relMs(item) > Date.now(); }
function comingStr(item) {
  const ms = relMs(item) - Date.now();
  const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000);
  if (d > 0) return "siku " + d + (h ? " saa " + h : "");
  if (h > 0) return "saa " + h;
  return "dakika " + Math.max(1, Math.floor(ms / 60000));
}

/* =====================================================
   KIFURUSHI CHA MWEZI
===================================================== */
let passCfg = null, passExpiry = 0;
function passActive() { return passExpiry > Date.now(); }
function passItem() {
  return passCfg ? { id: "pass", title: "Kifurushi cha mwezi", price: passCfg.price } : null;
}

async function loadPassCfg() {
  try {
    const sn = await db.collection("settings").doc("pass").get();
    passCfg = sn.exists && sn.data().enabled && sn.data().price > 0 ? sn.data() : null;
  } catch (e) { passCfg = null; }
  renderPass();
}

function renderPass() {
  const box = $("passBox");
  if (!box) return;
  box.replaceChildren();
  if (!currentUser || !passCfg) { box.classList.add("hidden"); return; }
  box.classList.remove("hidden");

  box.append(el("h3", "", "Kifurushi cha mwezi"));
  const days = passCfg.days || 30;
  const p = el("p", "muted", "Fungua filamu na series zote za kulipia kwa siku " + days + " kwa " + fmtPrice(passCfg.price) + ".");
  p.style.cssText = "margin:6px 0 10px;font-size:13.5px";
  box.append(p);

  const st = passActive()
    ? el("span", "pill ok", "Kipo hai hadi " + new Date(passExpiry).toLocaleDateString())
    : el("span", "pill", "Huna kifurushi");
  box.append(st);

  const b = el("button", "", passActive() ? "Ongeza muda" : "Nunua kifurushi");
  b.type = "button";
  b.style.cssText = "display:block;margin-top:12px;width:100%";
  b.addEventListener("click", () => openPay(passItem()));
  box.append(b);
}

/* =====================================================
   BANNER ILIYOPANGWA NA ADMIN
===================================================== */
let featuredIds = [];
async function loadFeatured() {
  try {
    const sn = await db.collection("settings").doc("featured").get();
    featuredIds = sn.exists ? (sn.data().ids || []) : [];
  } catch (e) { featuredIds = []; }
  buildHero();
}

/* =====================================================
   UKADIRIAJI KWA NYOTA
===================================================== */
async function renderStars(box, item) {
  box.replaceChildren();
  let stat = { sum: 0, count: 0 }, mine = 0;
  try {
    const [a, b] = await Promise.all([
      db.collection("ratingStats").doc(item.id).get(),
      currentUser ? db.collection("users").doc(currentUser.uid).collection("ratings").doc(item.id).get() : Promise.resolve(null)
    ]);
    if (a.exists) stat = a.data();
    if (b && b.exists) mine = b.data().value || 0;
  } catch (e) {}

  const row = el("div", "stars");
  for (let i = 1; i <= 5; i++) {
    const star = el("button", "star" + (i <= mine ? " on" : ""), "★");
    star.type = "button";
    star.setAttribute("aria-label", i + " nyota");
    star.addEventListener("click", async () => {
      if (await rateItem(item, i)) renderStars(box, item);
    });
    row.append(star);
  }
  const avg = stat.count ? (stat.sum / stat.count).toFixed(1) + " (" + stat.count + ")" : "Bado hakuna ukadiriaji";
  row.append(el("span", "muted", " " + avg));
  box.append(row);
  if (mine) box.append(el("small", "muted", "Ukadiriaji wako: " + mine + "/5. Bonyeza nyota kubadilisha."));
}

async function rateItem(item, value) {
  if (!currentUser) { showMessage("Ingia kwanza ili ukadirie.", true); return false; }
  const sRef = db.collection("ratingStats").doc(item.id);
  const rRef = db.collection("users").doc(currentUser.uid).collection("ratings").doc(item.id);
  try {
    await db.runTransaction(async tx => {
      const [s2, r2] = await Promise.all([tx.get(sRef), tx.get(rRef)]);
      const old = r2.exists ? (r2.data().value || 0) : 0;
      if (s2.exists) {
        tx.update(sRef, { sum: s2.data().sum + value - old, count: s2.data().count + (r2.exists ? 0 : 1) });
      } else {
        tx.set(sRef, { sum: value, count: 1 });
      }
      tx.set(rRef, { value: value, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    });
    showMessage("Asante kwa ukadiriaji wako ★" + value);
    return true;
  } catch (error) {
    showMessage(error.code === "permission-denied" ? "Imeshindikana kuhifadhi ukadiriaji." : friendlyError(error), true);
    return false;
  }
}

/* =====================================================
   WASIFU NA HISTORIA
===================================================== */
const AVATARS = [
  "linear-gradient(135deg,#8b6bff,#3a2b86)", "linear-gradient(135deg,#3aa0ff,#14507f)",
  "linear-gradient(135deg,#ff7a45,#8a3a1a)", "linear-gradient(135deg,#35c98a,#17694a)",
  "linear-gradient(135deg,#ff5fa2,#8a2a63)", "linear-gradient(135deg,#ffc857,#b8721a)",
  "linear-gradient(135deg,#9aa4b2,#3b4452)", "linear-gradient(135deg,#00d4c8,#0a6b72)"
];
let myProfile = {}, pickAvatar = 0;

async function loadProfile() {
  try {
    const sn = await db.collection("profiles").doc(currentUser.uid).get();
    myProfile = sn.exists ? sn.data() : {};
  } catch (e) { myProfile = {}; }
  renderAccount();
}

function openProfile() {
  $("profName").value = (myProfile && myProfile.displayName) || "";
  pickAvatar = (myProfile && myProfile.avatar) || 0;
  const g = $("avatarPick");
  g.replaceChildren();
  AVATARS.forEach((bg, i) => {
    const b = el("button", "av-opt" + (i === pickAvatar ? " on" : ""));
    b.type = "button";
    b.style.background = bg;
    b.setAttribute("aria-label", "Rangi " + (i + 1));
    b.addEventListener("click", () => {
      pickAvatar = i;
      g.querySelectorAll(".av-opt").forEach((x, j) => x.classList.toggle("on", j === i));
    });
    g.append(b);
  });
  openModal("profileModal");
}

$("profileForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("profName").value.trim().replace(/\s+/g, " ");
  if (name.length > 20) return showMessage("Jina lisizidi herufi 20.", true);
  $("profSave").disabled = true;
  try {
    await db.collection("profiles").doc(currentUser.uid).set({
      uid: currentUser.uid, email: currentUser.email || "",
      displayName: name, avatar: pickAvatar
    }, { merge: true });
    myProfile = Object.assign({}, myProfile, { displayName: name, avatar: pickAvatar });
    closeModal("profileModal");
    renderAccount();
    showMessage("Wasifu umehifadhiwa.");
  } catch (error) {
    showMessage(friendlyError(error), true);
  } finally { $("profSave").disabled = false; }
});

async function loadHistory() {
  const box = $("historyBox");
  if (!box || !currentUser) return;
  box.replaceChildren(el("h3", "", "Ulichotazama"));
  try {
    const snap = await db.collection("users").doc(currentUser.uid).collection("watched").orderBy("at", "desc").limit(20).get();
    if (snap.empty) {
      const m = el("p", "muted", "Bado hujatazama kitu.");
      m.style.cssText = "margin:6px 0 0;font-size:13.5px";
      box.append(m);
      return;
    }
    snap.docs.forEach(d => {
      const w = d.data();
      const item = findItem(d.id);
      const row = el("button", "hist-row");
      row.type = "button";
      const left = el("div");
      left.append(el("strong", "", w.title || "Bila jina"));
      left.append(el("small", "", (item && item._conn ? "Connection" : w.kind === "series" ? "Series" : "Filamu") + " · " + (w.at && w.at.toDate ? w.at.toDate().toLocaleDateString() : "")));
      row.append(left, el("span", "muted", "›"));
      row.addEventListener("click", () => {
        if (item) openDetailOwn(item, w.kind === "series" ? "series" : "movie");
        else showMessage("Hii haipatikani tena.", true);
      });
      box.append(row);
    });
  } catch (e) {
    box.append(el("p", "muted", "Imeshindikana kupakia historia."));
  }
}

/* =====================================================
   KIKOMO CHA VIFAA KWA AKAUNTI
===================================================== */
let deviceMax = 3, deviceCtx = null;

function getDeviceId() {
  try {
    let id = localStorage.getItem("pm_dev");
    if (!id) {
      id = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem("pm_dev", id);
    }
    return id;
  } catch (e) { return "d-session"; }
}

function deviceName() {
  const ua = navigator.userAgent || "";
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iPhone/iPad" : /Windows/i.test(ua) ? "Windows" : /Mac/i.test(ua) ? "Mac" : /Linux/i.test(ua) ? "Linux" : "Kifaa";
  const br = /Edg/i.test(ua) ? "Edge" : /Chrome/i.test(ua) ? "Chrome" : /Firefox/i.test(ua) ? "Firefox" : /Safari/i.test(ua) ? "Safari" : "Browser";
  return os + " · " + br;
}

async function deviceGate(user) {
  if (isAdminUser(user)) return true;
  try {
    try {
      const l = await db.collection("settings").doc("limits").get();
      if (l.exists && Number(l.data().maxDevices) > 0) deviceMax = Number(l.data().maxDevices);
    } catch (e) {}
    const ref = db.collection("users").doc(user.uid).collection("meta").doc("devices");
    const snap = await ref.get();
    let list = snap.exists ? (snap.data().list || []) : [];
    const id = getDeviceId();
    if (list.some(d => d.id === id)) return true;
    if (list.length < deviceMax) {
      list = list.concat([{ id: id, name: deviceName(), at: Date.now() }]);
      await ref.set({ list: list, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
      return true;
    }
    deviceCtx = { user: user, ref: ref, list: list };
    document.body.classList.add("locked");
    $("gateForm").classList.add("hidden");
    $("gateText").textContent = "Akaunti hii imefikia kikomo cha vifaa " + deviceMax + ".";
    $("gateDevices").classList.remove("hidden");
    showDeviceModal();
    return false;
  } catch (e) {
    console.info("Device gate", e);
    return true;       // usimfungie mtu nje kwa hitilafu ya mtandao au rules
  }
}

function showDeviceModal() {
  if (!deviceCtx) return;
  const list = $("deviceList");
  list.replaceChildren();
  deviceCtx.list.forEach(d => {
    const row = el("div", "dev-row");
    const left = el("div");
    left.append(el("strong", "", d.name || "Kifaa"));
    left.append(el("small", "", "Kiliongezwa: " + (d.at ? new Date(d.at).toLocaleDateString() : "")));
    const b = el("button", "ghost sm", "Ondoa");
    b.type = "button";
    b.addEventListener("click", () => removeDevice(d.id));
    row.append(left, b);
    list.append(row);
  });
  openModal("deviceModal");
}

async function removeDevice(id) {
  if (!deviceCtx) return;
  try {
    let list = deviceCtx.list.filter(d => d.id !== id);
    if (list.length < deviceMax) {
      list = list.concat([{ id: getDeviceId(), name: deviceName(), at: Date.now() }]);
    }
    await deviceCtx.ref.set({ list: list, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    deviceCtx.list = list;
    if (list.some(d => d.id === getDeviceId())) {
      closeModal("deviceModal");
      $("gateDevices").classList.add("hidden");
      const u = deviceCtx.user;
      deviceCtx = null;
      enterApp(u);
    } else {
      showDeviceModal();
    }
  } catch (error) { showMessage(friendlyError(error), true); }
}

$("gateDevices").addEventListener("click", showDeviceModal);
$("deviceSignOut").addEventListener("click", async () => {
  closeModal("deviceModal");
  $("gateDevices").classList.add("hidden");
  deviceCtx = null;
  try { await auth.signOut(); } catch (e) {}
});

function enterApp(user) {
  document.body.classList.remove("locked");
  $("payBox").classList.remove("hidden");
  $("gateDevices").classList.add("hidden");
  startLive();
  startAnnouncements();
  db.collection("profiles").doc(user.uid).set({
    uid: user.uid, email: user.email || "",
    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: true }).catch(() => {});
  loadProfile();
  loadContent();
  goHash();
  openDeepLink();
  if ($("viewSaved").classList.contains("active")) loadSaved();

  // Intro full-screen kila mara baada ya kuingia
  showIntroSplash();
}

/* =====================================================
   CONNECTION (inajitegemea) NA "ONA ZOTE"
===================================================== */
function findItem(id) {
  return ownList.find(x => x.id === id) || seriesList.find(x => x.id === id) || connList.find(x => x.id === id);
}

function kindLabel(item, kind) {
  return item && item._conn ? "Connection" : kind === "series" ? "Series" : "Filamu";
}

function cardFor(item, kind, freeBadge) {
  const paid = item.price > 0, open = paid && isUnlocked(item);
  return makeCard({
    title: item.title || "Bila jina",
    sub: item._conn && item.seriesTitle ? "🔗 " + item.seriesTitle : (item.year ? item.year + " · " : "") + kindLabel(item, kind),
    poster: item.poster,
    badge: isComing(item) ? "Inakuja" : paid ? (open ? "Imefunguliwa" : fmtPrice(item.price)) : (isNew(item) ? "Mpya" : (freeBadge || "")),
    badgeClass: isComing(item) ? "soon" : paid ? (open ? "open" : "paid") : "",
    onClick: () => openDetailOwn(item, kind)
  });
}

async function loadConnections() {
  const grid = $("connGrid");
  try {
    const snap = await db.collection("connections").get();
    connList = snap.docs.map(d => ({ id: d.id, ...d.data(), _conn: true }))
      .filter(x => (x.title || "").trim())
      .sort((a, b) => (b.createdAt ? b.createdAt.seconds : 0) - (a.createdAt ? a.createdAt.seconds : 0));
    if (!connList.length) { grid.innerHTML = '<div class="empty">Bado hakuna connection.</div>'; return; }
    renderConnList();
    renderGenres(); renderRecs(); buildHero();
  } catch (error) {
    grid.innerHTML = '<div class="empty">Imeshindikana kupakia connection.</div>';
    console.info("Connections", error);
  }
}

function renderConnList() {
  const grid = $("connGrid");
  if (!grid || !connList.length) return;
  grid.replaceChildren();
  connList.forEach(c => grid.append(cardFor(c, "series", "Connection")));
}

let browseKind = "movies", browseGenre = "";

function browseItems() {
  if (browseKind === "movies") return ownList.map(x => ({ item: x, kind: "movie" }));
  if (browseKind === "series") return seriesList.map(x => ({ item: x, kind: "series" }));
  return connList.map(x => ({ item: x, kind: "series" }));
}

function showBrowse(kind) {
  browseKind = kind;
  browseGenre = "";
  showView("Browse");
  renderBrowse();
}

function renderBrowse() {
  const titles = { movies: "Filamu", series: "Series", connections: "Connection" };
  $("browseTitle").textContent = titles[browseKind] || "Zote";
  const all = browseItems();

  const genres = [];
  all.forEach(({ item }) => (item.genres || []).forEach(g => { if (genres.indexOf(g) < 0) genres.push(g); }));

  const chips = $("browseChips");
  chips.replaceChildren();
  [""].concat(genres).forEach(g => {
    const b = el("button", "chip" + (g === browseGenre ? " on" : ""), g || "Zote");
    b.type = "button";
    b.addEventListener("click", () => { browseGenre = g; renderBrowse(); });
    chips.append(b);
  });

  const grid = $("browseGrid");
  grid.replaceChildren();
  const shown = all.filter(({ item }) => !browseGenre || (item.genres || []).indexOf(browseGenre) >= 0);
  if (!shown.length) { grid.append(el("div", "empty", "Hakuna kitu hapa bado.")); return; }
  shown.forEach(({ item, kind }) => grid.append(cardFor(item, kind, titles[browseKind] === "Series" ? "Series" : titles[browseKind] === "Connection" ? "Connection" : "Filamu")));
}

document.querySelectorAll("[data-browse]").forEach(b =>
  b.addEventListener("click", () => showBrowse(b.dataset.browse)));
$("browseBack").addEventListener("click", () => showView("Home"));

/* ---------- FILAMU ZETU ---------- */
async function getMovieUrl(m) {
  if (!(m.price > 0)) return { url: m.videoUrl, q720: m.video720 || "", q480: m.video480 || "" };
  const snap = await db.collection("movieSecrets").doc(m.id).get();
  const d = snap.exists ? snap.data() : {};
  return { url: d.videoUrl || "", q720: d.video720 || "", q480: d.video480 || "" };
}

async function playOwn(m, seek) {
  if (isComing(m)) return showMessage("Inakuja baada ya " + comingStr(m) + ".", true);
  if (!isUnlocked(m)) return openPay(m);
  try {
    const src = await getMovieUrl(m);
    const url = src.url;
    if (!url) return showMessage("Filamu hii haina link ya video.", true);
    currentImdbID = null;
    $("playerTitle").textContent = m.title || "Filamu";
    setServers(false);
    seriesCtx = null;
    playCtx = { id: m.id, kind: "movie", title: m.title || "", poster: m.poster || "" };
    pendingSeek = seek || 0;
    $("pNext").classList.add("hidden");
    startPlayback(m, () => loadInPlayer(url, m.subtitleUrl, src));
    openModal("playerModal");
    countView(m, "movie");
  } catch (error) {
    showMessage(error.code === "permission-denied"
      ? "Bado hujafungua filamu hii. Lipia kwanza, au subiri idhini."
      : friendlyError(error), true);
  }
}

function renderOwn() {
  const grid = $("ownGrid");
  if (!ownList.length) return;
  grid.replaceChildren();
  ownList.forEach(m => {
    const paid = m.price > 0;
    const open = paid && isUnlocked(m);
    grid.append(makeCard({
      title: m.title || "Filamu", sub: m.year || "", poster: m.poster,
      badge: isComing(m) ? "Inakuja" : paid ? (open ? "Imefunguliwa" : fmtPrice(m.price)) : (isNew(m) ? "Mpya" : "Filamu"),
      badgeClass: isComing(m) ? "soon" : paid ? (open ? "open" : "paid") : "",
      onClick: () => openDetailOwn(m, "movie")
    }));
  });
  renderGenres();
  renderContinue();
  renderRecs();
  buildHero();
}

async function loadOwnMovies() {
  const grid = $("ownGrid");
  try {
    const snap = await db.collection("movies").get();
    ownList = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(m => (m.title || "").trim()).sort((a, b) =>
      (b.createdAt ? b.createdAt.seconds : 0) - (a.createdAt ? a.createdAt.seconds : 0));
    if (!ownList.length) { grid.innerHTML = '<div class="empty">Bado hakuna filamu zetu.</div>'; return; }

    renderOwn();

    const f = ownList[0];
    setHero({
      tag: "Mpya kwenye Prosper", title: f.title || "Filamu",
      text: f.description || (f.year ? "Mwaka " + f.year : ""),
      poster: f.poster, playText: f.price > 0 && !isUnlocked(f) ? "Lipia " + fmtPrice(f.price) : "Cheza sasa",
      onPlay: () => playOwn(f)
    });
  } catch (error) {
    grid.innerHTML = '<div class="empty">Imeshindikana kupakia filamu zetu.</div>';
    showMessage(friendlyError(error), true);
  }
}

/* ---------- SERIES ---------- */
function renderSeriesList() {
  renderConnList();
  const grid = $("seriesGrid");
  if (!seriesList.length) return;
  grid.replaceChildren();
  seriesList.forEach(s => {
    /* Connection haihesabiwi kama season */
    const n = (s.seasons || []).filter(x => x.kind !== "connection").length;
    const paid = s.price > 0;
    const open = paid && isUnlocked(s);
    grid.append(makeCard({
      title: s.title || "Series", sub: (s.year ? s.year + " · " : "") + n + " Season",
      poster: s.poster,
      badge: isComing(s) ? "Inakuja" : paid ? (open ? "Imefunguliwa" : fmtPrice(s.price)) : (isNew(s) ? "Mpya" : "Series"),
      badgeClass: isComing(s) ? "soon" : paid ? (open ? "open" : "paid") : "",
      onClick: () => openDetailOwn(s, "series")
    }));
  });
  renderGenres();
  renderContinue();
  renderRecs();
  buildHero();
}

async function loadSeries() {
  const grid = $("seriesGrid");
  try {
    const snap = await db.collection("series").get();
    seriesList = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => (x.title || "").trim());
    if (!seriesList.length) { grid.innerHTML = '<div class="empty">Bado hakuna series.</div>'; return; }

    renderSeriesList();

    const s0 = seriesList[0];
    setHero({
      tag: "Series", title: s0.title || "Series", text: s0.description || "",
      poster: s0.poster, playText: s0.price > 0 && !isUnlocked(s0) ? "Lipia " + fmtPrice(s0.price) : "Tazama",
      onPlay: () => openSeries(s0)
    });
  } catch (error) {
    grid.innerHTML = '<div class="empty">Imeshindikana kupakia series.</div>';
    console.error(error);
  }
}

async function openSeries(s, resume) {
  if (isComing(s)) return showMessage("Inakuja baada ya " + comingStr(s) + ".", true);
  if (!isUnlocked(s)) return openPay(s);

  const seasons = JSON.parse(JSON.stringify(s.seasons || []))
    .sort((a, b) => a.number - b.number);

  if (!seasons.length || !seasons[0].episodes || !seasons[0].episodes.length) {
    return showMessage("Series hii bado haina episodes.", true);
  }

  if (s.price > 0) {
    try {
      const sec = await db.collection(s._conn ? "connectionSecrets" : "seriesSecrets").doc(s.id).get();
      const urls = sec.exists ? (sec.data().urls || {}) : {};
      seasons.forEach(se => (se.episodes || []).forEach(ep => {
        const k = se.number + "_" + ep.number;
        ep.videoUrl = urls[k] || "";
        ep.q720 = urls[k + "_720"] || "";
        ep.q480 = urls[k + "_480"] || "";
      }));
    } catch (error) {
      return showMessage(error.code === "permission-denied"
        ? "Bado hujafungua series hii. Lipia kwanza, au subiri idhini."
        : friendlyError(error), true);
    }
  }

  currentImdbID = null;
  setServers(false);
  openModal("playerModal");
  let si = 0, ei = 0, seek = 0;
  if (resume) {
    si = Math.min(Math.max(resume.si || 0, 0), seasons.length - 1);
    const n = (seasons[si].episodes || []).length;
    ei = Math.min(Math.max(resume.ei || 0, 0), Math.max(n - 1, 0));
    seek = resume.seek || 0;
  }
  adPending = true;
  selectEpisode(s, seasons, si, ei, seek);
  countView(s, "series");
}

/* Jina la season au connection (inatumia "label" ikiwepo) */
function seasonName(se) {
  return se.label || ("Season " + se.number);
}

function selectEpisode(s, seasons, si, ei, seek) {
  const season = seasons[si];
  const episodes = (season.episodes || []).slice().sort((a, b) => a.number - b.number);
  const ep = episodes[ei];
  if (!ep) return showMessage("Season hii haina episodes.", true);

  $("playerTitle").textContent = s.title + " · " + (s._conn ? "Sehemu " : seasonName(season) + " · Ep ") + ep.number + (ep.title ? " · " + ep.title : "");
  const hasNext = ei + 1 < episodes.length ||
    (si + 1 < seasons.length && (seasons[si + 1].episodes || []).length > 0);
  seriesCtx = { s, seasons, si, ei };
  playCtx = { id: s.id, kind: "series", title: s.title || "", poster: s.poster || "", si, ei };
  $("pNext").classList.toggle("hidden", !hasNext);
  savePointer(seek);
  pendingSeek = seek || 0;
  if (ep.videoUrl) {
    const go = () => {
      loadInPlayer(ep.videoUrl, ep.sub, { q720: ep.q720, q480: ep.q480 });
      $("episodePanel").classList.remove("hidden");
    };
    if (adPending) { adPending = false; startPlayback(s, go); }
    else go();
  }
  else showMessage("Episode hii haina link ya video.", true);

  const panel = $("episodePanel");
  panel.replaceChildren();
  panel.classList.remove("hidden");

  const sRow = el("div", "chips"); sRow.style.marginBottom = "10px";
  seasons.forEach((se, i) => {
    const b = el("button", "chip" + (i === si ? " on" : ""), (se.kind === "connection" ? "🔗 " : "") + seasonName(se));
    b.type = "button";
    b.addEventListener("click", () => selectEpisode(s, seasons, i, 0));
    sRow.append(b);
  });

  const eRow = el("div", "chips");
  episodes.forEach((e, i) => {
    const b = el("button", "chip" + (i === ei ? " on" : ""), "Ep " + e.number);
    b.type = "button";
    b.addEventListener("click", () => selectEpisode(s, seasons, si, i));
    eRow.append(b);
  });
  if (s._conn) panel.append(eRow); else panel.append(sRow, eRow);
}

/* ---------- MAKUNDI ---------- */
const GENRES = [
  ["Action", "#c0392b"], ["Comedy", "#d68910"], ["Drama", "#8e44ad"], ["Horror", "#7b1d1d"],
  ["Adventure", "#1e8449"], ["Animation", "#2471a3"], ["Romance", "#c2185b"], ["Sci-Fi", "#1a5276"],
  ["Documentary", "#5d6d7e"], ["Family", "#148f77"], ["Nyingine", "#3a3560"]
];

function itemsForGenre(name) {
  const all = ownList.map(x => ({ item: x, kind: "movie" }))
    .concat(seriesList.map(x => ({ item: x, kind: "series" })))
    .concat(connList.map(x => ({ item: x, kind: "series" })));
  return all.filter(({ item }) => name === "Nyingine"
    ? !(item.genres && item.genres.length)
    : (item.genres || []).includes(name));
}

function renderGenres() {
  const box = $("genreGrid");
  box.replaceChildren();
  GENRES.forEach(([name, color]) => {
    const n = itemsForGenre(name).length;
    if (!n) return;
    const t = el("button", "tile");
    t.type = "button";
    t.style.background = "linear-gradient(135deg," + color + "," + color + "bb)";
    t.append(document.createTextNode(name), el("small", "", n + (n === 1 ? " kitu" : " vitu")));
    t.addEventListener("click", () => showGenre(name));
    box.append(t);
  });
  if (!box.children.length) {
    box.append(el("div", "empty", "Makundi yataonekana baada ya admin kuweka kundi kwenye filamu au series."));
  }
}

function showGenre(name) {
  showView("Genre");
  $("genreTitle").textContent = name;
  const grid = $("genreItems");
  grid.replaceChildren();
  const list = itemsForGenre(name);
  if (!list.length) { grid.append(el("div", "empty", "Hakuna kitu kwenye kundi hili.")); return; }
  list.forEach(({ item, kind }) => grid.append(makeCard({
    title: item.title || "Bila jina",
    sub: (item.year ? item.year + " · " : "") + kindLabel(item, kind),
    poster: item.poster,
    badge: item.price > 0 ? (isUnlocked(item) ? "Imefunguliwa" : fmtPrice(item.price)) : "",
    badgeClass: item.price > 0 ? (isUnlocked(item) ? "open" : "paid") : "",
    onClick: () => openDetailOwn(item, kind)
  })));
}
$("genreBack").addEventListener("click", () => showView("Home"));

/* ---------- UKURASA WA MAELEZO (filamu na series zetu) ---------- */
function openDetailOwn(item, kind) {
  $("detailTitle").textContent = item._conn ? "Maelezo ya Connection" : kind === "series" ? "Maelezo ya Series" : "Maelezo ya Filamu";

  const layout = el("div", "detail");
  const poster = document.createElement("img");
  poster.src = item.poster || placeholderPoster;
  poster.alt = "Poster ya " + (item.title || "");
  poster.onerror = () => { poster.src = placeholderPoster; };

  const info = el("div");
  info.append(el("h3", "", item.title || "Bila jina"));

  const meta = [item.year, item.runtime, item.age].filter(Boolean);
  if (item._conn) {
    const n = (item.seasons || []).reduce((k, x) => k + (x.episodes || []).length, 0);
    meta.push(n + " sehemu");
  } else if (kind === "series") {
    const all = item.seasons || [];
    const conns = all.filter(x => x.kind === "connection").length;
    const eps = all.reduce((n, x) => n + (x.episodes || []).length, 0);
    meta.push((all.length - conns) + " Season" + (conns ? " + " + conns + " Connection" : "") + " · " + eps + " Episodes");
  }
  if (meta.length) info.append(el("p", "muted", meta.join(" · ")));
  if (isComing(item)) {
    info.append(el("p", "", "⏳ Inatoka tarehe " + new Date(relMs(item)).toLocaleDateString() + " (baada ya " + comingStr(item) + ")"));
  }
  if (item._conn && item.seriesTitle) info.append(el("p", "muted", "🔗 Inaunganisha: " + item.seriesTitle));
  const starBox = el("div");
  info.append(starBox);
  renderStars(starBox, item);

  if ((item.genres || []).length) {
    const chips = el("div", "gchips");
    item.genres.forEach(g => {
      const c = el("button", "gchip", g);
      c.type = "button";
      c.addEventListener("click", () => { closeModal("detailModal"); showGenre(g); });
      chips.append(c);
    });
    info.append(chips);
  }

  info.append(el("p", "", item.description || "Maelezo hayapo."));

  const locked = item.price > 0 && !isUnlocked(item);
  if (locked) info.append(el("div", "price-tag", fmtPrice(item.price)));

  const row = el("div", "actions-row");
  const coming = isComing(item);
  const play = el("button", "", coming ? "⏳ Inakuja" : locked ? "Lipia kutazama" : (kind === "series" ? "▶ Tazama" : "▶ Cheza"));
  if (coming) play.disabled = true;
  play.addEventListener("click", () => {
    closeModal("detailModal");
    if (kind === "series") openSeries(item); else playOwn(item);
  });
  row.append(play);
  const sid = "own_" + item.id;
  const save = el("button", "ghost", savedOwn.has(sid) ? "♥ Imehifadhiwa" : "♡ Hifadhi");
  save.addEventListener("click", async () => {
    const on = await toggleSaveOwn(item, kind);
    save.textContent = on ? "♥ Imehifadhiwa" : "♡ Hifadhi";
  });
  const share = el("button", "ghost", "Shiriki");
  share.addEventListener("click", () => shareItem(item));
  row.append(save, share);
  info.append(row);

  layout.append(poster, info);
  $("detailContent").replaceChildren(layout);
  openModal("detailModal");
}

/* ---------- SAVED ---------- */
async function saveMovie(movie) {
  if (!currentUser) { showMessage("Ingia kwenye akaunti kwanza ili kuhifadhi filamu.", true); return openAuth("login"); }
  try {
    await db.collection("users").doc(currentUser.uid).collection("savedMovies").doc(movie.imdbID).set({
      imdbID: movie.imdbID, title: movie.Title, year: movie.Year || "",
      poster: movie.Poster && movie.Poster !== "N/A" ? movie.Poster : "",
      savedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showMessage("Filamu imehifadhiwa.");
  } catch (error) { showMessage(friendlyError(error), true); }
}

async function loadSaved() {
  const grid = $("savedGrid");
  if (!currentUser) {
    grid.innerHTML = "";
    const box = el("div", "empty", "Ingia ili kuona filamu ulizohifadhi. ");
    const b = el("button", "sm", "Ingia"); b.style.marginTop = "12px"; b.addEventListener("click", () => openAuth("login"));
    box.append(document.createElement("br"), b);
    grid.append(box);
    return;
  }
  grid.innerHTML = '<div class="empty">Inapakia...</div>';
  try {
    const snap = await db.collection("users").doc(currentUser.uid).collection("savedMovies").orderBy("savedAt", "desc").get();
    grid.replaceChildren();
    if (!snap.docs.length) { grid.innerHTML = '<div class="empty">Bado hujahifadhi filamu yoyote.</div>'; return; }

    snap.docs.forEach(d => {
      const movie = d.data();
      const wrap = el("div");
      wrap.append(makeCard({ title: movie.title || "Filamu", sub: movie.year || "", poster: movie.poster,
        onClick: () => openSaved(movie) }));
      const rm = el("button", "ghost sm rm", "Ondoa");
      rm.addEventListener("click", async () => {
        try {
          await db.collection("users").doc(currentUser.uid).collection("savedMovies").doc(d.id).delete();
          savedOwn.delete(d.id);
          wrap.remove();
          showMessage("Filamu imeondolewa.");
        } catch (error) { showMessage(friendlyError(error), true); }
      });
      wrap.append(rm);
      grid.append(wrap);
    });
  } catch (error) {
    grid.innerHTML = '<div class="empty">Imeshindikana kupakia filamu ulizohifadhi.</div>';
    showMessage(friendlyError(error), true);
  }
}

/* ---------- INTRO ---------- */
/* ========== INTRO SPLASH full-screen ========== */
let introDone = false;

function finishIntroSplash() {
  if (introDone) return;
  introDone = true;
  const splash = $("introSplash");
  const vid = $("introVideo");
  if (vid) {
    try { vid.pause(); } catch (e) {}
  }
  if (!splash) return;
  splash.classList.add("outro");
  setTimeout(() => {
    splash.classList.add("hidden");
    splash.classList.remove("outro");
    splash.setAttribute("aria-hidden", "true");
    if (vid) {
      try { vid.removeAttribute("src"); vid.load(); } catch (e) {}
    }
  }, 680);
}

async function showIntroSplash() {
  introDone = false;
  // Mara moja kwa siku: ukishaiona leo, ruka (pia inaokoa usomaji wa Firestore)
  try {
    const today = new Date().toLocaleDateString("sv-SE");
    if (localStorage.getItem("pm_intro_day") === today) return finishIntroSplash();
    localStorage.setItem("pm_intro_day", today);
  } catch (e) {}
  const splash = $("introSplash");
  const vid = $("introVideo");
  const skip = $("introSkip");
  if (!splash || !vid) return finishIntroSplash();

  let url = "";
  let type = "video";
  try {
    const snap = await db.collection("settings").doc("intro").get();
    if (snap.exists) {
      const data = snap.data() || {};
      url = data.url || "";
      type = data.type || "video";
    }
  } catch (e) {
    console.info("Intro settings", e);
  }

  if (!url || type !== "video") {
    finishIntroSplash();
    return;
  }

  splash.classList.remove("hidden");
  splash.setAttribute("aria-hidden", "false");

  vid.playsInline = true;
  vid.loop = false;
  vid.src = url;

  vid.onended = () => finishIntroSplash();
  vid.onerror = () => finishIntroSplash();
  if (skip) skip.onclick = () => finishIntroSplash();

  const soundBtn = $("introSound");
  const enableSound = () => {
    vid.muted = false;
    vid.volume = 1;
    if (soundBtn) soundBtn.classList.remove("show");
    // jaribu tena play ikiwa ilikuwa paused
    vid.play().catch(() => {});
  };
  if (soundBtn) {
    soundBtn.onclick = (e) => { e.stopPropagation(); enableSound(); };
  }

  // Jaribu kucheza NA SAUTI kwanza (default)
  vid.muted = false;
  vid.volume = 1;
  try {
    await vid.play();
    // Imefanikiwa na sauti
    if (soundBtn) soundBtn.classList.remove("show");
  } catch (e) {
    // Browser imezuia sauti → anza muted, onyesha kitufe cha washa sauti
    vid.muted = true;
    try {
      await vid.play();
      if (soundBtn) soundBtn.classList.add("show");
      // Gusa popote kwenye splash → washa sauti
      const once = () => {
        enableSound();
        splash.removeEventListener("click", once);
        splash.removeEventListener("touchstart", once);
      };
      splash.addEventListener("click", once, { passive: true });
      splash.addEventListener("touchstart", once, { passive: true });
    } catch (e2) {
      finishIntroSplash();
    }
  }
}

async function loadIntro() {
  // Sehemu ndogo ya intro kwenye Home inafichwa — tunatumia splash full-screen
  const section = $("intro");
  if (section) section.style.display = "none";
}

/* =====================================================
   SAKINISHA APP (PWA), MTANDAO, FUNGA KWA ESC
===================================================== */
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredInstall = e;
  renderAccount();
  renderSettings();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  renderAccount();
  renderSettings();
  showMessage("App imesakinishwa.");
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
window.addEventListener("offline", () => { showMessage("Huna intaneti. Baadhi ya vitu havitafanya kazi.", true); renderSettings(); });
window.addEventListener("online", () => { showMessage("Intaneti imerudi."); renderSettings(); });

document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!$("playerModal").classList.contains("hidden")) return closePlayer();
  ["payModal", "detailModal", "authModal", "inboxModal", "nickModal", "msgModal", "profileModal", "editModal"].forEach(id => {
    if (!$(id).classList.contains("hidden")) closeModal(id);
  });
});

/* Prosper Movies - Desktop v2 (JS) */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const safe = fn => function () { try { return fn.apply(this, arguments); } catch (e) { console.warn("desktop.js", e); } };
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  /* ---------- Zinazovuma sasa (kwa idadi ya waliotazama na nyota) ---------- */
  let trendKey = "", trendStats = null, trendStatsUid = null, trendStatsAt = 0;

  const loadTrendStats = safe(async function () {
    if (!currentUser) return;
    if (trendStatsUid === currentUser.uid && Date.now() - trendStatsAt < 300000) return;
    trendStatsUid = currentUser.uid; trendStatsAt = Date.now();
    const st = { views: {}, rating: {} };
    try {
      const v = await db.collection("viewCounts").orderBy("count", "desc").limit(30).get();
      v.forEach(d => { st.views[d.id] = Number(d.data().count) || 0; });
    } catch (e) { /* rules zinaweza kukataa; tunaendelea bila views */ }
    try {
      const r = await db.collection("ratingStats").limit(200).get();
      r.forEach(d => { const x = d.data(); if (x.count > 0) st.rating[d.id] = { avg: x.sum / x.count, n: x.count }; });
    } catch (e) { /* hiari */ }
    trendStats = st; trendKey = "";
    renderTrending();
  });

  const renderTrending = safe(function () {
    const grid = $("trendGrid"), wrap = $("trendWrap");
    if (!grid || !wrap) return;
    if (!trendStats) loadTrendStats();
    const stat = trendStats || { views: {}, rating: {} };
    const live = x => { try { return !isComing(x.item); } catch (e) { return true; } };
    const all = [].concat(
      (ownList || []).map(x => ({ item: x, kind: "movie" })),
      (seriesList || []).map(x => ({ item: x, kind: "series" }))).filter(live);
    const v = x => stat.views[x.item.id] || 0;
    const r = x => (stat.rating[x.item.id] || { avg: 0 }).avg;
    const top = all.map((x, i) => ({ x, i }))
      .sort((a, b) => (v(b.x) - v(a.x)) || (r(b.x) - r(a.x)) || (a.i - b.i))
      .slice(0, 5).map(o => o.x);
    const key = top.map(x => x.item.id).join(",");
    if (key === trendKey) return;
    trendKey = key;
    grid.replaceChildren();
    wrap.classList.toggle("hidden", !top.length);
    grid.classList.toggle("hidden", !top.length);
    top.forEach(({ item, kind }) => {
      const c = mk("button", "tcard"); c.type = "button";
      const img = document.createElement("img");
      img.loading = "lazy"; img.alt = "Poster ya " + (item.title || "");
      img.src = item.poster || placeholderPoster;
      img.onerror = () => { img.src = placeholderPoster; };
      const badge = mk("span", "tbadge" + (kind === "series" ? " series" : ""), kind === "series" ? "Series" : "Filamu");
      const info = mk("div", "tinfo");
      const left = mk("div");
      left.append(mk("b", "", item.title || "Bila jina"),
        mk("small", "", [(item.genres || [])[0], item.year].filter(Boolean).join(" • ")));
      info.append(left);
      const rs = stat.rating[item.id];
      if (rs) { const t = mk("span", "trate", "★ " + rs.avg.toFixed(1)); t.title = rs.n + " wameadika"; info.append(t); }
      c.append(img, badge, info);
      c.addEventListener("click", () => openDetailOwn(item, kind));
      grid.append(c);
    });
  });

  /* ---------- asilimia kwenye "Endelea kutazama" ---------- */
  const decoratePct = safe(function () {
    document.querySelectorAll("#contGrid .card").forEach(c => {
      if (c.querySelector(".pct")) return;
      const i = c.querySelector(".prog i");
      const w = i ? parseFloat(i.style.width) : 0;
      const p = c.querySelector(".poster");
      if (w > 0 && p) p.append(mk("span", "pct", Math.round(w) + "%"));
    });
  });
  const cg = $("contGrid");
  if (cg) new MutationObserver(decoratePct).observe(cg, { childList: true });

  /* ---------- jina kwenye kitufe cha juu kulia ---------- */
  const updateTopUser = safe(function () {
    const n = $("topUserName");
    if (!n) return;
    const u = currentUser;
    const dn = ((typeof myProfile !== "undefined" && myProfile && myProfile.displayName) || "").trim();
    n.textContent = u ? (dn || (u.email || "Akaunti").split("@")[0]) : "Ingia";
  });

  /* ---------- funga kazi za zamani ili zitume taarifa kwetu ---------- */
  let raf = 0;
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { renderTrending(); decoratePct(); updateTopUser(); }); };
  ["buildHero", "renderOwn", "renderSeriesList", "renderContinue", "renderAccount"].forEach(name => {
    try {
      const f = window[name];
      if (typeof f !== "function") return;
      window[name] = function () { const r = f.apply(this, arguments); schedule(); return r; };
    } catch (e) { /* kama ni const, tunaruka */ }
  });
  schedule();

  /* ---------- mishale ya hero ---------- */
  const heroStep = safe(function (d) {
    if (!heroItems || !heroItems.length) return;
    heroIdx = (heroIdx + d + heroItems.length) % heroItems.length;
    renderHero();
  });
  if ($("heroPrev")) $("heroPrev").addEventListener("click", () => heroStep(-1));
  if ($("heroNext")) $("heroNext").addEventListener("click", () => heroStep(1));

  /* ---------- menyu ---------- */
  document.querySelectorAll(".side-nav [data-browse], .desk-nav [data-browse]").forEach(b =>
    b.addEventListener("click", () => setTimeout(() => {
      document.querySelectorAll(".side-nav button, .desk-nav button").forEach(x =>
        x.classList.toggle("on", x.dataset.browse === b.dataset.browse));
    }, 0)));

  const goAccount = safe(function (id) {
    showView("Account");
    setTimeout(() => {
      const t = $(id);
      if (t && !t.classList.contains("hidden")) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });
  if ($("sidePremiumBtn")) $("sidePremiumBtn").addEventListener("click", () => goAccount("passBox"));
  if ($("sideUpgradeBtn")) $("sideUpgradeBtn").addEventListener("click", () => goAccount("passBox"));
  if ($("sideSettingsBtn")) $("sideSettingsBtn").addEventListener("click", () => goAccount("settingsBox"));
  if ($("topUser")) $("topUser").addEventListener("click", () => showView("Account"));

  /* ---------- giza kabisa (AMOLED) ---------- */
  const sw = $("darkSw");
  if (sw) {
    try { sw.checked = localStorage.getItem("pm_theme") === "amoled"; } catch (e) {}
    sw.addEventListener("change", () => {
      const t = sw.checked ? "amoled" : "violet";
      if (t === "violet") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", t);
      try { localStorage.setItem("pm_theme", t); } catch (e) {}
    });
  }
})();
