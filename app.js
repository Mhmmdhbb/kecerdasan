// ═══════════════════════════════════════════════════════════════════════════════
// app.js — Waste Classification System (Naive Bayes)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── LANDING PAGE HELPERS ────────────────────────────────────────────────────

// Scroll to section on landing page
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Track if auth handlers are already set up (prevents duplicate listeners)
let _authHandlersReady = false;

// Open auth page and switch to login/register tab
function openAuthPage(tab) {
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('auth-page').style.display = '';
  document.getElementById('app-layout').classList.remove('active');
  // Switch tab
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  const targetTab = document.querySelector(`.auth-tab[data-tab="${tab}"]`);
  if (targetTab) targetTab.classList.add('active');
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  const targetForm = document.getElementById('form-' + tab);
  if (targetForm) targetForm.classList.add('active');
  document.getElementById('auth-message').textContent = '';
  document.getElementById('auth-message').className = 'auth-msg';
  window.scrollTo(0, 0);
  if (!_authHandlersReady) { setupAuthHandlers(); _authHandlersReady = true; }
}

// Go back to landing page
function backToLanding() {
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('landing-page').style.display = '';
  window.scrollTo(0, 0);
}

// Mobile nav toggle
function closeMobileNav() {
  const mobileNav = document.getElementById('nav-mobile');
  if (mobileNav) mobileNav.classList.remove('open');
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
  const nav = document.getElementById('landing-nav');
  if (nav) {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
});

// Hamburger menu
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('nav-hamburger');
  const mobileNav = document.getElementById('nav-mobile');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => mobileNav.classList.toggle('open'));
  }
});


