const catalogItems = [
  {
    id: 'peminjaman-buku',
    category: 'Layanan',
    topic: 'Peminjaman',
    title: 'Peminjaman buku',
    description: 'Lihat panduan peminjaman dan pengembalian koleksi.',
    keywords: 'peminjaman pengembalian buku layanan kartu mahasiswa denda jadwal panduan',
    details: [
      'Tunjukkan kartu mahasiswa aktif saat meminjam di meja layanan.',
      'Maksimal peminjaman 3 buku dengan masa pinjam 7 hari kerja.',
      'Jam layanan: Senin–Jumat pukul 08.00–16.00.'
    ],
    icon: `<svg class="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`
  },
  {
    id: 'buku-teknologi-web',
    category: 'Koleksi',
    topic: 'Rekomendasi buku',
    title: 'Buku teknologi web',
    description: 'Temukan referensi HTML, CSS, JavaScript, dan perancangan web.',
    keywords: 'buku teknologi web koleksi html css javascript perancangan ui ux frontend',
    details: [
      'Tersedia panduan dasar hingga lanjutan HTML5, CSS3, dan JavaScript modern.',
      'Mencakup referensi desain antarmuka responsif dan aksesibilitas web.',
      'Ajukan rekomendasi judul baru melalui Formulir Minat.'
    ],
    icon: `<svg class="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`
  },
  {
    id: 'referensi-digital',
    category: 'Digital',
    topic: 'Akses digital',
    title: 'Referensi digital',
    description: 'Dapatkan informasi akses e-book dan jurnal.',
    keywords: 'referensi digital e-book ebook jurnal akses online pdf artikel ilmiah',
    details: [
      'Akses koleksi e-book dan jurnal elektronik menggunakan akun kampus.',
      'Tersedia panduan pencarian literatur ilmiah secara daring.',
      'Konsultasi referensi dibuka Rabu–Jumat pukul 10.00–14.00.'
    ],
    icon: `<svg class="w-5 h-5 text-navy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`
  }
];

const state = {
  activeFilter: 'Semua',
  searchQuery: '',
  selectedItem: null,
  submissions: []
};

try {
  const saved = localStorage.getItem('perpustakaan_simulasi_riwayat');
  if (saved) state.submissions = JSON.parse(saved);
} catch (_) {}

const cardsGrid = document.getElementById('cardsGrid');
const emptyState = document.getElementById('emptyState');
const resultSummary = document.getElementById('resultSummary');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchInput = document.getElementById('searchInput');
const searchForm = document.getElementById('searchForm');
const filterButtons = document.querySelectorAll('.filter-btn');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCards() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = catalogItems.filter((item) => {
    const matchesCategory = state.activeFilter === 'Semua' || item.category === state.activeFilter;
    const haystack = `${item.title} ${item.category} ${item.description} ${item.keywords}`.toLowerCase();
    const matchesQuery = !q || haystack.includes(q);
    return matchesCategory && matchesQuery;
  });

  resultSummary.textContent = `Menampilkan ${filtered.length} dari ${catalogItems.length} informasi`;
  clearSearchBtn.classList.toggle('hidden', !q && state.activeFilter === 'Semua');

  if (filtered.length === 0) {
    cardsGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  const useTabletSpan = filtered.length === 3 && state.activeFilter === 'Semua' && !q;

  cardsGrid.innerHTML = filtered.map((item, idx) => {
    const spanClass = useTabletSpan && idx === 2 ? 'md:col-span-2 lg:col-span-1' : '';
    return `
      <article class="${spanClass} bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-3">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-badge-bg text-badge-text">
              ${escapeHtml(item.category)}
            </span>
            <span class="p-2 rounded-lg bg-slate-50 border border-slate-100">
              ${item.icon}
            </span>
          </div>
          <h3 class="mt-4 text-lg font-semibold text-slate-900 leading-snug">${escapeHtml(item.title)}</h3>
          <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">${escapeHtml(item.description)}</p>
        </div>
        <button
          type="button"
          data-detail-id="${escapeHtml(item.id)}"
          class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy-dark w-fit group"
        >
          <span>Selengkapnya</span>
          <span class="transition-transform group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
        </button>
      </article>
    `;
  }).join('');
}

function updateFilterButtons() {
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === state.activeFilter;
    btn.classList.toggle('bg-navy', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('border-navy', isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('text-slate-700', !isActive);
    btn.classList.toggle('border-slate-300', !isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function resetFilters() {
  state.activeFilter = 'Semua';
  state.searchQuery = '';
  searchInput.value = '';
  updateFilterButtons();
  renderCards();
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeFilter = btn.dataset.filter;
    updateFilterButtons();
    renderCards();
  });
});

searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderCards();
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  state.searchQuery = searchInput.value;
  renderCards();
  document.getElementById('katalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

clearSearchBtn.addEventListener('click', resetFilters);
document.getElementById('resetEmptyBtn').addEventListener('click', resetFilters);

// Modal Detail
const detailModal = document.getElementById('detailModal');
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalPoints = document.getElementById('modalPoints');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalAskBtn = document.getElementById('modalAskBtn');

function openDetailModal(id) {
  const item = catalogItems.find((i) => i.id === id);
  if (!item) return;
  state.selectedItem = item;
  modalBadge.textContent = item.category;
  modalTitle.textContent = item.title;
  modalDesc.textContent = item.description;
  modalPoints.innerHTML = item.details.map((d) => `
    <div class="flex items-start gap-2">
      <span class="mt-1.5 w-1.5 h-1.5 rounded-full bg-navy shrink-0"></span>
      <span>${escapeHtml(d)}</span>
    </div>
  `).join('');
  detailModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeDetailModal() {
  detailModal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

cardsGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-detail-id]');
  if (btn) openDetailModal(btn.dataset.detailId);
});

closeModalBtn.addEventListener('click', closeDetailModal);
detailModal.addEventListener('click', (e) => {
  if (e.target === detailModal) closeDetailModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !detailModal.classList.contains('hidden')) closeDetailModal();
});

