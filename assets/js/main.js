(function () {
  var music = document.getElementById("bg-music");
  var btn   = document.getElementById("music-toggle");
  if (!music || !btn) return;
  var playing = false;

  // Detect iOS
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  var params = new URLSearchParams(window.location.search);
  if (params.get("autoplay") === "1") {
    music.volume = 0.5;
    
    // iOS fix - delay untuk pastikan audio siap
    const autoplayDelay = isIOS ? 800 : 0;
    
    setTimeout(function() {
      var playPromise = music.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(function() {
            playing = true;
            btn.classList.add("playing");
          })
          .catch(function(error) {
            // iOS memblok autoplay - kasih visual hint
            console.log('Autoplay blocked:', error);
            if (isIOS) {
              btn.style.animation = 'pulse 1s infinite';
              btn.title = 'Tap untuk putar musik';
            }
            
            // Fallback - play begitu user menyentuh/klik halaman pertama kali
            function tryPlayOnce() {
              music.play().then(function() {
                playing = true;
                btn.classList.add("playing");
                btn.style.animation = 'none';
              }).catch(function(){});
              document.removeEventListener("click", tryPlayOnce);
              document.removeEventListener("touchstart", tryPlayOnce);
            }
            document.addEventListener("click", tryPlayOnce, { once: true });
            document.addEventListener("touchstart", tryPlayOnce, { once: true, passive: true });
          });
      }
    }, autoplayDelay);
  }

  btn.addEventListener("click", function(e) {
    e.stopPropagation();
    if (playing) {
      music.pause(); 
      playing = false;
      btn.classList.remove("playing");
    } else {
      music.play().then(function() {
        playing = true;
        btn.classList.add("playing");
      });
    }
  });
})();