// ─── DATA TRAINING ───────────────────────────────────────────────────────────
const rawData = [
  { no:1, berat:130, jenis:"Sampah Organik", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:2, berat:120, jenis:"Sampah Rumah Tangga", bau:5, tekstur:5, warna:3, label:"Kompos" },
  { no:3, berat:140, jenis:"Sampah Dapur", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:4, berat:110, jenis:"Sampah Sayuran", bau:3, tekstur:5, warna:3, label:"Kompos" },
  { no:5, berat:125, jenis:"Sampah Buah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:6, berat:135, jenis:"Sampah Basah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:7, berat:115, jenis:"Sampah Daun", bau:3, tekstur:3, warna:3, label:"Kompos" },
  { no:8, berat:145, jenis:"Sampah Organik", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:9, berat:100, jenis:"Sampah Sisa Makanan", bau:5, tekstur:5, warna:3, label:"Kompos" },
  { no:10, berat:128, jenis:"Sampah Kebun", bau:3, tekstur:3, warna:3, label:"Kompos" },
  { no:11, berat:138, jenis:"Sampah Pasar", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:12, berat:118, jenis:"Sampah Organik Basah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:13, berat:132, jenis:"Sampah Dekomposisi", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:14, berat:108, jenis:"Sampah Limbah Organik", bau:3, tekstur:3, warna:3, label:"Kompos" },
  { no:15, berat:142, jenis:"Sampah Biodegradable", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:16, berat:40, jenis:"Sampah Plastik", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:17, berat:35, jenis:"Sampah Botol Plastik", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:18, berat:45, jenis:"Sampah Kertas", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:19, berat:50, jenis:"Sampah Kardus", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:20, berat:55, jenis:"Sampah Kaleng", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:21, berat:38, jenis:"Sampah Kaca", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:22, berat:42, jenis:"Sampah Anorganik", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:23, berat:48, jenis:"Sampah Kemasan", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:24, berat:60, jenis:"Sampah Logam", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:25, berat:52, jenis:"Sampah Botol Kaca", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:26, berat:44, jenis:"Sampah Karton", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:27, berat:58, jenis:"Sampah Aluminium", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:28, berat:47, jenis:"Sampah Kemasan Plastik", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:29, berat:53, jenis:"Sampah Koran Bekas", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:30, berat:41, jenis:"Sampah Plastik Bekas", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:31, berat:170, jenis:"Sampah Residu", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:32, berat:180, jenis:"Sampah Campuran", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:33, berat:160, jenis:"Sampah Popok", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:34, berat:175, jenis:"Sampah Tisu", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:35, berat:190, jenis:"Sampah Masker", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:36, berat:165, jenis:"Sampah Pembalut", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:37, berat:185, jenis:"Sampah Styrofoam", bau:1, tekstur:1, warna:1, label:"TPA" },
  { no:38, berat:172, jenis:"Sampah Medis Ringan", bau:3, tekstur:3, warna:1, label:"TPA" },
  { no:39, berat:178, jenis:"Sampah Kain Bekas", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:40, berat:168, jenis:"Sampah Abu Rokok", bau:1, tekstur:1, warna:1, label:"TPA" },
  { no:41, berat:182, jenis:"Sampah Karet", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:42, berat:174, jenis:"Sampah Tercampur", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:43, berat:188, jenis:"Sampah Tidak Dapat Didaur Ulang", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:44, berat:169, jenis:"Sampah Limbah Rumah Tangga", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:45, berat:176, jenis:"Sampah Non-Recycle", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:46, berat:122, jenis:"Sampah Organik Basah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:47, berat:112, jenis:"Sampah Daun Kering", bau:3, tekstur:3, warna:3, label:"Kompos" },
  { no:48, berat:46, jenis:"Sampah Botol Minuman", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:49, berat:49, jenis:"Sampah Buku Bekas", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:50, berat:179, jenis:"Sampah Popok Bayi", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:51, berat:171, jenis:"Sampah Kebersihan", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:52, berat:43, jenis:"Sampah Kaleng Bekas", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:53, berat:136, jenis:"Sampah Sisa Buah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:54, berat:39, jenis:"Sampah Plastik Snack", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:55, berat:184, jenis:"Sampah Pecahan Kaca", bau:2, tekstur:3, warna:3, label:"TPA" },
  { no:56, berat:127, jenis:"Sampah Sisa Sayur", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:57, berat:51, jenis:"Sampah Botol Oli", bau:1, tekstur:1, warna:1, label:"Daur Ulang" },
  { no:58, berat:177, jenis:"Sampah Tisu Basah", bau:3, tekstur:3, warna:3, label:"TPA" },
  { no:59, berat:133, jenis:"Sampah Kulit Buah", bau:5, tekstur:5, warna:5, label:"Kompos" },
  { no:60, berat:37, jenis:"Sampah Kresek", bau:1, tekstur:1, warna:1, label:"Daur Ulang" }
];

// ─── CLASSIFICATION INFO ─────────────────────────────────────────────────────
const classInfo = {
  "Kompos": {
    emoji: "🌿",
    color: "kompos",
    shortDesc: "Sampah ini sebaiknya diolah menjadi kompos. Cocok untuk dijadikan pupuk organik.",
    definisi: "Kompos adalah hasil penguraian sampah organik oleh mikroorganisme sehingga menjadi bahan yang menyerupai tanah dan dapat digunakan sebagai pupuk alami. Sampah yang termasuk kategori kompos adalah sampah yang berasal dari bahan-bahan alami yang mudah terurai secara biologis.",
    ciri: [
      "Berasal dari bahan organik (sisa makanan, sayuran, buah-buahan, daun, rumput)",
      "Memiliki bau yang cukup menyengat hingga sangat menyengat",
      "Bertekstur lembek, basah, atau lunak",
      "Berwarna gelap atau kehitaman karena proses pembusukan",
      "Berat relatif sedang (100–150 gram per sampel)",
      "Mudah terurai secara alami dalam waktu singkat"
    ],
    pengelolaan: [
      "Pisahkan dari sampah anorganik dan residu",
      "Kumpulkan dalam wadah tertutup (tong kompos atau komposter)",
      "Campurkan dengan bahan coklat (daun kering, serbuk gergaji) untuk keseimbangan karbon-nitrogen",
      "Aduk secara berkala agar proses dekomposisi merata",
      "Jaga kelembapan dan suhu yang sesuai (55–65°C)",
      "Setelah 2–3 bulan, kompos siap digunakan sebagai pupuk organik untuk tanaman"
    ]
  },
  "Daur Ulang": {
    emoji: "♻️",
    color: "daur",
    shortDesc: "Sampah ini dapat didaur ulang. Pisahkan dan serahkan ke bank sampah atau pengepul.",
    definisi: "Daur ulang adalah proses pengolahan sampah menjadi bahan baku atau produk baru yang bernilai guna. Sampah yang termasuk kategori daur ulang adalah material anorganik yang dapat diproses kembali melalui teknologi tertentu untuk mengurangi limbah dan menghemat sumber daya alam.",
    ciri: [
      "Berasal dari bahan anorganik (plastik, kertas, logam, kaca, aluminium)",
      "Tidak berbau atau berbau sangat minimal",
      "Bertekstur kering dan keras",
      "Berwarna cerah atau normal (belum mengalami perubahan signifikan)",
      "Berat relatif ringan (35–60 gram per sampel)",
      "Tidak mudah terurai secara alami"
    ],
    pengelolaan: [
      "Pisahkan berdasarkan jenis material (plastik, kertas, logam, kaca)",
      "Bersihkan dari sisa makanan atau kontaminan lainnya",
      "Keringkan sebelum disimpan untuk mencegah jamur",
      "Serahkan ke bank sampah, pengepul, atau tempat daur ulang terdekat",
      "Plastik: dapat diolah menjadi biji plastik untuk produk baru",
      "Kertas: dapat diolah menjadi kertas daur ulang",
      "Logam/Aluminium: dapat dilebur dan dibentuk ulang",
      "Kaca: dapat dilebur dan dicetak kembali tanpa kehilangan kualitas"
    ]
  },
  "TPA": {
    emoji: "🏗️",
    color: "tpa",
    shortDesc: "Sampah ini perlu dibuang ke Tempat Pembuangan Akhir (TPA) karena tidak dapat dikompos atau didaur ulang.",
    definisi: "TPA (Tempat Pembuangan Akhir) adalah tempat pemrosesan akhir untuk sampah yang tidak dapat didaur ulang maupun dijadikan kompos. Sampah kategori TPA merupakan residu atau sisa yang sulit diolah dengan metode konvensional dan memerlukan penanganan khusus di tempat pembuangan yang dikelola secara sanitary landfill.",
    ciri: [
      "Merupakan sampah campuran atau residu yang sulit dipisahkan",
      "Terdiri dari bahan yang tidak dapat terurai maupun didaur ulang (popok, masker, pembalut, tisu kotor, styrofoam)",
      "Memiliki bau sedang (cukup berbau)",
      "Bertekstur sedang (tidak terlalu kering maupun basah)",
      "Berat relatif berat (160–190 gram per sampel)",
      "Berpotensi mengandung bahan berbahaya atau kontaminan"
    ],
    pengelolaan: [
      "Kumpulkan dalam kantong sampah tertutup rapat",
      "Pastikan tidak tercampur dengan sampah yang masih bisa didaur ulang atau dikompos",
      "Serahkan ke petugas pengangkut sampah untuk dibuang ke TPA",
      "Kurangi penggunaan produk sekali pakai untuk meminimalkan sampah TPA",
      "Dukung program pengurangan sampah (reduce, reuse) untuk mengurangi volume ke TPA",
      "Untuk sampah medis ringan, ikuti prosedur pembuangan khusus yang berlaku"
    ]
  }
};

// ─── PREPROCESSING ───────────────────────────────────────────────────────────
function discretizeBerat(b) {
  if (b < 50) return 1;
  if (b <= 120) return 3;
  return 5;
}
function mapJenis(j) {
  const lower = j.toLowerCase();
  if (/organik|dapur|sayur|buah|basah|daun|makanan|kebun|pasar|kompos|dekomposisi|biodegradable|limbah organik/.test(lower)) return "Organik";
  if (/plastik|botol|kertas|kaleng|kaca|logam|kardus|karton|aluminium|kemasan|koran|buku|oli|kresek|anorganik/.test(lower)) return "Anorganik";
  return "Residu";
}

// ─── NAIVE BAYES ─────────────────────────────────────────────────────────────
const CLASSES = ["Kompos", "Daur Ulang", "TPA"];
const FEAT_VALS = { v1:["1","3","5"], v2:["Organik","Anorganik","Residu"], v3:["1","3","5"], v4:["1","3","5"], v5:["1","3","5"] };
const FEAT_NAMES = { v1:"V1 (Berat Diskret)", v2:"V2 (Jenis)", v3:"V3 (Bau)", v4:"V4 (Tekstur)", v5:"V5 (Warna)" };

function getTrainingData() {
  const extra = JSON.parse(localStorage.getItem('extraTraining') || '[]');
  return [...rawData, ...extra];
}

function processTrainingData(data) {
  return data.map(d => ({
    v1: discretizeBerat(d.berat),
    v2: mapJenis(d.jenis),
    v3: String(d.bau),
    v4: String(d.tekstur),
    v5: String(d.warna),
    label: d.label,
    raw: d
  }));
}

function trainModel(data) {
  const processed = processTrainingData(data);
  const total = processed.length;
  const classCounts = {};
  const featCounts = {};
  CLASSES.forEach(c => {
    classCounts[c] = 0;
    featCounts[c] = {};
    Object.keys(FEAT_VALS).forEach(f => {
      featCounts[c][f] = {};
      FEAT_VALS[f].forEach(v => { featCounts[c][f][v] = 0; });
    });
  });
  processed.forEach(d => {
    classCounts[d.label]++;
    ['v1','v2','v3','v4','v5'].forEach(f => {
      const val = String(d[f]);
      if (featCounts[d.label][f][val] !== undefined) featCounts[d.label][f][val]++;
    });
  });
  const priors = {};
  CLASSES.forEach(c => { priors[c] = classCounts[c] / total; });
  const likelihoods = {};
  CLASSES.forEach(c => {
    likelihoods[c] = {};
    Object.keys(FEAT_VALS).forEach(f => {
      likelihoods[c][f] = {};
      const numVals = FEAT_VALS[f].length;
      FEAT_VALS[f].forEach(v => {
        likelihoods[c][f][v] = (featCounts[c][f][v] + 1) / (classCounts[c] + numVals);
      });
    });
  });
  return { total, classCounts, priors, likelihoods, featCounts };
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function initAuth() {
  if (!localStorage.getItem('users')) {
    const defaults = [
      { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
      { username: 'user', password: 'user123', role: 'user', name: 'Pengguna' }
    ];
    localStorage.setItem('users', JSON.stringify(defaults));
  }
}

function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '[]');
}

function getCurrentUser() {
  const s = localStorage.getItem('currentUser');
  return s ? JSON.parse(s) : null;
}

function login(username, password) {
  const users = getUsers();
  const u = users.find(x => x.username === username && x.password === password);
  if (u) {
    localStorage.setItem('currentUser', JSON.stringify(u));
    return { success: true, user: u };
  }
  return { success: false, msg: 'Username atau password salah!' };
}

function register(username, password, name, role) {
  const users = getUsers();
  if (users.find(x => x.username === username)) {
    return { success: false, msg: 'Username sudah digunakan!' };
  }
  if (!username || !password || !name) {
    return { success: false, msg: 'Semua field wajib diisi!' };
  }
  if (password.length < 4) {
    return { success: false, msg: 'Password minimal 4 karakter!' };
  }
  const newUser = { username, password, name, role };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  return { success: true };
}

function logout() {
  localStorage.removeItem('currentUser');
  location.reload();
}

// ─── TEST DATA HISTORY ───────────────────────────────────────────────────────
function getTestHistory() {
  return JSON.parse(localStorage.getItem('testHistory') || '[]');
}
function addTestHistory(entry) {
  const hist = getTestHistory();
  hist.unshift(entry);
  if (hist.length > 100) hist.pop();
  localStorage.setItem('testHistory', JSON.stringify(hist));
}

// ─── APP INIT ────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  const user = getCurrentUser();
  if (user) {
    showApp(user);
  } else {
    showAuth();
  }
});

function showAuth() {
  // If not logged in, show landing page (not auth directly)
  document.getElementById('landing-page').style.display = '';
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app-layout').classList.remove('active');
  if (!_authHandlersReady) { setupAuthHandlers(); _authHandlersReady = true; }
}

function showApp(user) {
  document.getElementById('landing-page').style.display = 'none';
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app-layout').classList.add('active');
  setupApp(user);
}

function setupAuthHandlers() {
  // Tab switching
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      document.getElementById('form-' + target).classList.add('active');
      document.getElementById('auth-message').textContent = '';
      document.getElementById('auth-message').className = 'auth-msg';
    });
  });

  // Login
  document.getElementById('btn-login').addEventListener('click', () => {
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value;
    const result = login(u, p);
    const msgEl = document.getElementById('auth-message');
    if (result.success) {
      msgEl.textContent = 'Login berhasil! Mengalihkan...';
      msgEl.className = 'auth-msg success';
      setTimeout(() => showApp(result.user), 600);
    } else {
      msgEl.textContent = result.msg;
      msgEl.className = 'auth-msg';
    }
  });

  // Register
  document.getElementById('btn-register').addEventListener('click', () => {
    const name = document.getElementById('reg-name').value.trim();
    const u = document.getElementById('reg-username').value.trim();
    const p = document.getElementById('reg-password').value;
    const r = document.getElementById('reg-role').value;
    const result = register(u, p, name, r);
    const msgEl = document.getElementById('auth-message');
    if (result.success) {
      msgEl.textContent = 'Registrasi berhasil! Silakan login.';
      msgEl.className = 'auth-msg success';
      document.querySelector('.auth-tab[data-tab="login"]').click();
    } else {
      msgEl.textContent = result.msg;
      msgEl.className = 'auth-msg';
    }
  });

  // Enter key
  document.querySelectorAll('#form-login input').forEach(inp => {
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('btn-login').click(); });
  });
  document.querySelectorAll('#form-register input').forEach(inp => {
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('btn-register').click(); });
  });
}

