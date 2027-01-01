(function () {
  'use strict';

  const form = document.getElementById('content-form');
  const loginForm = document.getElementById('login-form');
  const loginPanel = document.getElementById('login-panel');
  const editorPanel = document.getElementById('editor-panel');
  const loginStatus = document.getElementById('login-status');
  const editorStatus = document.getElementById('editor-status');
  const loginButton = document.getElementById('login-button');
  const saveButton = document.getElementById('save-button');
  const frame = document.querySelector('iframe.frame');
  const adminSessionKey = 'campusexpo_admin_session';
  const adminErrorKey = 'campusexpo_admin_error';
  const slideOrder = ['overview', 'texts', 'tour', 'majors', 'interest', 'trivia', 'memory'];
  const slideLabels = {
    overview: ['Ringkasan', 'Kelola isi website melalui halaman pengaturan yang terpisah.'],
    texts: ['Teks halaman', 'Atur identitas, judul, deskripsi, tautan, dan fun facts.'],
    tour: ['Amikom Tour', 'Kelola informasi enam lokasi yang tampil di kartu dan detail tour.'],
    majors: ['Peminatan', 'Atur informasi jurusan yang muncul pada halaman peminatan.'],
    interest: ['Tes minat', 'Ubah pertanyaan, pilihan, dan bobot skor rekomendasi jurusan.'],
    trivia: ['Kuis trivia', 'Kelola pertanyaan, pilihan jawaban, kunci, dan penjelasan kuis.'],
    memory: ['Kartu memori', 'Atur ikon dan label yang digunakan dalam permainan kartu memori.']
  };
  let adminToken = '';
  let defaults = null;
  let currentContent = null;
  let activeSlide = 'overview';

  const textLabels = {
    brandTitle: 'Nama situs',
    brandSubtitle: 'Nama sekolah / penyelenggara',
    location: 'Label lokasi',
    heroPrefix: 'Judul beranda — bagian awal',
    heroHighlight: 'Judul beranda — bagian sorotan',
    heroDescription: 'Deskripsi beranda',
    campusTitle: 'Kartu kampus — judul',
    campusDescription: 'Kartu kampus — deskripsi',
    campusUrl: 'Kartu kampus — tautan',
    potensimuTitle: 'Kartu PotensiMu — judul',
    potensimuDescription: 'Kartu PotensiMu — deskripsi',
    potensimuUrl: 'Kartu PotensiMu — tautan',
    gamesCardTitle: 'Kartu Games — judul',
    gamesCardDescription: 'Kartu Games — deskripsi',
    funFactLabel: 'Label fun fact',
    tourTitle: 'Judul halaman tour',
    tourDescription: 'Deskripsi halaman tour',
    mapTitle: 'Judul denah',
    mapDescription: 'Petunjuk denah',
    majorTitle: 'Judul halaman peminatan',
    majorDescription: 'Deskripsi halaman peminatan',
    gamesTitle: 'Judul halaman games',
    gamesDescription: 'Deskripsi halaman games',
    triviaTabLabel: 'Label tab kuis',
    memoryTabLabel: 'Label tab kartu memori',
    footer: 'Teks footer'
  };

  function showStatus(element, message, type) {
    element.textContent = message || '';
    element.className = 'status' + (type ? ' ' + type : '');
  }

  function clearAdminSession() {
    adminToken = '';
    sessionStorage.removeItem(adminSessionKey);
  }

  function setSlide(slide) {
    if (slideOrder.indexOf(slide) < 0) return;
    activeSlide = slide;
    document.querySelectorAll('[data-slide]').forEach(function (panel) {
      const active = panel.dataset.slide === slide;
      panel.classList.toggle('active', active);
      panel.setAttribute('aria-hidden', String(!active));
    });
    document.querySelectorAll('[data-slide-target]').forEach(function (button) {
      const active = button.dataset.slideTarget === slide;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    const position = slideOrder.indexOf(slide);
    document.getElementById('slide-title').textContent = slideLabels[slide][0];
    document.getElementById('slide-description').textContent = slideLabels[slide][1];
    document.getElementById('slide-progress').textContent = 'Halaman ' + (position + 1) + ' dari ' + slideOrder.length;
    document.getElementById('previous-slide').disabled = position === 0;
    document.getElementById('next-slide').disabled = position === slideOrder.length - 1;
  }

  function apiUrl() {
    const url = window.SITE_CONFIG && window.SITE_CONFIG.apiUrl;
    if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/(exec|dev)\/?$/.test(url)) {
      throw new Error('URL Apps Script belum dikonfigurasi dengan benar di site-config.js.');
    }
    return url;
  }

  async function request(payload) {
    const response = await fetch(apiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || result.status !== 'success') {
      throw new Error(result.message || 'Permintaan ke Google Sheets gagal.');
    }
    return result;
  }

  function getDefaults() {
    if (!frame.contentWindow || typeof frame.contentWindow.exportSiteContent !== 'function') {
      throw new Error('Konten awal belum siap dimuat.');
    }
    defaults = frame.contentWindow.exportSiteContent();
  }

  function waitForDefaults() {
    return new Promise(function (resolve, reject) {
      let attempts = 0;
      function check() {
        try {
          getDefaults();
          resolve();
        } catch (error) {
          attempts += 1;
          if (attempts >= 50) reject(error);
          else window.setTimeout(check, 100);
        }
      }
      check();
    });
  }

  function renderTextFields(texts) {
    const container = document.getElementById('text-fields');
    container.replaceChildren();
    Object.keys(textLabels).forEach(function (key) {
      const wrapper = document.createElement('div');
      wrapper.className = 'field';
      const label = document.createElement('label');
      label.htmlFor = 'text-' + key;
      label.textContent = textLabels[key];
      const input = key.indexOf('Description') >= 0 || key === 'footer'
        ? document.createElement('textarea')
        : document.createElement('input');
      input.id = 'text-' + key;
      input.dataset.textKey = key;
      input.value = texts[key] || '';
      if (key.indexOf('Url') >= 0) input.type = 'url';
      wrapper.append(label, input);
      container.appendChild(wrapper);
    });
  }

  function fillEditor(content) {
    currentContent = JSON.parse(JSON.stringify(content));
    renderTextFields(currentContent.texts);
    document.getElementById('facts-editor').value = currentContent.funFacts.join('\n');
    document.querySelectorAll('[data-json-key]').forEach(function (input) {
      input.value = JSON.stringify(currentContent[input.dataset.jsonKey], null, 2);
    });
  }

  async function loadContent(showMessage) {
    await waitForDefaults();
    const response = await fetch(apiUrl());
    if (!response.ok) throw new Error('Tidak dapat membaca Google Sheets (HTTP ' + response.status + ').');
    const result = await response.json();
    if (result.status !== 'success') throw new Error(result.message || 'Respon Apps Script tidak valid.');
    fillEditor(result.siteContent || defaults);
    if (showMessage) showStatus(editorStatus, result.siteContent ? 'Konten berhasil dimuat dari Google Sheets.' : 'Sheet konten masih kosong. Nilai awal website ditampilkan; simpan untuk mengisinya.', 'success');
  }

  async function restoreAdminSession() {
    const storedToken = sessionStorage.getItem(adminSessionKey);
    if (!storedToken) return;

    adminToken = storedToken;
    try {
      await request({ action: 'adminData', adminToken: adminToken });
      await loadContent(false);
      loginPanel.classList.add('hidden');
      editorPanel.classList.remove('hidden');
      setSlide('overview');
      document.getElementById('overview-sync-status').textContent = 'Sesi admin aktif.';
      showStatus(editorStatus, 'Sesi admin dipulihkan.', 'success');
    } catch (error) {
      clearAdminSession();
      showStatus(loginStatus, 'Sesi admin sudah berakhir. Silakan masuk kembali.', 'error');
    }
  }

  function readForm() {
    const content = {
      texts: {},
      funFacts: document.getElementById('facts-editor').value.split(/\r?\n/).map(function (item) { return item.trim(); }).filter(Boolean)
    };
    document.querySelectorAll('[data-text-key]').forEach(function (input) {
      content.texts[input.dataset.textKey] = input.value.trim();
    });
    Object.keys(currentContent).forEach(function (key) {
      if (key !== 'texts' && key !== 'funFacts') content[key] = currentContent[key];
    });
    document.querySelectorAll('[data-json-key]').forEach(function (input) {
      try {
        content[input.dataset.jsonKey] = JSON.parse(input.value);
      } catch (error) {
        throw new Error('JSON pada bagian ' + input.getAttribute('aria-label') + ' belum valid: ' + error.message);
      }
    });
    return content;
  }

  frame.addEventListener('load', function () {
    waitForDefaults().then(function () {
      showStatus(loginStatus, '', '');
    }).catch(function (error) {
      showStatus(loginStatus, error.message, 'error');
    });
  });
  if (frame.contentDocument && frame.contentDocument.readyState === 'complete') {
    waitForDefaults().catch(function (error) {
      showStatus(loginStatus, error.message, 'error');
    });
  }

  document.querySelectorAll('[data-slide-target]').forEach(function (button) {
    button.addEventListener('click', function () {
      setSlide(button.dataset.slideTarget);
    });
  });
  document.getElementById('previous-slide').addEventListener('click', function () {
    const position = slideOrder.indexOf(activeSlide);
    if (position > 0) setSlide(slideOrder[position - 1]);
  });
  document.getElementById('next-slide').addEventListener('click', function () {
    const position = slideOrder.indexOf(activeSlide);
    if (position < slideOrder.length - 1) setSlide(slideOrder[position + 1]);
  });
  document.getElementById('potensimu-admin-link').addEventListener('click', function (event) {
    if (!adminToken) {
      event.preventDefault();
      showStatus(editorStatus, 'Silakan masuk ke Admin Website terlebih dahulu.', 'error');
      return;
    }
    sessionStorage.setItem(adminSessionKey, adminToken);
  });

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    loginButton.disabled = true;
    showStatus(loginStatus, 'Memverifikasi akun admin…', 'info');
    try {
      const result = await request({ action: 'adminLogin', password: document.getElementById('admin-password').value });
      if (typeof result.token !== 'string' || !result.token) throw new Error('Token sesi admin tidak valid.');
      adminToken = result.token;
      document.getElementById('admin-password').value = '';
      await loadContent(false);
      sessionStorage.setItem(adminSessionKey, adminToken);
      loginPanel.classList.add('hidden');
      editorPanel.classList.remove('hidden');
      setSlide('overview');
      document.getElementById('overview-sync-status').textContent = 'Konten siap diedit dan disimpan ke Google Sheets.';
      showStatus(editorStatus, 'Berhasil masuk. ' + (currentContent ? 'Konten siap diedit.' : ''), 'success');
    } catch (error) {
      clearAdminSession();
      showStatus(loginStatus, error.message, 'error');
    } finally {
      loginButton.disabled = false;
    }
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    saveButton.disabled = true;
    showStatus(editorStatus, 'Memvalidasi dan menyimpan konten…', 'info');
    try {
      const content = readForm();
      await request({ action: 'saveWebsiteContent', adminToken: adminToken, data: content });
      currentContent = content;
      document.getElementById('overview-sync-status').textContent = 'Tersimpan di Google Sheets.';
      showStatus(editorStatus, 'Perubahan berhasil disimpan ke Google Sheets.', 'success');
    } catch (error) {
      showStatus(editorStatus, error.message, 'error');
    } finally {
      saveButton.disabled = false;
    }
  });

  document.getElementById('reload-button').addEventListener('click', async function () {
    try {
      showStatus(editorStatus, 'Memuat data dari Google Sheets…', 'info');
      await loadContent(true);
    } catch (error) {
      showStatus(editorStatus, error.message, 'error');
    }
  });

  document.getElementById('logout-button').addEventListener('click', async function () {
    try {
      if (adminToken) await request({ action: 'adminLogout', adminToken: adminToken });
    } catch (error) {
      console.error('Gagal mengakhiri sesi admin:', error);
    } finally {
      clearAdminSession();
      editorPanel.classList.add('hidden');
      loginPanel.classList.remove('hidden');
      showStatus(loginStatus, 'Anda telah keluar dari panel admin.', 'info');
    }
  });

  restoreAdminSession().catch(function (error) {
    clearAdminSession();
    showStatus(loginStatus, error.message, 'error');
  });

  const redirectMessage = sessionStorage.getItem(adminErrorKey);
  if (redirectMessage) {
    sessionStorage.removeItem(adminErrorKey);
    showStatus(loginStatus, redirectMessage, 'error');
  }
})();
