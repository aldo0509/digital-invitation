(function () {
  // GANTI dengan Web App URL hasil deploy Apps Script kamu
  var SHEET_API_URL = "https://script.google.com/macros/s/AKfycbx14nAK6rBJ30YW6Bz8mBLthVR5NRGZ2ela9UWhnqRxzdC_rJ9P46LaDsvS9epsizYSAw/exec";

  var KEY = "wedding_rsvp_v1"; // cache lokal biar list ucapan langsung muncul tanpa nunggu server
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* localStorage gagal (mis. Safari Private Mode) -> diamkan */ } }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function renderStats(d) {
    var h = d.filter(function (e) { return e.hadir === "hadir"; }).length;
    var t = d.filter(function (e) { return e.hadir === "tidak"; }).length;
    var sH = document.getElementById("stat-hadir");
    var sT = document.getElementById("stat-tidak");
    var sTo = document.getElementById("stat-total");
    if (sH) sH.textContent = h;
    if (sT) sT.textContent = t;
    if (sTo) sTo.textContent = d.length;
  }

  function renderList(d) {
    var list = document.getElementById("ucapan-list");
    if (!list) return;
    if (d.length === 0) { list.innerHTML = '<p style="text-align:center;color:#aaa;font-size:13px;margin-top:12px;">Belum ada ucapan 🎉</p>'; return; }
    list.innerHTML = d.slice().reverse().map(function (e) {
      return '<div class="ucapan-card"><p class="uc-name">' + esc(e.nama) + '</p><p class="uc-text">' + esc(e.ucapan) + '</p><p class="uc-status">' + (e.hadir === "hadir" ? "✅ Hadir" : "❌ Tidak Hadir") + ' · ' + e.waktu + '</p></div>';
    }).join("");
  }

  // Tampilkan cache lokal dulu (biar gak blank) sambil nunggu data asli dari server
  var entries = get();
  renderStats(entries); renderList(entries);

  // ===== Ambil data dari server pakai JSONP (bukan fetch) =====
  // Ini menghindari error CORS yang muncul kalau Apps Script dipanggil pakai fetch() biasa.
  var jsonpCounter = 0;
  function loadFromServer() {
    if (!SHEET_API_URL || SHEET_API_URL.indexOf("GANTI_DENGAN_URL_KAMU") !== -1) {
      console.warn("SHEET_API_URL belum di-setup — komentar tidak akan tersinkron antar tamu.");
      return;
    }
    jsonpCounter++;
    var callbackName = "rsvpJsonpCallback_" + jsonpCounter;
    var script = document.createElement("script");

    window[callbackName] = function (rows) {
      var mapped = rows.map(function (r) {
        return {
          nama: r["Nama"] || "",
          ucapan: r["Ucapan"] || "",
          hadir: (r["Kehadiran"] === "Hadir") ? "hadir" : "tidak",
          waktu: r["Waktu Submit"] ? new Date(r["Waktu Submit"]).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : ""
        };
      });
      save(mapped);
      renderStats(mapped); renderList(mapped);
      delete window[callbackName];
      script.remove();
    };

    script.onerror = function () {
      console.warn("Gagal ambil data RSVP dari server (JSONP). Cek URL & izin deployment Apps Script.");
      delete window[callbackName];
      script.remove();
    };

    script.src = SHEET_API_URL + "?callback=" + callbackName + "&t=" + Date.now();
    document.body.appendChild(script);
  }

  loadFromServer();
  // Refresh otomatis tiap 15 detik biar komentar tamu lain ikut muncul tanpa perlu reload manual
  setInterval(loadFromServer, 15000);

  var btn = document.getElementById("btn-rsvp");
  if (!btn) return;

  btn.addEventListener("click", function () {
    var nameEl = document.getElementById("rsvp-name");
    var ucapanEl = document.getElementById("rsvp-ucapan");
    var nama = nameEl ? nameEl.value.trim() : "";
    var ucapan = ucapanEl ? ucapanEl.value.trim() : "";
    var hadirEl = document.querySelector('input[name="hadir"]:checked');
    var hadir = hadirEl ? hadirEl.value : "hadir";

    if (!nama) { alert("Mohon isi nama."); return; }
    if (!ucapan) { alert("Mohon isi ucapan."); return; }

    var waktu = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    var payload = { nama: nama, ucapan: ucapan, hadir: hadir, waktu: waktu };

    // Update tampilan lokal langsung (optimistic update) supaya tamu lihat hasil instan
    var all = get();
    all.push(payload);
    save(all);
    renderStats(all); renderList(all);
    nameEl.value = ""; ucapanEl.value = "";
    var def = document.querySelector('input[name="hadir"][value="hadir"]');
    if (def) def.checked = true;

    btn.disabled = true;
    var originalText = btn.textContent;
    btn.textContent = "Mengirim...";

    if (!SHEET_API_URL || SHEET_API_URL.indexOf("GANTI_DENGAN_URL_KAMU") !== -1) {
      btn.disabled = false; btn.textContent = originalText;
      alert("Terima kasih! 🎊 (Catatan: backend belum disetel, data baru tersimpan lokal)");
      return;
    }

    // Mode no-cors: kita kirim data ke server tapi sengaja TIDAK baca balasannya
    // (browser memang akan menganggap response-nya "opaque"/tidak terbaca, ini wajar
    // dan tidak menandakan kegagalan -- selama tidak ada error jaringan, data tetap masuk ke Sheet).
    fetch(SHEET_API_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    })
      .then(function () {
        btn.disabled = false; btn.textContent = originalText;
        alert("Terima kasih! 🎊 RSVP kamu sudah terkirim.");
        // Ambil ulang data terbaru dari server beberapa saat setelah submit
        setTimeout(loadFromServer, 1500);
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = originalText;
        console.error("Gagal kirim RSVP ke server:", err);
        alert("Ucapan kamu tersimpan di HP, tapi koneksi ke server gagal. Coba submit ulang ya, atau cek koneksi internet kamu.");
      });
  });
})();