// ─── SETUP APP ───────────────────────────────────────────────────────────────
function setupApp(user) {
  const isAdmin = user.role === 'admin';

  // Sidebar user info
  document.getElementById('sidebar-username').textContent = user.name;
  document.getElementById('sidebar-role-text').textContent = isAdmin ? 'Administrator' : 'Pengguna Biasa';
  const roleBadge = document.getElementById('sidebar-role-badge');
  roleBadge.textContent = isAdmin ? 'ADMIN' : 'USER';
  roleBadge.className = 'role-badge ' + user.role;

  // Show/hide admin-only nav items
  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  // Navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      if (page) navigateTo(page);
    });
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', logout);

  // Mobile toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  mobileToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Navigate to home
  navigateTo('beranda');
}

function navigateTo(pageId) {
  // Update nav active
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const activeNav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (activeNav) activeNav.classList.add('active');

  // Show page section
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  const pageEl = document.getElementById('page-' + pageId);
  if (pageEl) {
    pageEl.classList.add('active');
    // Re-trigger animation
    pageEl.style.animation = 'none';
    pageEl.offsetHeight;
    pageEl.style.animation = '';
  }

  // Page-specific setup
  if (pageId === 'klasifikasi') setupKlasifikasiPage();
  if (pageId === 'data-training') renderTrainingTable();
  if (pageId === 'data-uji') renderTestHistory();
  if (pageId === 'beranda') renderBerandaStats();
  if (pageId === 'proses-nb') setupProsesPage();

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('active');

  // Scroll to top
  document.querySelector('.main-content').scrollTo(0, 0);
}