modalAskBtn.addEventListener('click', () => {
  const topicSelect = document.getElementById('topik');
  if (state.selectedItem && topicSelect) {
    topicSelect.value = state.selectedItem.topic;
  }
  closeDetailModal();
  document.getElementById('kontak').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('nama').focus();
});

// Toast
const toast = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}

// Form Handling
const interestForm = document.getElementById('interestForm');
const formSuccess = document.getElementById('formSuccess');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');

function renderHistory() {
  if (state.submissions.length === 0) {
    historySection.classList.add('hidden');
    return;
  }
  historySection.classList.remove('hidden');
  historyCount.textContent = String(state.submissions.length);
  historyList.innerHTML = state.submissions.map((sub) => `
    <li class="p-3 rounded-xl bg-slate-50 border border-slate-200">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold text-slate-900">${escapeHtml(sub.nama)}</span>
        <span class="text-xs px-2 py-0.5 rounded-full bg-badge-bg text-badge-text font-medium">${escapeHtml(sub.topik)}</span>
      </div>
      <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(sub.email)} &bull; ${escapeHtml(sub.waktu)}</p>
      <p class="text-sm text-slate-700 mt-1.5">${escapeHtml(sub.pesan)}</p>
    </li>
  `).join('');
}

function setFieldError(field, message) {
  const errEl = document.getElementById(`err-${field}`);
  const inputEl = document.getElementById(field);
  if (message) {
    errEl.textContent = message;
    errEl.classList.remove('hidden');
    inputEl.classList.add('border-red-500');
  } else {
    errEl.textContent = '';
    errEl.classList.add('hidden');
    inputEl.classList.remove('border-red-500');
  }
}

interestForm.addEventListener('submit', (e) => {
  e.preventDefault();
  formSuccess.classList.add('hidden');

  const nama = document.getElementById('nama').value.trim();
  const email = document.getElementById('email').value.trim();
  const topik = document.getElementById('topik').value.trim();
  const pesan = document.getElementById('pesan').value.trim();

  let valid = true;
  if (!nama) {
    setFieldError('nama', 'Nama wajib diisi.');
    valid = false;
  } else setFieldError('nama', '');

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!email) {
    setFieldError('email', 'Email wajib diisi.');
    valid = false;
  } else if (!emailOk) {
    setFieldError('email', 'Format email belum valid.');
    valid = false;
  } else setFieldError('email', '');

  if (!topik) {
    setFieldError('topik', 'Pilih salah satu topik.');
    valid = false;
  } else setFieldError('topik', '');

  if (!pesan) {
    setFieldError('pesan', 'Pesan pertanyaan wajib diisi.');
    valid = false;
  } else setFieldError('pesan', '');

  if (!valid) return;

  const entry = {
    nama,
    email,
    topik,
    pesan,
    waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  };

  state.submissions.unshift(entry);
  if (state.submissions.length > 5) state.submissions = state.submissions.slice(0, 5);
  try {
    localStorage.setItem('perpustakaan_simulasi_riwayat', JSON.stringify(state.submissions));
  } catch (_) {}

  interestForm.reset();
  formSuccess.innerHTML = `<strong>Terima kasih, ${escapeHtml(nama)}.</strong> Pertanyaan mengenai <strong>${escapeHtml(topik)}</strong> telah dicatat (simulasi).`;
  formSuccess.classList.remove('hidden');
  renderHistory();
  showToast('Pertanyaan berhasil dikirim (simulasi).');
});

// Clear validation error on input
['nama', 'email', 'topik', 'pesan'].forEach((field) => {
  const el = document.getElementById(field);
  el.addEventListener('input', () => setFieldError(field, ''));
  el.addEventListener('change', () => setFieldError(field, ''));
});

// Mobile Menu
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const menuIconOpen = document.getElementById('menuIconOpen');
const menuIconClose = document.getElementById('menuIconClose');

function toggleMobileMenu(forceClose = false) {
  const isOpen = !mobileMenu.classList.contains('hidden');
  const shouldOpen = forceClose ? false : !isOpen;

  mobileMenu.classList.toggle('hidden', !shouldOpen);
  menuIconOpen.classList.toggle('hidden', shouldOpen);
  menuIconClose.classList.toggle('hidden', !shouldOpen);
  mobileMenuBtn.setAttribute('aria-expanded', String(shouldOpen));
}

mobileMenuBtn.addEventListener('click', () => toggleMobileMenu());

// Scrollspy / Active Navigation
const navLinks = document.querySelectorAll('.nav-link');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
const sections = document.querySelectorAll('section[id]');

function setActiveNav(id) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('text-navy', isActive);
    link.classList.toggle('border-navy', isActive);
    link.classList.toggle('border-transparent', !isActive);
  });

  mobileNavLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('text-navy', isActive);
    link.classList.toggle('bg-navy-light/60', isActive);
  });
}

mobileNavLinks.forEach((link) => {
  link.addEventListener('click', () => toggleMobileMenu(true));
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );
  sections.forEach((sec) => observer.observe(sec));
}

// Inisialisasi awal
updateFilterButtons();
renderCards();
renderHistory();
