(function () {
  // Ganti tanggal sesuai hari H
  var TARGET = new Date("2026-07-04T09:00:00");
  var dEl = document.getElementById("cd-days");
  var hEl = document.getElementById("cd-hours");
  var mEl = document.getElementById("cd-minutes");
  var sEl = document.getElementById("cd-seconds");
  if (!dEl) return;
  function pad(n) { return String(n).padStart(2,"0"); }
  function tick() {
    var diff = TARGET - new Date();
    if (diff <= 0) { dEl.textContent=hEl.textContent=mEl.textContent=sEl.textContent="00"; return; }
    dEl.textContent = pad(Math.floor(diff/86400000));
    hEl.textContent = pad(Math.floor((diff%86400000)/3600000));
    mEl.textContent = pad(Math.floor((diff%3600000)/60000));
    sEl.textContent = pad(Math.floor((diff%60000)/1000));
  }
  tick(); setInterval(tick, 1000);
})();