// ─── BERANDA ─────────────────────────────────────────────────────────────────
function renderBerandaStats() {
  const data = getTrainingData();
  const kompos = data.filter(d => d.label === 'Kompos').length;
  const daur = data.filter(d => d.label === 'Daur Ulang').length;
  const tpa = data.filter(d => d.label === 'TPA').length;
  const testCount = getTestHistory().length;

  document.getElementById('stat-total').textContent = data.length;
  document.getElementById('stat-kompos').textContent = kompos;
  document.getElementById('stat-daur').textContent = daur;
  document.getElementById('stat-tpa').textContent = tpa;
  document.getElementById('stat-test').textContent = testCount;
}

// ─── KLASIFIKASI ─────────────────────────────────────────────────────────────
function setupKlasifikasiPage() {
  // Reset form
  const banner = document.getElementById('user-result-banner');
  banner.style.display = 'none';
}

function doClassify() {
  const beratRaw = parseFloat(document.getElementById('input-berat').value);
  if (!beratRaw || beratRaw <= 0) { alert('Masukkan nilai berat yang valid!'); return; }

  const v1 = String(discretizeBerat(beratRaw));
  const v2 = document.getElementById('input-jenis').value;
  const v3 = document.getElementById('input-bau').value;
  const v4 = document.getElementById('input-tekstur').value;
  const v5 = document.getElementById('input-warna').value;
  const input = { v1, v2, v3, v4, v5 };

  const data = getTrainingData();
  const model = trainModel(data);

  const scores = {};
  const likelihoodProducts = {};
  const featureLikelihoods = {};

  CLASSES.forEach(c => {
    let prod = 1;
    featureLikelihoods[c] = {};
    ['v1','v2','v3','v4','v5'].forEach(f => {
      const lv = model.likelihoods[c][f][input[f]] || (1 / (model.classCounts[c] + FEAT_VALS[f].length));
      featureLikelihoods[c][f] = lv;
      prod *= lv;
    });
    likelihoodProducts[c] = prod;
    scores[c] = prod * model.priors[c];
  });

  let winner = CLASSES[0];
  CLASSES.forEach(c => { if (scores[c] > scores[winner]) winner = c; });

  // Save to history
  const entry = {
    id: Date.now(),
    timestamp: new Date().toLocaleString('id-ID'),
    berat: beratRaw,
    jenis: v2,
    bau: v3,
    tekstur: v4,
    warna: v5,
    hasil: winner,
    user: getCurrentUser().name
  };
  addTestHistory(entry);

  // Store last classification for admin proses page
  window._lastClassification = { model, input, beratRaw, featureLikelihoods, likelihoodProducts, scores, winner };

  // Show result
  renderUserResult(winner);
}