// ===== FILM STRIP GALLERY =====
(function() {
  const photos = [
    { src: '../assets/images/pw1.JPG' },
    { src: '../assets/images/pw2.JPG' },
    { src: '../assets/images/OG2.JPG' },
    { src: '../assets/images/OG3.JPG' },
    { src: '../assets/images/OG4.JPG' },
    { src: '../assets/images/OG5.JPG' },
    { src: '../assets/images/OG6.JPG' },
    { src: '../assets/images/OG7.JPG' },
    { src: '../assets/images/OG8.JPG' },
    { src: '../assets/images/OG9.JPG' },
    { src: '../assets/images/OG10.JPG' },
  ];

  const strip  = document.getElementById('filmStrip');
  const outer  = document.getElementById('stripOuter');
  const btnAuto = document.getElementById('btnAuto');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  if (!strip) return;

  const FRAME_W   = 200 + 18;
  const totalW    = photos.length * FRAME_W;
  const looped    = [...photos, ...photos, ...photos];

  looped.forEach((p, i) => {
    const f = document.createElement('div');
    f.className = 'film-frame';
    const num = String((i % photos.length) + 1).padStart(2, '0');
    if (p.src) {
      f.innerHTML = `<img src="${p.src}" alt="foto ${num}" loading="lazy"><div class="frame-number">${num}A</div>`;
    } else {
      f.innerHTML = `<div class="frame-placeholder"><div class="ph-icon">📷</div><div class="ph-label">${p.label || 'FOTO ' + num}</div></div><div class="frame-number">${num}A</div>`;
    }
    strip.appendChild(f);
  });

  let pos       = totalW;
  let autoPlay  = true;
  let speed     = 0.55;
  let isDragging = false;
  let dragStartX = 0, dragStartPos = 0, lastDragX = 0, velocity = 0;
  let lastTime  = performance.now();

  function setPos(p) {
    p = ((p % totalW) + totalW) % totalW + totalW;
    pos = p;
    strip.style.transform = `translateX(${-pos}px)`;
  }

  function tick(ts) {
    if (!isDragging && autoPlay) {
      const dt = Math.min(ts - lastTime, 100);
      lastTime = ts;
      setPos(pos + speed * (dt / 16));
    } else {
      lastTime = ts;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  outer.addEventListener('mousedown', e => {
    isDragging = true; dragStartX = e.clientX;
    dragStartPos = pos; velocity = 0; lastDragX = e.clientX;
  });
  document.addEventListener('mousemove', e => {
    if (!isDragging) return;
    velocity = e.clientX - lastDragX; lastDragX = e.clientX;
    setPos(dragStartPos - (e.clientX - dragStartX));
  });
  document.addEventListener('mouseup', () => { isDragging = false; });

  outer.addEventListener('touchstart', e => {
    isDragging = true; dragStartX = e.touches[0].clientX;
    dragStartPos = pos; velocity = 0; lastDragX = e.touches[0].clientX;
  }, { passive: true });
  outer.addEventListener('touchmove', e => {
    if (!isDragging) return;
    velocity = e.touches[0].clientX - lastDragX;
    lastDragX = e.touches[0].clientX;
    setPos(dragStartPos - (e.touches[0].clientX - dragStartX));
  }, { passive: true });
  outer.addEventListener('touchend', () => { isDragging = false; });

  btnAuto.addEventListener('click', () => {
    autoPlay = !autoPlay;
    btnAuto.textContent = autoPlay ? '⏸ AUTO' : '▶ AUTO';
    btnAuto.classList.toggle('film-btn-active', autoPlay);
  });
  btnPrev.addEventListener('click', () => setPos(pos - FRAME_W));
  btnNext.addEventListener('click', () => setPos(pos + FRAME_W));
})();


// ===== TEXT REVEAL PER KARAKTER =====
function splitChars(el) {
  const text = el.innerText;
  el.innerHTML = text.split('').map((ch, i) =>
    `<span class="char" style="transition-delay:${i * 40}ms">${ch === ' ' ? '&nbsp;' : ch}</span>`
  ).join('');
}

function initReveal() {
  document.querySelectorAll('.sec-heading, .savetd-text, .gift-title, .details-title').forEach(el => {
    el.classList.add('reveal-text');
    splitChars(el);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.reveal-text').forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initReveal);

// ===== AUTO SCROLL HALAMAN (fix konflik scroll-behavior:smooth di iOS) =====
(function() {
  const speed = 0.5;
  let paused = false;
  let resumeTimer = null;

  function tick() {
    if (!paused) {
      // behavior:'auto' eksplisit supaya tidak bentrok dengan
      // "html { scroll-behavior: smooth }" di CSS — kalau dibiarkan
      // smooth, tiap frame (60x/detik) bikin Safari/iOS antri ulang
      // animasi scroll dan jadi macet/stutter.
      window.scrollBy({ top: speed, left: 0, behavior: 'auto' });
    }
    requestAnimationFrame(tick);
  }

  // iOS fix - delay 500ms untuk pastikan page fully loaded
  setTimeout(function() {
    requestAnimationFrame(tick);
  }, 500);

  function onInteract() {
    paused = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { paused = false; }, 3000); // resume 3 detik setelah berhenti
  }

  window.addEventListener('wheel', onInteract);
  window.addEventListener('touchmove', onInteract);
})();

// ===== GET GUEST NAME FROM URL =====
document.addEventListener('DOMContentLoaded', function() {
  const params = new URLSearchParams(window.location.search);
  const guestName = params.get('nama');
  
  if (guestName) {
    const guestNameElement = document.getElementById('guest-name');
    if (guestNameElement) {
      guestNameElement.textContent = guestName;
      // Capitalize first letter
      guestNameElement.textContent = guestName.charAt(0).toUpperCase() + guestName.slice(1);
    }
  }
});


// ===== ATM TICKET BNI: ANIMASI POP-GLIDE + TOMBOL COPY =====
document.addEventListener('DOMContentLoaded', function () {
    const wrapper = document.getElementById('atmTicketWrapper');
    const cardBni = document.getElementById('cardBni');
    const btnCopyBni = document.getElementById('btnCopyBni');

    let isTransitioning = false;

    // 1. KLIK KARTU ATM (Memicu animasi pop-glide)
    if (cardBni) {
        cardBni.addEventListener('click', function () {
            if (isTransitioning) return;
            isTransitioning = true;

            wrapper.classList.add('animating');

            setTimeout(() => {
                wrapper.classList.remove('animating');
                isTransitioning = false;
            }, 600);
        });
    }

    // 2. KLIK TOMBOL SALIN (Mendukung Android/iOS & Seluruh Webview)
    if (btnCopyBni) {
        btnCopyBni.addEventListener('click', function (e) {
            e.stopPropagation(); // Mencegah efek klik tembus ke kartu

            const nomorRekening = this.getAttribute('data-rekening');
            const originalText = this.innerHTML;
            const buttonEl = this;

            function triggerSuccess() {
                buttonEl.innerHTML = "✅ COPIED";
                buttonEl.style.backgroundColor = "#155724";
                buttonEl.style.borderColor = "#28a745";

                setTimeout(() => {
                    buttonEl.innerHTML = originalText;
                    buttonEl.style.backgroundColor = "#8c2425";
                    buttonEl.style.borderColor = "#ffc107";
                }, 1200);
            }

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(nomorRekening)
                    .then(triggerSuccess)
                    .catch(() => {
                        fallbackCopyText(nomorRekening, triggerSuccess);
                    });
            } else {
                fallbackCopyText(nomorRekening, triggerSuccess);
            }
        });
    }
});

// Fungsi Cadangan untuk Menyalin Teks di Ponsel Pintar
function fallbackCopyText(text, successCallback) {
    const textarea = document.createElement("textarea");
    textarea.value = text;

    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, 99999);

    try {
        const successful = document.execCommand("copy");
        if (successful) {
            successCallback();
        } else {
            alert("Gagal menyalin otomatis. Silakan salin manual: " + text);
        }
    } catch (err) {
        console.error("Fallback gagal eksekusi:", err);
        alert("Gagal menyalin otomatis. Silakan salin manual: " + text);
    }

    document.body.removeChild(textarea);
}