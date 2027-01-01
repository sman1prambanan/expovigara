    /* ==========================================
       WEB AUDIO API SOUND EFFECTS (RINGAN)
    ========================================== */
    let soundEnabled = true;
    let audioCtx = null;

    function escapeHtml(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function safeColor(value, fallback) {
      return /^#[0-9a-f]{3,8}$/i.test(String(value || '')) ? value : fallback;
    }

    function safeLink(value, fallback) {
      const link = String(value || '').trim();
      if (/^(https?:\/\/|\/|\.\/|\.\.\/|#)/i.test(link) && !/^javascript:/i.test(link)) return link;
      return fallback;
    }

    function getAudioContext() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    }

    function playTone(freq, duration = 0.08, type = 'sine', vol = 0.06, delay = 0) {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
        osc.connect(gain);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      } catch (e) {}
    }

    function playClick() {
      playTone(540, 0.055, 'sine', 0.045);
    }

    function playSuccess() {
      playTone(523.25, 0.1, 'triangle', 0.07, 0);
      playTone(659.25, 0.1, 'triangle', 0.07, 0.08);
      playTone(783.99, 0.18, 'triangle', 0.08, 0.16);
    }

    function playWrong() {
      playTone(230, 0.14, 'sawtooth', 0.04, 0);
      playTone(190, 0.18, 'sawtooth', 0.04, 0.1);
    }

    function toggleSound() {
      soundEnabled = !soundEnabled;
      const btn = document.getElementById('sound-toggle');
      const icon = document.getElementById('sound-icon');
      btn.classList.toggle('muted', !soundEnabled);
      btn.title = soundEnabled ? 'Suara Efek Aktif' : 'Suara Efek Dimatikan';

      if (soundEnabled) {
        icon.innerHTML = `
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        `;
        playClick();
      } else {
        icon.innerHTML = `
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <line x1="23" y1="9" x2="17" y2="15"></line>
          <line x1="17" y1="9" x2="23" y2="15"></line>
        `;
      }
    }

    /* ==========================================
       CONFETTI EFFECT (CANVAS)
    ========================================== */
    const confettiCanvas = document.getElementById('confetti-canvas');
    const cCtx = confettiCanvas.getContext('2d');
    let confettiParticles = [];
    let confettiAnimId = null;

    function resizeConfetti() {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeConfetti);
    resizeConfetti();

    function launchConfetti() {
      const colors = ['#6d28d9', '#4c1d95', '#f59e0b', '#10b981', '#ec4899', '#3b82f6'];
      for (let i = 0; i < 85; i++) {
        confettiParticles.push({
          x: window.innerWidth * (0.2 + Math.random() * 0.6),
          y: window.innerHeight * 0.35,
          vx: (Math.random() - 0.5) * 11,
          vy: -Math.random() * 10 - 3,
          size: Math.random() * 7 + 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 12,
          life: 110
        });
      }
      if (!confettiAnimId) animateConfetti();
    }

    function animateConfetti() {
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        p.life--;

        cCtx.save();
        cCtx.translate(p.x, p.y);
        cCtx.rotate((p.rot * Math.PI) / 180);
        cCtx.fillStyle = p.color;
        cCtx.globalAlpha = Math.max(0, p.life / 110);
        cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        cCtx.restore();
      });

      confettiParticles = confettiParticles.filter(p => p.life > 0);
      if (confettiParticles.length > 0) {
        confettiAnimId = requestAnimationFrame(animateConfetti);
      } else {
        confettiAnimId = null;
      }
    }

    /* ==========================================
       NAVIGASI HALAMAN
    ========================================== */
    function showView(viewId) {
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

      const target = document.getElementById('view-' + viewId);
      const nav = document.getElementById('nav-' + viewId);
      if (target) target.classList.add('active');
      if (nav) nav.classList.add('active');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ==========================================
       FUN FACT BERANDA
    ========================================== */
    let funFacts = [
      'Film animasi layar lebar "Battle of Surabaya" diproduksi oleh MSV Pictures yang lahir dari ekosistem kreatif AMIKOM Yogyakarta dan meraih puluhan penghargaan internasional!',
      'AMIKOM Yogyakarta memiliki bioskop sendiri di dalam kampus bernama AMIKOM Cinema yang dipakai untuk pemutaran karya mahasiswa hingga pemutaran film nasional.',
      'Sebelum kuliah dimulai, mahasiswa baru AMIKOM wajib mengikuti PSU (Pelatihan Super Unggul) yang melatih kepercayaan diri, komunikasi, dan goal setting.',
      'Universitas AMIKOM Yogyakarta dijuluki "Kampus Ungu" karena deretan gedung ikoniknya yang didominasi warna ungu serta atmosfer technopreneurship yang kental.',
      'Di area kampus terpadu Condongcatur terdapat inkubator bisnis AMIKOM Business Park (ABP) yang membantu startup rintisan mahasiswa berkembang ke industri.'
    ];
    let factIdx = 0;

    function nextFunFact() {
      playClick();
      factIdx = (factIdx + 1) % funFacts.length;
      const el = document.getElementById('funfact-text');
      el.classList.add('fade');
      setTimeout(() => {
        el.textContent = funFacts[factIdx];
        el.classList.remove('fade');
      }, 180);
    }

    /* ==========================================
       AMIKOM TOUR (DATA, ILUSTRASI SVG, VISIT TRACKER)
    ========================================== */
    let tourData = [
      {
        id: 1,
        cat: 'gedung',
        catLabel: 'Gedung Kuliah',
        title: 'Gedung Unit 1 – 5',
        summary: 'Kompleks gedung ungu ikonik yang menjadi pusat perkuliahan utama serta layanan administrasi akademik (DAAK).',
        area: 'Sisi Barat & Tengah Kampus Utama (Lantai 1 – 4)',
        hours: 'Senin – Sabtu, 07.00 – 21.00 WIB',
        facilities: 'Ruang kelas ber-AC, loket layanan DAAK, ruang dosen, dan lorong diskusi mahasiswa.',
        tips: 'Kalau mau urus KRS atau surat menyurat di DAAK Unit 1, datanglah pagi sebelum jam 09.30 biar antreannya masih lengang!',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <rect x="24" y="24" width="52" height="58" rx="6" fill="#6d28d9"/>
          <rect x="82" y="16" width="54" height="66" rx="6" fill="#4c1d95"/>
          <rect x="34" y="34" width="10" height="10" rx="2" fill="#ddd6fe"/>
          <rect x="52" y="34" width="10" height="10" rx="2" fill="#ddd6fe"/>
          <rect x="34" y="50" width="10" height="10" rx="2" fill="#fde68a"/>
          <rect x="52" y="50" width="10" height="10" rx="2" fill="#ddd6fe"/>
          <rect x="94" y="28" width="11" height="11" rx="2" fill="#fde68a"/>
          <rect x="113" y="28" width="11" height="11" rx="2" fill="#ddd6fe"/>
          <rect x="94" y="45" width="11" height="11" rx="2" fill="#ddd6fe"/>
          <rect x="113" y="45" width="11" height="11" rx="2" fill="#ddd6fe"/>
          <rect x="103" y="64" width="14" height="18" rx="2" fill="#f59e0b"/>
        </svg>`
      },
      {
        id: 2,
        cat: 'gedung',
        catLabel: 'Gedung Kuliah',
        title: 'Menara Kembar Unit 6 & 7',
        summary: 'Gedung bertingkat modern untuk kelas teori, auditorium Citra, dan ruang seminar berskala besar.',
        area: 'Sisi Timur Kampus Utama (Lantai 1 – 7)',
        hours: 'Senin – Sabtu, 07.30 – 21.00 WIB',
        facilities: 'Ruang kuliah multimedia, Citra Auditorium / BSC, lift gedung, dan ruang inkubasi bisnis.',
        tips: 'Naik ke lantai atas Unit 6 atau 7 pas sore hari pemandangannya cakep banget, kelihatan suasana Sleman dan Gunung Merapi kalau cuaca cerah!',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <rect x="36" y="12" width="38" height="72" rx="6" fill="#4c1d95"/>
          <rect x="86" y="12" width="38" height="72" rx="6" fill="#6d28d9"/>
          <rect x="74" y="40" width="12" height="16" fill="#f59e0b"/>
          <rect x="44" y="22" width="8" height="8" rx="1.5" fill="#ede9fe"/>
          <rect x="58" y="22" width="8" height="8" rx="1.5" fill="#fde68a"/>
          <rect x="44" y="36" width="8" height="8" rx="1.5" fill="#ede9fe"/>
          <rect x="58" y="36" width="8" height="8" rx="1.5" fill="#ede9fe"/>
          <rect x="94" y="22" width="8" height="8" rx="1.5" fill="#fde68a"/>
          <rect x="108" y="22" width="8" height="8" rx="1.5" fill="#ede9fe"/>
          <rect x="94" y="36" width="8" height="8" rx="1.5" fill="#ede9fe"/>
          <rect x="108" y="36" width="8" height="8" rx="1.5" fill="#ede9fe"/>
        </svg>`
      },
      {
        id: 3,
        cat: 'kreatif',
        catLabel: 'Kreatif & Lab',
        title: 'AMIKOM Cinema & Studio Animasi MSV',
        summary: 'Bioskop mini berstandar industri di dalam kampus serta studio produksi film animasi kebanggaan AMIKOM.',
        area: 'Basement Unit 6 & Gedung Studio Kreatif',
        hours: 'Sesuai jadwal pemutaran & produksi (08.00 – 17.00 WIB)',
        facilities: 'Layar lebar & tata suara Dolby, ruang rendering 3D, studio dubbing, dan ruang produksi animasi.',
        tips: 'Sering-sering cek info BEM atau HMJ karena AMIKOM Cinema kerap dipakai buat nonton bareng karya film indie mahasiswa dan bedah film gratis!',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <rect x="30" y="24" width="100" height="54" rx="10" fill="#4c1d95"/>
          <circle cx="58" cy="22" r="12" fill="#f59e0b"/>
          <circle cx="92" cy="22" r="12" fill="#f59e0b"/>
          <polygon points="72,42 72,62 90,52" fill="#ffffff"/>
          <rect x="40" y="68" width="80" height="4" rx="2" fill="#a78bfa"/>
        </svg>`
      },
      {
        id: 4,
        cat: 'kreatif',
        catLabel: 'Kreatif & Lab',
        title: 'Lab Komputer, Jaringan & IoT',
        summary: 'Pusat praktikum ngoding, konfigurasi jaringan Cisco, cyber security, hingga perakitan perangkat IoT.',
        area: 'Gedung Resource Center (Lantai 2 – 4)',
        hours: 'Senin – Sabtu, 07.30 – 20.30 WIB',
        facilities: 'PC spesifikasi tinggi, perangkat router/switch jaringan, kit mikrokontroler IoT, dan internet cepat.',
        tips: 'Bawa jaket tipis saat jadwal praktikum di lab komputer karena AC di ruangan lab biasanya dingin banget.',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <rect x="38" y="18" width="84" height="50" rx="8" fill="#4c1d95"/>
          <rect x="45" y="25" width="70" height="36" rx="4" fill="#1e1b2e"/>
          <path d="M56 38 L66 44 L56 50" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="72" y1="50" x2="90" y2="50" stroke="#a78bfa" stroke-width="3" stroke-linecap="round"/>
          <rect x="70" y="68" width="20" height="8" fill="#6d28d9"/>
          <rect x="54" y="76" width="52" height="6" rx="3" fill="#4c1d95"/>
        </svg>`
      },
      {
        id: 5,
        cat: 'fasilitas',
        catLabel: 'Fasilitas & Tongkrongan',
        title: 'Resource Center & Perpustakaan',
        summary: 'Ruang baca tenang dengan koleksi buku IT & desain lengkap, jurnal digital, serta area diskusi kelompok.',
        area: 'Gedung Resource Center Lantai 1 & Unit 6',
        hours: 'Senin – Sabtu, 08.00 – 19.30 WIB',
        facilities: 'Koleksi buku referensi, akses e-journal, bilik diskusi, colokan listrik di tiap meja, dan Wi-Fi kencang.',
        tips: 'Spot paling nyaman buat nugas atau nyusun skripsi di jam-jam nanggung antar kuliah karena suasananya adem dan tenang.',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <rect x="34" y="24" width="24" height="54" rx="4" fill="#6d28d9"/>
          <rect x="62" y="18" width="24" height="60" rx="4" fill="#4c1d95"/>
          <rect x="90" y="28" width="24" height="50" rx="4" fill="#f59e0b"/>
          <line x1="38" y1="36" x2="54" y2="36" stroke="#ede9fe" stroke-width="2.5"/>
          <line x1="66" y1="30" x2="82" y2="30" stroke="#fde68a" stroke-width="2.5"/>
          <line x1="94" y1="40" x2="110" y2="40" stroke="#ffffff" stroke-width="2.5"/>
        </svg>`
      },
      {
        id: 6,
        cat: 'fasilitas',
        catLabel: 'Fasilitas & Tongkrongan',
        title: 'Student Lounge, Kantin & Masjid Al-Ikhlash',
        summary: 'Pusat kuliner ramah kantong mahasiswa di basement, area nongkrong organisasi, serta masjid kampus yang luas.',
        area: 'Basement Unit 1–5 & Sisi Selatan Kampus',
        hours: '04.00 – 22.00 WIB (Kantin 07.00 – 18.00 WIB)',
        facilities: 'Aneka stan makanan, gazebo & kursi diskusi, Masjid Al-Ikhlash 2 lantai, dan area parkir luas.',
        tips: 'Jam 12.00 – 13.00 kantin basement biasanya ramai maksimal. Kalau mau makan santai tanpa antre panjang, geser sedikit ke jam 11.30 atau 13.15!',
        svg: `<svg width="160" height="96" viewBox="0 0 160 96" fill="none">
          <path d="M52 44 C52 24, 108 24, 108 44 Z" fill="#6d28d9"/>
          <rect x="78" y="14" width="4" height="12" fill="#f59e0b"/>
          <circle cx="80" cy="13" r="4" fill="#f59e0b"/>
          <rect x="42" y="44" width="76" height="36" rx="6" fill="#4c1d95"/>
          <path d="M72 80 V62 A8 8 0 0 1 88 62 V80 Z" fill="#fde68a"/>
        </svg>`
      }
    ];

    let visitedSpots = new Set();
    let currentTourFilter = 'all';
    let activeModalSpotId = null;

    function updateVisitProgress() {
      const count = visitedSpots.size;
      document.getElementById('visit-count-text').textContent = `${count}/${tourData.length} Spot Dikunjungi`;
      document.getElementById('visit-progress-fill').style.width = `${(count / tourData.length) * 100}%`;
    }

    function renderTour(cat = 'all') {
      currentTourFilter = cat;
      const list = document.getElementById('tour-list');
      const items = cat === 'all' ? tourData : tourData.filter(t => t.cat === cat);

      list.innerHTML = items.map(item => {
        const isVisited = visitedSpots.has(item.id);
        return `
          <div class="tour-card ${isVisited ? 'visited' : ''}" onclick="openTourModal(${item.id})">
            <div class="tour-art">
              ${isVisited ? '<span class="visited-stamp">✓ Sudah Dikunjungi</span>' : ''}
              ${item.svg}
            </div>
            <div class="tour-body">
              <div>
                <span class="tag">${escapeHtml(item.catLabel)}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.summary)}</p>
              </div>
              <div>
                <button class="btn btn-outline" type="button" style="width:100%;">Lihat Detail &amp; Tips</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    function filterTour(cat) {
      playClick();
      document.querySelectorAll('#tour-filters .pill-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === cat);
      });
      renderTour(cat);
    }

    function openTourModal(id) {
      playClick();
      const item = tourData.find(d => d.id === id);
      if (!item) return;
      activeModalSpotId = id;

      document.getElementById('modal-tag').textContent = item.catLabel;
      document.getElementById('modal-title').textContent = item.title;
      document.getElementById('modal-desc').textContent = item.summary;
      document.getElementById('modal-area').textContent = item.area;
      document.getElementById('modal-hours').textContent = item.hours;
      document.getElementById('modal-facilities').textContent = item.facilities;
      document.getElementById('modal-tips').textContent = item.tips;

      const visitBtn = document.getElementById('modal-visit-btn');
      if (visitedSpots.has(id)) {
        visitBtn.textContent = '✓ Sudah Tercatat Dikunjungi';
        visitBtn.className = 'btn btn-outline';
      } else {
        visitBtn.textContent = '🏅 Tandai Sudah Dikunjungi';
        visitBtn.className = 'btn btn-amber';
      }

      document.getElementById('tour-modal').classList.add('open');
    }

    function toggleVisitCurrent() {
      if (!activeModalSpotId) return;
      const wasAllVisited = visitedSpots.size === tourData.length;

      if (visitedSpots.has(activeModalSpotId)) {
        visitedSpots.delete(activeModalSpotId);
        playClick();
      } else {
        visitedSpots.add(activeModalSpotId);
        playSuccess();
        if (!wasAllVisited && visitedSpots.size === tourData.length) {
          launchConfetti();
        }
      }

      updateVisitProgress();
      renderTour(currentTourFilter);
      openTourModal(activeModalSpotId);
    }

    function closeTourModal() {
      document.getElementById('tour-modal').classList.remove('open');
    }

    function showComingSoon() {
      playClick();
      document.getElementById('coming-soon-modal').classList.add('open');
    }

    function closeComingSoon() {
      document.getElementById('coming-soon-modal').classList.remove('open');
    }

    /* ==========================================
       PEMINATAN & TES MINAT 4 PERTANYAAN
    ========================================== */
    let peminatanData = [
      {
        id: 'if',
        icon: '💻',
        iconBg: '#ede9fe',
        badge: 'Software & AI',
        title: 'Informatika',
        desc: 'Fokus pada rekayasa perangkat lunak modern, pengembangan aplikasi web/mobile, serta kecerdasan buatan (AI).',
        fitFor: 'Suka ngoding, logika pemrograman, dan membangun produk aplikasi digital dari nol.',
        courses: ['Pemrograman Web & Mobile', 'Machine Learning & AI', 'Arsitektur Perangkat Lunak'],
        careers: 'Software Engineer, Full-Stack Developer, AI Engineer'
      },
      {
        id: 'tk',
        icon: '🔌',
        iconBg: '#fef3c7',
        badge: 'IoT & Jaringan',
        title: 'Teknik Komputer',
        desc: 'Mempelajari sistem tertanam (embedded system), perangkat Internet of Things (IoT), robotika, dan jaringan komputer.',
        fitFor: 'Senang ngoprek hardware, sensor elektronik, mikrokontroler, dan infrastruktur jaringan.',
        courses: ['Mikrokontroler & Sensor IoT', 'Jaringan Komputer Lanjut', 'Sistem Tertanam & Robotika'],
        careers: 'IoT Engineer, Network Architect, Embedded System Developer'
      },
      {
        id: 'si',
        icon: '📱',
        iconBg: '#e0f2fe',
        badge: 'UI/UX & Bisnis Digital',
        title: 'Sistem Informasi',
        desc: 'Menjembatani teknologi informasi dengan kebutuhan bisnis, perancangan UI/UX, analisis data, dan manajemen produk.',
        fitFor: 'Tertarik merancang pengalaman pengguna (UI/UX), startup digital, dan analisis sistem bisnis.',
        courses: ['Desain UI/UX & Prototyping', 'Analisis & Perancangan Sistem', 'E-Business & Digital Startup'],
        careers: 'UI/UX Designer, Product Manager, System & Business Analyst'
      },
      {
        id: 'ik',
        icon: '🎙️',
        iconBg: '#fce7f3',
        badge: 'Broadcasting & PR',
        title: 'Ilmu Komunikasi',
        desc: 'Mengasah kemampuan public speaking, produksi konten penyiaran, jurnalistik kreatif, dan strategi komunikasi digital.',
        fitFor: 'Komunikatif, percaya diri tampil di depan kamera, dan suka membuat konten media kreatif.',
        courses: ['Broadcasting & Produksi TV/Radio', 'Public Relations Digital', 'Sinematografi & New Media'],
        careers: 'Creative Producer, Public Relations Specialist, Content Strategist'
      },
      {
        id: 'dkv',
        icon: '🎨',
        iconBg: '#ffedd5',
        badge: 'Ilustrasi, 3D & Film',
        title: 'DKV & Animasi',
        desc: 'Konsentrasi kreatif unggulan AMIKOM untuk desain komunikasi visual, ilustrasi digital, pemodelan 3D, dan animasi.',
        fitFor: 'Hobi menggambar, desain grafis, storytelling visual, dan bercita-cita kerja di industri film/animasi.',
        courses: ['3D Modeling & Animasi Karakter', 'Desain Identitas Visual', 'Storyboarding & Visual Effects'],
        careers: '3D Animator, Visual Designer, Art Director, Illustrator'
      },
      {
        id: 'ti',
        icon: '🛡️',
        iconBg: '#dcfce7',
        badge: 'Cyber Security & Cloud',
        title: 'Teknologi Informasi',
        desc: 'Berfokus pada keamanan siber, pertahanan jaringan, administrasi server cloud, serta tata kelola infrastruktur IT.',
        fitFor: 'Penasaran dengan cara kerja pertahanan siber, ethical hacking, dan manajemen server skala besar.',
        courses: ['Cyber Security & Ethical Hacking', 'Cloud Computing Infrastructure', 'Forensik Digital & Keamanan Data'],
        careers: 'Cyber Security Analyst, Cloud Engineer, DevSecOps Specialist'
      }
    ];

    function renderPeminatan(highlightId = null) {
      const container = document.getElementById('peminatan-list');
      container.innerHTML = peminatanData.map(item => `
        <div class="prodi-card ${highlightId === item.id ? 'highlighted' : ''}" id="prodi-${item.id}">
          <div>
            <div class="prodi-head">
              <div class="prodi-icon" style="background:${safeColor(item.iconBg, '#ede9fe')};">${escapeHtml(item.icon)}</div>
                <span class="tag tag-amber" style="margin-bottom:0;">${escapeHtml(item.badge)}</span>
            </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p class="prodi-desc">${escapeHtml(item.desc)}</p>
            <div class="fit-box">
                <strong>Cocok buat kamu yang:</strong> ${escapeHtml(item.fitFor)}
            </div>
            <strong style="display:block; font-size:12.5px; color:var(--text-main); margin-bottom:5px;">Contoh Mata Kuliah Seru:</strong>
            <ul class="sub-list">
                ${item.courses.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
          <div class="career-box">
            <strong>Prospek Karier:</strong>
              ${escapeHtml(item.careers)}
          </div>
        </div>
      `).join('');
    }

    let interestQuestions = [
      {
        q: '1. Kalau dikasih proyek bebas selama seminggu, kamu paling semangat bikin apa?',
        options: [
          { text: 'Aplikasi web atau fitur AI pintar yang membantu aktivitas harian', score: { if: 2, si: 1 } },
          { text: 'Desain antarmuka aplikasi yang estetik atau konsep bisnis digital', score: { si: 2, dkv: 1 } },
          { text: 'Video pendek, poster kampanye kreatif, atau animasi 3D keren', score: { dkv: 2, ik: 2 } },
          { text: 'Alat pintar berbasis sensor IoT atau simulasi keamanan server', score: { tk: 2, ti: 2 } }
        ]
      },
      {
        q: '2. Bagian mana yang paling bikin kamu betah berjam-jam di depan layar atau meja kerja?',
        options: [
          { text: 'Menulis kode program dan memecahkan bug logika', score: { if: 2, ti: 1 } },
          { text: 'Menggambar ilustrasi, editing video, atau menyusun naskah cerita', score: { dkv: 2, ik: 1 } },
          { text: 'Mengatur alur pengguna (user flow), riset pasar, dan presentasi ide', score: { si: 2, ik: 1 } },
          { text: 'Mengulik konfigurasi jaringan, server cloud, atau merakit rangkaian kabel', score: { ti: 2, tk: 2 } }
        ]
      },
      {
        q: '3. Dalam sebuah tim lomba kampus, teman-temanmu biasanya mengandalkanmu untuk...',
        options: [
          { text: 'Jadi eksekutor teknis utama yang bikin sistemnya jalan mulus', score: { if: 2, tk: 1 } },
          { text: 'Jadi juru bicara presentasi dan membangun komunikasi dengan juri', score: { ik: 2, si: 1 } },
          { text: 'Mendesain tampilan visual, pitch deck, dan aset kreatif tim', score: { dkv: 2, si: 1 } },
          { text: 'Memastikan server aman, data terlindungi, dan perangkat siap pakai', score: { ti: 2, tk: 1 } }
        ]
      },
      {
        q: '4. Suasana karier masa depan mana yang paling kamu impikan?',
        options: [
          { text: 'Tech company atau startup membangun software & kecerdasan buatan', score: { if: 2, si: 1 } },
          { text: 'Studio animasi, agensi kreatif, atau stasiun media penyiaran', score: { dkv: 2, ik: 2 } },
          { text: 'Perusahaan teknologi merancang produk digital & pengalaman pengguna', score: { si: 2, if: 1 } },
          { text: 'Pusat keamanan siber (SOC), cloud infrastructure, atau industri otomasi IoT', score: { ti: 2, tk: 2 } }
        ]
      }
    ];

    const personaTitles = {
      if: 'The Creative Code Builder 💻',
      tk: 'The Hardware & IoT Tinkerer 🔌',
      si: 'The Digital Product Strategist 📱',
      ik: 'The Charismatic Storyteller 🎙️',
      dkv: 'The Visual & Motion Creator 🎨',
      ti: 'The Cyber & Cloud Guardian 🛡️'
    };

    let iqStep = 0;
    let iqScores = { if: 0, tk: 0, si: 0, ik: 0, dkv: 0, ti: 0 };

    function renderInterestQuiz() {
      const body = document.getElementById('iq-body');
      const stepLabel = document.getElementById('iq-step-label');
      const prog = document.getElementById('iq-progress');

      if (iqStep >= interestQuestions.length) {
        stepLabel.textContent = 'Hasil Analisis Minat';
        prog.style.width = '100%';

        let bestId = 'if';
        let bestVal = -1;
        for (const [k, v] of Object.entries(iqScores)) {
          if (v > bestVal) {
            bestVal = v;
            bestId = k;
          }
        }

        const prodi = peminatanData.find(p => p.id === bestId);
        renderPeminatan(bestId);

        body.innerHTML = `
          <div class="persona-result">
            <span class="tag tag-amber">✨ Karakter Kamu: ${personaTitles[bestId]}</span>
            <h3 style="font-size:21px; color:var(--purple-deep); margin-bottom:6px;">Rekomendasi Utama: ${escapeHtml(prodi.title)} (${escapeHtml(prodi.badge)})</h3>
            <p style="font-size:14px; color:var(--text-main); margin-bottom:14px;">
              ${escapeHtml(prodi.desc)} Bidang ini cocok buat kamu yang ${escapeHtml(prodi.fitFor.toLowerCase())}
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button class="btn btn-primary" onclick="scrollToProdi('${escapeHtml(bestId)}')">Lihat Kartu ${escapeHtml(prodi.title)} &uarr;</button>
              <button class="btn btn-outline" onclick="resetInterestQuiz()">Ulangi Tes Minat</button>
            </div>
          </div>
        `;
        return;
      }

      stepLabel.textContent = `Pertanyaan ${iqStep + 1} / ${interestQuestions.length}`;
      prog.style.width = `${((iqStep + 1) / interestQuestions.length) * 100}%`;

      const current = interestQuestions[iqStep];
      const letters = ['A', 'B', 'C', 'D'];

      body.innerHTML = `
        <h3 style="font-size:16.5px; color:var(--text-main);">${escapeHtml(current.q)}</h3>
        <div class="q-card-grid">
          ${current.options.map((opt, i) => `
            <button class="choice-card" onclick="answerInterest(${i})">
              <span class="choice-badge">${letters[i]}</span>
              <span>${escapeHtml(opt.text)}</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    function answerInterest(optIndex) {
      playClick();
      const chosen = interestQuestions[iqStep].options[optIndex];
      for (const [k, pts] of Object.entries(chosen.score)) {
        iqScores[k] += pts;
      }
      iqStep++;
      if (iqStep === interestQuestions.length) {
        playSuccess();
        launchConfetti();
      }
      renderInterestQuiz();
    }

    function scrollToProdi(id) {
      playClick();
      const el = document.getElementById('prodi-' + id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function resetInterestQuiz() {
      playClick();
      iqStep = 0;
      iqScores = { if: 0, tk: 0, si: 0, ik: 0, dkv: 0, ti: 0 };
      renderPeminatan(null);
      renderInterestQuiz();
    }

    /* ==========================================
       GAMES: TAB SWITCHER
    ========================================== */
    function switchGameTab(tab) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('tab-' + tab).classList.add('active');
      document.getElementById('panel-' + tab).classList.add('active');
    }

    /* ==========================================
       GAME 1: KUIS ANAK AMIKOM (8 SOAL + STREAK)
    ========================================== */
    let triviaQuestions = [
      {
        q: '1. Di daerah mana lokasi kampus terpadu Universitas AMIKOM Yogyakarta berada?',
        options: ['Condongcatur, Depok, Sleman', 'Prawirotaman, Kota Yogyakarta', 'Kasihan, Bantul', 'Kaliurang Atas, Pakem'],
        answer: 0,
        info: 'Kampus utama AMIKOM Yogyakarta berlokasi di Jl. Ring Road Utara, Condongcatur, Depok, Sleman.'
      },
      {
        q: '2. Apa judul film animasi layar lebar karya MSV Pictures (studio animasi AMIKOM) yang mendunia?',
        options: ['Si Juki The Movie', 'Battle of Surabaya', 'Jumbo', 'Nussa'],
        answer: 1,
        info: 'Battle of Surabaya (2015) diproduksi di ekosistem kreatif AMIKOM Yogyakarta dan meraih berbagai penghargaan internasional.'
      },
      {
        q: '3. Warna apa yang menjadi ciri khas gedung-gedung kampus AMIKOM hingga dijuluki nama warna tersebut?',
        options: ['Kampus Biru', 'Kampus Hijau', 'Kampus Ungu', 'Kampus Oranye'],
        answer: 2,
        info: 'AMIKOM sangat identik dengan julukan "Kampus Ungu" karena warna ungu royal pada identitas dan bangunannya.'
      },
      {
        q: '4. Pelatihan pengembangan diri wajib bagi mahasiswa baru AMIKOM sebelum kuliah dimulai disebut...',
        options: ['OSPEK Malam', 'PSU (Pelatihan Super Unggul)', 'KKN Mandiri', 'Seminar Nasional'],
        answer: 1,
        info: 'PSU (Pelatihan Super Unggul) melatih kepercayaan diri, komunikasi positif, dan perencanaan target kuliah mahasiswa baru.'
      },
      {
        q: '5. Unit layanan di Gedung Unit 1 yang mengurus KRS, jadwal kuliah, dan administrasi akademik adalah...',
        options: ['DAAK', 'Biro Sarpras', 'Kantin Basement', 'AMIKOM Cinema'],
        answer: 0,
        info: 'DAAK (Direktorat Administrasi Akademik dan Kemahasiswaan) melayani administrasi perkuliahan mahasiswa.'
      },
      {
        q: '6. Bioskop mini yang berada di dalam lingkungan kampus AMIKOM Yogyakarta bernama...',
        options: ['Sleman XXI', 'AMIKOM Cinema', 'Ungu Theater', 'Jogja Studio'],
        answer: 1,
        info: 'AMIKOM Cinema digunakan untuk pemutaran film, apresiasi karya multimedia mahasiswa, hingga seminar.'
      },
      {
        q: '7. Nama masjid utama yang berada di sisi selatan lingkungan kampus AMIKOM adalah...',
        options: ['Masjid Syuhada', 'Masjid Al-Ikhlash', 'Masjid Kampus UGM', 'Masjid Gedhe'],
        answer: 1,
        info: 'Masjid Al-Ikhlash AMIKOM merupakan pusat kegiatan ibadah dan kajian keislaman di lingkungan kampus.'
      },
      {
        q: '8. Semangat kewirausahaan berbasis teknologi yang diusung oleh AMIKOM Yogyakarta dikenal dengan istilah...',
        options: ['Agripreneurship', 'Technopreneurship & Creative Economy', 'Ecotourism', 'Heavy Manufacturing'],
        answer: 1,
        info: 'AMIKOM dikenal kuat dalam mencetak lulusan berjiwa technopreneur dan pelaku industri ekonomi kreatif.'
      }
    ];

    let qIdx = 0;
    let qScore = 0;
    let qStreak = 0;
    let qBestStreak = 0;
    let qLocked = false;

    function renderTrivia() {
      const box = document.getElementById('trivia-content');
      if (qIdx >= triviaQuestions.length) {
        if (qScore >= 5) {
          playSuccess();
          launchConfetti();
        }
        box.innerHTML = `
          <div style="text-align:center; padding:18px 0;">
            <span class="tag tag-amber">🎉 Kuis Selesai</span>
            <h2 style="font-size:24px; margin:8px 0;">Skor Kamu: ${qScore} / ${triviaQuestions.length}</h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:6px;">
              Streak Tertinggi: <strong>🔥 ${qBestStreak} jawaban beruntun</strong>
            </p>
            <p style="font-size:14.5px; color:var(--text-main); max-width:480px; margin:0 auto 20px;">
              ${qScore >= 7 ? 'Luar biasa! Kamu sudah layak menyandang gelar Anak AMIKOM Sejati!' : qScore >= 5 ? 'Keren! Wawasanmu tentang Kampus Ungu sudah mantap.' : 'Lumayan! Coba keliling di menu Amikom Tour dulu biar makin hafal.'}
            </p>
            <button class="btn btn-primary" onclick="restartTrivia()">Main Kuis Lagi</button>
          </div>
        `;
        return;
      }

      qLocked = false;
      const item = triviaQuestions[qIdx];
      box.innerHTML = `
        <div class="quiz-topbar">
          <span>Soal <strong>${qIdx + 1}</strong> dari ${triviaQuestions.length}</span>
          <div style="display:flex; gap:10px; align-items:center;">
            <span class="streak-pill">🔥 Streak: ${qStreak}</span>
            <span>Skor: <strong>${qScore}</strong></span>
          </div>
        </div>
        <div class="quiz-q-title">${escapeHtml(item.q)}</div>
        <div class="quiz-options-list">
          ${item.options.map((opt, idx) => `
            <button class="option-btn" id="q-opt-${idx}" onclick="pickTrivia(${idx})">${escapeHtml(opt)}</button>
          `).join('')}
        </div>
        <div class="explanation-box" id="q-exp"></div>
        <div style="margin-top:16px; text-align:right;">
          <button class="btn btn-primary" id="q-next" style="display:none;" onclick="nextTrivia()">
            ${qIdx === triviaQuestions.length - 1 ? 'Lihat Hasil Akhir' : 'Lanjut Soal Berikutnya &rarr;'}
          </button>
        </div>
      `;
    }

    function pickTrivia(idx) {
      if (qLocked) return;
      qLocked = true;

      const item = triviaQuestions[qIdx];
      document.querySelectorAll('.option-btn').forEach(b => (b.disabled = true));

      if (idx === item.answer) {
        qScore++;
        qStreak++;
        if (qStreak > qBestStreak) qBestStreak = qStreak;
        document.getElementById('q-opt-' + idx).classList.add('correct');
        playSuccess();
      } else {
        qStreak = 0;
        document.getElementById('q-opt-' + idx).classList.add('wrong');
        document.getElementById('q-opt-' + item.answer).classList.add('correct');
        playWrong();
      }

      const exp = document.getElementById('q-exp');
      exp.style.display = 'block';
      exp.textContent = '💡 ' + item.info;
      document.getElementById('q-next').style.display = 'inline-flex';
    }

    function nextTrivia() {
      playClick();
      qIdx++;
      renderTrivia();
    }

    function restartTrivia() {
      playClick();
      qIdx = 0;
      qScore = 0;
      qStreak = 0;
      qBestStreak = 0;
      renderTrivia();
    }

    /* ==========================================
       GAME 2: MEMORY CARD KAMPUS & IT (3D FLIP)
    ========================================== */
    let allMemoryPairs = [
      { id: 'cinema', emoji: '🎬', label: 'Cinema' },
      { id: 'code', emoji: '💻', label: 'Ngoding' },
      { id: 'wifi', emoji: '📶', label: 'Wi-Fi' },
      { id: 'iot', emoji: '🤖', label: 'IoT Bot' },
      { id: 'design', emoji: '🎨', label: 'Animasi' },
      { id: 'shield', emoji: '🛡️', label: 'Security' },
      { id: 'coffee', emoji: '☕', label: 'Kopi' },
      { id: 'trophy', emoji: '🏆', label: 'Prestasi' }
    ];

    let memoryCardCount = 12;
    let memDeck = [];
    let memFlipped = [];
    let memMatched = 0;
    let memMoves = 0;
    let memSeconds = 0;
    let memTimerInterval = null;
    let memStarted = false;
    let memLock = false;

    function formatTime(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    }

    function loadMemoryBest() {
      const key = 'amikom_mem_best_' + memoryCardCount;
      const saved = localStorage.getItem(key);
      document.getElementById('mem-best').textContent = saved ? `${saved} langkah` : '-';
    }

    function setMemoryMode(count) {
      playClick();
      memoryCardCount = count;
      document.getElementById('mode-12').classList.toggle('active', count === 12);
      document.getElementById('mode-16').classList.toggle('active', count === 16);
      initMemoryGame();
    }

    function initMemoryGame() {
      clearInterval(memTimerInterval);
      memStarted = false;
      memSeconds = 0;
      memMoves = 0;
      memMatched = 0;
      memFlipped = [];
      memLock = false;

      document.getElementById('mem-timer').textContent = '00:00';
      document.getElementById('mem-moves').textContent = '0';
      document.getElementById('memory-status').textContent = '';
      loadMemoryBest();

      const pairTotal = memoryCardCount / 2;
      const chosen = allMemoryPairs.slice(0, pairTotal);
      memDeck = [...chosen, ...chosen]
        .map(item => ({ ...item, rnd: Math.random() }))
        .sort((a, b) => a.rnd - b.rnd);

      const board = document.getElementById('memory-board');
      board.innerHTML = memDeck.map((card, i) => `
        <div class="mem-card" id="mcard-${i}" onclick="flipMemCard(${i})">
          <div class="mem-inner">
            <div class="mem-face mem-front">A</div>
            <div class="mem-face mem-back">
              <span class="mem-emoji">${escapeHtml(card.emoji)}</span>
              <span>${escapeHtml(card.label)}</span>
            </div>
          </div>
        </div>
      `).join('');
    }

    function flipMemCard(idx) {
      if (memLock) return;
      const el = document.getElementById('mcard-' + idx);
      if (!el || el.classList.contains('flipped') || el.classList.contains('matched')) return;

      if (!memStarted) {
        memStarted = true;
        memTimerInterval = setInterval(() => {
          memSeconds++;
          document.getElementById('mem-timer').textContent = formatTime(memSeconds);
        }, 1000);
      }

      playClick();
      el.classList.add('flipped');
      memFlipped.push({ idx, data: memDeck[idx], el });

      if (memFlipped.length === 2) {
        memMoves++;
        document.getElementById('mem-moves').textContent = memMoves;
        evaluateMemoryPair();
      }
    }

    function evaluateMemoryPair() {
      const [c1, c2] = memFlipped;
      if (c1.data.id === c2.data.id) {
        c1.el.classList.add('matched');
        c2.el.classList.add('matched');
        memMatched++;
        memFlipped = [];
        playTone(660, 0.09, 'triangle', 0.06);

        if (memMatched === memoryCardCount / 2) {
          clearInterval(memTimerInterval);
          playSuccess();
          launchConfetti();

          const key = 'amikom_mem_best_' + memoryCardCount;
          const prevBest = parseInt(localStorage.getItem(key) || '0', 10);
          let bestMsg = '';
          if (!prevBest || memMoves < prevBest) {
            localStorage.setItem(key, String(memMoves));
            loadMemoryBest();
            bestMsg = ' (Rekor Baru! 🏆)';
          }

          document.getElementById('memory-status').textContent =
            `Mantap! Selesai dalam ${memMoves} langkah & waktu ${formatTime(memSeconds)}${bestMsg}`;
        }
      } else {
        memLock = true;
        setTimeout(() => {
          c1.el.classList.remove('flipped');
          c2.el.classList.remove('flipped');
          memFlipped = [];
          memLock = false;
        }, 680);
      }
    }

    const siteTextElements = {
      brandTitle: 'brand-title',
      brandSubtitle: 'brand-subtitle',
      location: 'home-location',
      heroPrefix: 'hero-title-prefix',
      heroHighlight: 'hero-title-highlight',
      heroDescription: 'hero-description',
      campusTitle: 'campus-card-title',
      campusDescription: 'campus-card-description',
      campusUrl: 'campus-card-link',
      potensimuTitle: 'potensimu-card-title',
      potensimuDescription: 'potensimu-card-description',
      potensimuUrl: 'potensimu-card-link',
      gamesCardTitle: 'games-card-title',
      gamesCardDescription: 'games-card-description',
      funFactLabel: 'funfact-label',
      tourTitle: 'tour-heading',
      tourDescription: 'tour-description',
      mapTitle: 'map-heading',
      mapDescription: 'map-description',
      majorTitle: 'major-heading',
      majorDescription: 'major-description',
      gamesTitle: 'games-heading',
      gamesDescription: 'games-description',
      triviaTabLabel: 'trivia-tab-label',
      memoryTabLabel: 'memory-tab-label',
      footer: 'site-footer'
    };

    function exportSiteContent() {
      const texts = {};
      Object.keys(siteTextElements).forEach(key => {
        const element = document.getElementById(siteTextElements[key]);
        texts[key] = key.slice(-3) === 'Url' ? element.href : element.textContent.trim();
      });

      return {
        texts,
        funFacts: funFacts.slice(),
        tourData: tourData.map(({ svg, ...item }) => item),
        peminatanData: JSON.parse(JSON.stringify(peminatanData)),
        interestQuestions: JSON.parse(JSON.stringify(interestQuestions)),
        triviaQuestions: JSON.parse(JSON.stringify(triviaQuestions)),
        allMemoryPairs: JSON.parse(JSON.stringify(allMemoryPairs))
      };
    }

    function requireText(value, label, maxLength) {
      if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
        throw new Error(label + ' wajib diisi dan maksimal ' + maxLength + ' karakter.');
      }
      return value.trim();
    }

    function normalizeSiteContent(content) {
      if (!content || typeof content !== 'object') throw new Error('Format konten situs tidak valid.');
      const defaults = exportSiteContent();
      const texts = Object.assign({}, defaults.texts);

      Object.keys(defaults.texts).forEach(key => {
        if (Object.prototype.hasOwnProperty.call(content.texts || {}, key)) {
          texts[key] = requireText(content.texts[key], 'Teks ' + key, key.slice(-3) === 'Url' ? 500 : 2000);
        }
      });

      if (!Array.isArray(content.funFacts) || content.funFacts.length < 1 || content.funFacts.length > 30) {
        throw new Error('Fun fact harus berisi 1 sampai 30 baris.');
      }
      const facts = content.funFacts.map((item, index) => requireText(item, 'Fun fact ' + (index + 1), 500));

      if (!Array.isArray(content.tourData) || content.tourData.length !== defaults.tourData.length) {
        throw new Error('Amikom Tour harus tetap memiliki ' + defaults.tourData.length + ' lokasi agar pin denah tetap cocok.');
      }
      const tour = content.tourData.map((item, index) => {
        const original = tourData[index];
        if (!item || typeof item !== 'object') throw new Error('Data lokasi nomor ' + (index + 1) + ' tidak valid.');
        const category = ['gedung', 'kreatif', 'fasilitas'].indexOf(item.cat) >= 0 ? item.cat : original.cat;
        return Object.assign({}, original, {
          id: original.id,
          cat: category,
          catLabel: requireText(item.catLabel, 'Kategori lokasi ' + (index + 1), 100),
          title: requireText(item.title, 'Nama lokasi ' + (index + 1), 160),
          summary: requireText(item.summary, 'Deskripsi lokasi ' + (index + 1), 1000),
          area: requireText(item.area, 'Area lokasi ' + (index + 1), 300),
          hours: requireText(item.hours, 'Jam operasional lokasi ' + (index + 1), 200),
          facilities: requireText(item.facilities, 'Fasilitas lokasi ' + (index + 1), 500),
          tips: requireText(item.tips, 'Tips lokasi ' + (index + 1), 500)
        });
      });

      if (!Array.isArray(content.peminatanData) || content.peminatanData.length !== peminatanData.length) {
        throw new Error('Daftar peminatan harus tetap memiliki ' + peminatanData.length + ' jurusan agar tes minat tetap berfungsi.');
      }
      const majors = content.peminatanData.map((item, index) => {
        const original = peminatanData[index];
        if (!item || typeof item !== 'object' || item.id !== original.id) {
          throw new Error('Urutan dan kode jurusan tidak boleh diubah; edit detail jurusan saja.');
        }
        if (!Array.isArray(item.courses) || item.courses.length > 12) throw new Error('Mata kuliah jurusan ' + item.title + ' harus berupa daftar maksimal 12 item.');
        return Object.assign({}, original, {
          icon: requireText(item.icon, 'Ikon jurusan ' + item.title, 20),
          iconBg: safeColor(item.iconBg, original.iconBg),
          badge: requireText(item.badge, 'Label jurusan ' + item.title, 100),
          title: requireText(item.title, 'Nama jurusan', 160),
          desc: requireText(item.desc, 'Deskripsi jurusan ' + item.title, 1000),
          fitFor: requireText(item.fitFor, 'Kecocokan jurusan ' + item.title, 500),
          courses: item.courses.map((course, courseIndex) => requireText(course, 'Mata kuliah ' + (courseIndex + 1) + ' jurusan ' + item.title, 200)),
          careers: requireText(item.careers, 'Prospek karier ' + item.title, 500)
        });
      });

      if (!Array.isArray(content.interestQuestions) || content.interestQuestions.length !== 4) {
        throw new Error('Tes minat harus tetap berisi 4 pertanyaan.');
      }
      const knownMajorIds = majors.map(item => item.id);
      const interest = content.interestQuestions.map((item, index) => {
        if (!item || !Array.isArray(item.options) || item.options.length !== 4) {
          throw new Error('Pertanyaan minat ' + (index + 1) + ' harus memiliki 4 pilihan.');
        }
        return {
          q: requireText(item.q, 'Pertanyaan minat ' + (index + 1), 500),
          options: item.options.map((option, optionIndex) => {
            if (!option || !option.score || typeof option.score !== 'object') throw new Error('Skor pilihan ' + (optionIndex + 1) + ' pada pertanyaan minat ' + (index + 1) + ' tidak valid.');
            const score = {};
            Object.keys(option.score).forEach(id => {
              const points = Number(option.score[id]);
              if (knownMajorIds.indexOf(id) < 0 || !Number.isFinite(points) || points < 0 || points > 10) {
                throw new Error('Skor jurusan pada tes minat tidak valid.');
              }
              score[id] = points;
            });
            return { text: requireText(option.text, 'Pilihan tes minat', 300), score };
          })
        };
      });

      if (!Array.isArray(content.triviaQuestions) || content.triviaQuestions.length < 1 || content.triviaQuestions.length > 30) {
        throw new Error('Kuis trivia harus memiliki 1 sampai 30 pertanyaan.');
      }
      const trivia = content.triviaQuestions.map((item, index) => {
        if (!item || !Array.isArray(item.options) || item.options.length !== 4 || !Number.isInteger(Number(item.answer)) || Number(item.answer) < 0 || Number(item.answer) > 3) {
          throw new Error('Soal trivia ' + (index + 1) + ' harus memiliki 4 pilihan dan jawaban benar A-D.');
        }
        return {
          q: requireText(item.q, 'Pertanyaan trivia ' + (index + 1), 500),
          options: item.options.map(option => requireText(option, 'Pilihan jawaban trivia', 250)),
          answer: Number(item.answer),
          info: requireText(item.info, 'Penjelasan trivia ' + (index + 1), 500)
        };
      });

      if (!Array.isArray(content.allMemoryPairs) || content.allMemoryPairs.length !== 8) {
        throw new Error('Kartu memori harus tetap berisi 8 pasangan.');
      }
      const memory = content.allMemoryPairs.map((item, index) => {
        if (!item || !/^[a-z0-9_-]+$/i.test(String(item.id || ''))) throw new Error('ID kartu memori ' + (index + 1) + ' tidak valid.');
        return {
          id: item.id,
          emoji: requireText(item.emoji, 'Ikon kartu memori ' + (index + 1), 12),
          label: requireText(item.label, 'Label kartu memori ' + (index + 1), 100)
        };
      });

      return { texts, funFacts: facts, tourData: tour, peminatanData: majors, interestQuestions: interest, triviaQuestions: trivia, allMemoryPairs: memory };
    }

    function applySiteContent(incoming) {
      const content = normalizeSiteContent(incoming);
      Object.keys(siteTextElements).forEach(key => {
        const element = document.getElementById(siteTextElements[key]);
        if (key.slice(-3) === 'Url') element.href = safeLink(content.texts[key], element.href);
        else element.textContent = content.texts[key];
      });

      funFacts = content.funFacts;
      tourData = content.tourData;
      peminatanData = content.peminatanData;
      interestQuestions = content.interestQuestions;
      triviaQuestions = content.triviaQuestions;
      allMemoryPairs = content.allMemoryPairs;
      factIdx = 0;
      document.getElementById('funfact-text').textContent = funFacts[0];
      document.querySelector('#tour-filters [data-cat="all"]').textContent = 'Semua Spot (' + tourData.length + ')';
      visitedSpots = new Set(Array.from(visitedSpots).filter(id => id >= 1 && id <= tourData.length));
      updateVisitProgress();
      renderTour(currentTourFilter);
      renderPeminatan();
      iqStep = 0;
      iqScores = { if: 0, tk: 0, si: 0, ik: 0, dkv: 0, ti: 0 };
      renderInterestQuiz();
      qIdx = 0;
      qScore = 0;
      qStreak = 0;
      qBestStreak = 0;
      qLocked = false;
      renderTrivia();
      initMemoryGame();
    }

    window.exportSiteContent = exportSiteContent;
    window.applySiteContent = applySiteContent;

    async function loadSiteContent() {
      const apiUrl = window.SITE_CONFIG && window.SITE_CONFIG.apiUrl;
      if (!apiUrl) return;
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Google Sheets API merespons HTTP ' + response.status + '.');
        const result = await response.json();
        if (result.status === 'success' && result.siteContent) applySiteContent(result.siteContent);
      } catch (error) {
        console.error('Gagal memuat konten website dari Google Sheets:', error);
      }
    }

    /* ==========================================
       INISIALISASI AWAL
    ========================================== */
    renderTour('all');
    updateVisitProgress();
    renderPeminatan();
    renderInterestQuiz();
    renderTrivia();
    initMemoryGame();
    loadSiteContent();