function renderUserResult(winner) {
  const banner = document.getElementById('user-result-banner');
  const info = classInfo[winner];
  const cls = { "Kompos":"kompos", "Daur Ulang":"daur", "TPA":"tpa" };

  banner.className = 'result-banner ' + cls[winner];
  banner.style.display = 'block';
  banner.onclick = () => showClassDetail(winner);

  document.getElementById('user-result-class').textContent = winner;
  document.getElementById('user-result-class').className = 'result-class ' + cls[winner];
  document.getElementById('user-result-desc').textContent = info.shortDesc;

  banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ─── MODAL (Classification Detail) ──────────────────────────────────────────
function showClassDetail(className) {
  const info = classInfo[className];
  const overlay = document.getElementById('modal-overlay');
  const colors = { "Kompos":"var(--kompos)", "Daur Ulang":"var(--daur)", "TPA":"var(--tpa)" };

  document.getElementById('modal-title').innerHTML = `<span style="font-size:28px">${info.emoji}</span> ${className}`;
  document.getElementById('modal-title').style.color = colors[className];

  let html = `
    <div class="modal-section">
      <h4>📖 Definisi</h4>
      <p>${info.definisi}</p>
    </div>
    <div class="modal-section">
      <h4>🔍 Ciri-ciri Sampah</h4>
      <ul>${info.ciri.map(c => `<li>${c}</li>`).join('')}</ul>
    </div>
    <div class="modal-section">
      <h4>⚙️ Cara Pengelolaan</h4>
      <ol>${info.pengelolaan.map(p => `<li>${p}</li>`).join('')}</ol>
    </div>
  `;
  document.getElementById('modal-body').innerHTML = html;
  overlay.classList.add('active');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

// ─── DATA TRAINING TABLE ─────────────────────────────────────────────────────
function renderTrainingTable() {
  const data = getTrainingData();
  const cls = { "Kompos":"kompos", "Daur Ulang":"daur", "TPA":"tpa" };
  let html = '';
  data.forEach((d, i) => {
    html += `<tr>
      <td>${i + 1}</td>
      <td>${d.berat}g</td>
      <td>${d.jenis}</td>
      <td>${d.bau}</td>
      <td>${d.tekstur}</td>
      <td>${d.warna}</td>
      <td><span class="label-badge ${cls[d.label]}">${d.label}</span></td>
    </tr>`;
  });
  document.getElementById('training-table-body').innerHTML = html;
  document.getElementById('training-count').textContent = data.length;

  // Show/hide admin add form
  const user = getCurrentUser();
  const adminForm = document.getElementById('admin-add-training');
  if (adminForm) adminForm.style.display = user && user.role === 'admin' ? '' : 'none';
}

function addTrainingData() {
  const berat = parseFloat(document.getElementById('add-berat').value);
  const jenis = document.getElementById('add-jenis').value.trim();
  const bau = parseInt(document.getElementById('add-bau').value);
  const tekstur = parseInt(document.getElementById('add-tekstur').value);
  const warna = parseInt(document.getElementById('add-warna').value);
  const label = document.getElementById('add-label').value;

  if (!berat || !jenis) { alert('Berat dan Jenis wajib diisi!'); return; }

  const extra = JSON.parse(localStorage.getItem('extraTraining') || '[]');
  const allData = getTrainingData();
  const newNo = allData.length + 1;
  extra.push({ no: newNo, berat, jenis, bau, tekstur, warna, label });
  localStorage.setItem('extraTraining', JSON.stringify(extra));

  // Reset form
  document.getElementById('add-berat').value = '';
  document.getElementById('add-jenis').value = '';

  renderTrainingTable();
  alert('Data training berhasil ditambahkan!');
}

// ─── DATA UJI (Test History) ─────────────────────────────────────────────────
function renderTestHistory() {
  const hist = getTestHistory();
  const cls = { "Kompos":"kompos", "Daur Ulang":"daur", "TPA":"tpa" };
  let html = '';
  if (hist.length === 0) {
    html = '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:24px">Belum ada data uji. Lakukan klasifikasi terlebih dahulu.</td></tr>';
  } else {
    hist.forEach((d, i) => {
      html += `<tr>
        <td>${i + 1}</td>
        <td>${d.timestamp}</td>
        <td>${d.berat}g</td>
        <td>${d.jenis}</td>
        <td>${d.bau}</td>
        <td>${d.tekstur}</td>
        <td>${d.warna}</td>
        <td><span class="label-badge ${cls[d.hasil]}" style="cursor:pointer" onclick="showClassDetail('${d.hasil}')">${d.hasil}</span></td>
      </tr>`;
    });
  }
  document.getElementById('test-table-body').innerHTML = html;
  document.getElementById('test-count').textContent = hist.length;
}

// ─── ADMIN: PROSES NAIVE BAYES ──────────────────────────────────────────────
function setupProsesPage() {
  const container = document.getElementById('admin-steps-wrapper');
  if (!window._lastClassification) {
    container.innerHTML = '<p style="color:var(--muted);text-align:center;padding:32px">Belum ada data klasifikasi. Lakukan klasifikasi di menu "Klasifikasi" terlebih dahulu untuk melihat proses perhitungan.</p>';
    return;
  }
  const { model, input, beratRaw, featureLikelihoods, likelihoodProducts, scores, winner } = window._lastClassification;
  renderAdminSteps(container, model, input, beratRaw, featureLikelihoods, likelihoodProducts, scores, winner);
}

function renderAdminSteps(wrapper, model, input, beratRaw, featureLikelihoods, likelihoodProducts, scores, winner) {
  wrapper.innerHTML = '';
  const fKey = { "Kompos":"k", "Daur Ulang":"d", "TPA":"t" };
  const fLabel = { v1:"V1 (Berat)", v2:"V2 (Jenis)", v3:"V3 (Bau)", v4:"V4 (Tekstur)", v5:"V5 (Warna)" };

  function fmtP(n) { return n.toFixed(6); }

  // STEP 1
  let s1 = `<p class="formula-line">Rumus: P(Kelas) = Jumlah data kelas / Total data</p>
  <p class="formula-line">Total data training: <strong>${model.total}</strong></p><div class="prob-row">`;
  CLASSES.forEach(c => {
    s1 += `<div class="prob-chip ${fKey[c]}">P(${c}) = ${model.classCounts[c]}/${model.total} = <strong>${model.priors[c].toFixed(4)}</strong></div>`;
  });
  s1 += '</div>';
  addStep(wrapper, 1, "Hitung Probabilitas Prior (P(Kelas))", s1, true);

  // STEP 2
  const v1Disc = input.v1;
  let s2 = `<p class="formula-line">Rumus: P(V|Kelas) = (Jumlah data V dalam kelas + 1) / (Jumlah data kelas + jumlah nilai unik V)</p>
  <p class="formula-line">Input setelah preprocessing:</p>
  <p style="margin-bottom:10px">
    <span class="tag">Berat: ${beratRaw}g → diskretisasi → ${v1Disc} (${v1Disc=='1'?'Rendah':v1Disc=='3'?'Sedang':'Tinggi'})</span>
    <span class="tag">Jenis: ${input.v2}</span>
    <span class="tag">Bau: ${input.v3}</span>
    <span class="tag">Tekstur: ${input.v4}</span>
    <span class="tag">Warna: ${input.v5}</span>
  </p>`;
  ['v1','v2','v3','v4','v5'].forEach(f => {
    s2 += `<hr class="divider"><strong>${fLabel[f]} = ${input[f]}</strong> | k=${FEAT_VALS[f].length} nilai unik<div class="prob-row">`;
    CLASSES.forEach(c => {
      const numVals = FEAT_VALS[f].length;
      const count = model.featCounts[c][f][input[f]] || 0;
      const n = model.classCounts[c];
      s2 += `<div class="prob-chip ${fKey[c]}">P(${input[f]}|${c}) = (${count}+1)/(${n}+${numVals}) = <strong>${featureLikelihoods[c][f].toFixed(4)}</strong></div>`;
    });
    s2 += '</div>';
  });
  addStep(wrapper, 2, "Hitung Likelihood Tiap Fitur (Laplace Smoothing)", s2);

  // STEP 3
  let s3 = '<p class="formula-line">Rumus: L(Kelas) = P(V1|K) × P(V2|K) × P(V3|K) × P(V4|K) × P(V5|K)</p>';
  CLASSES.forEach(c => {
    const parts = ['v1','v2','v3','v4','v5'].map(f => featureLikelihoods[c][f].toFixed(4)).join(' × ');
    s3 += `<div class="prob-chip ${fKey[c]}" style="width:100%;margin-bottom:8px">
      <strong>L(${c})</strong> = ${parts}<br>= <strong>${fmtP(likelihoodProducts[c])}</strong></div>`;
  });
  addStep(wrapper, 3, "Kalikan Semua Likelihood (Product Likelihood)", s3);

  // STEP 4
  let s4 = '<p class="formula-line">Rumus: Score(Kelas) = P(Kelas) × L(Kelas)</p>';
  CLASSES.forEach(c => {
    s4 += `<div class="prob-chip ${fKey[c]}" style="width:100%;margin-bottom:8px">
      <strong>Score(${c})</strong> = ${model.priors[c].toFixed(4)} × ${fmtP(likelihoodProducts[c])}<br>= <strong>${fmtP(scores[c])}</strong></div>`;
  });
  addStep(wrapper, 4, "Kalikan dengan Prior (Skor Posterior)", s4);

  // STEP 5
  const clsCss = { "Kompos":"k", "Daur Ulang":"d", "TPA":"t" };
  let s5 = '<p class="formula-line">Kelas Terpilih = argmax Score(Kelas)</p><div class="score-row">';
  CLASSES.forEach(c => {
    const isW = c === winner;
    s5 += `<div class="score-card ${clsCss[c]}${isW?' winner':''}">
      <div class="sc-name">${c}</div>
      <div class="sc-val">${fmtP(scores[c])}</div>
      ${isW?'<div class="winner-badge">★ TERPILIH</div>':''}
    </div>`;
  });
  s5 += '</div>';
  addStep(wrapper, 5, "Pilih Kelas dengan Skor Tertinggi", s5, true);
}

function addStep(wrapper, num, title, bodyHtml, openByDefault = false) {
  const box = document.createElement('div');
  box.className = 'step-box' + (openByDefault ? ' open' : '');
  box.style.animationDelay = (num * 0.05) + 's';
  box.innerHTML = `
    <div class="step-header" onclick="this.parentElement.classList.toggle('open')">
      <div class="step-num">${num}</div>
      <div class="step-title">${title}</div>
      <span class="step-chevron">▼</span>
    </div>
    <div class="step-body">${bodyHtml}</div>
  `;
  wrapper.appendChild(box);
}
