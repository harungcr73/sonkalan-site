/* Sayfanın geri kalanı: dil, düşman sesleri, bip denemesi. */
(() => {
  "use strict";
  const A = window.SK_SES, $ = i => document.getElementById(i); let lang; try { lang = localStorage.getItem("sk-lang"); } catch {}
  if (lang !== "tr" && lang !== "en") lang = (navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en";
  const t = a => a[lang === "en" ? 1 : 0];

  const D = [["dusman", "#ff6b6b", 0, ["Nöbetçi", "Guard"], ["Dolaşır, adımını duyarsın.", "Walks around. You hear the steps."], [["step", 0], ["step", 420], ["step", 840], ["cough", 1300]]], ["pusucu", "#8cff66", 2, ["Pusucu", "Ambusher"], ["Kıpırdamaz. Yalnız nefesi duyulur, eli çabuktur.", "Never moves. You only hear breathing, and the hands are fast."], [["breath", 0]]], ["zirhli", "#ff9933", 0, ["Zırhlı", "Armoured"], ["İki mermi ister. Ağır basar, uzaktan duyulur.", "Takes two bullets. Heavy steps you hear from far away."], [["metal", 0], ["metal", 560], ["metal", 1120]]], ["kopek", "#e673ff", 1, ["Köpek", "Dog"], ["Çok iyi duyar ve sana koşar. Ateş etmez, ısırır.", "Hears everything and runs at you. It doesn't shoot, it bites."], [["growl", 0]]]];
  const kart = D.map(([n, c, m, ad, soz, ses]) => { const b = document.createElement("button"); b.type = "button"; b.className = "ses"; b.style.cssText = `--c:${c};--b:url(../assets/img/bina_${m}.webp)`; b.innerHTML = `<img src="assets/img/${n}.webp" alt="" width="160" height="160" loading="lazy"><i></i><span><h3></h3><p></p></span>`; let son = 0; b.onclick = () => { A.wake(); const k = ++son; ses.forEach(([o, g]) => setTimeout(() => { if (k !== son) return; A.play(o, 0, 1.3); b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); }, g)); setTimeout(() => k === son && b.classList.remove("on"), ses[ses.length - 1][1] + 1000); }; $("dortlu").appendChild(b); return [b, ad, soz]; });

  const KY = [["Komando", "Commando"], ["Çöl", "Desert"], ["Kutup", "Arctic"], ["Orman", "Forest"], ["Gece", "Night"], ["Neon", "Neon"], ["Altın", "Gold"], ["Efsane", "Legend"]];

  /* bip denemesi */
  const kor = $("koridor"), er = $("kosan"), but = $("kos"); let yol = 0, basili = false, faz = 0, aktif = false, ceza = 0, durum = "", sonT = 0, adim = 0, gor = false; const PER = 1.35, ACIK = .62;
  const MES = { bas: ["Kırmızıyı bekle.", "Wait for the red."], duy: ["Duyuldun! Başa dön.", "They heard you! Back to the start."], ok: ["Geçtin. Kimse duymadı.", "Made it. Nobody heard."], git: ["Güzel, sönünce dur.", "Good, stop when it fades."] };
  const de = k => { if (durum !== k) { durum = k; $("bip-s").textContent = k ? t(MES[k]) : ""; } };
  const bas = e => { e.preventDefault(); A.wake(); if (ceza > 0) return; if (yol >= 1) yol = 0; if (!aktif) { aktif = true; faz = PER - .5; de("bas"); basili = false; return; } basili = true; }, birak = () => (basili = false);
  but.addEventListener("pointerdown", bas); addEventListener("pointerup", birak); addEventListener("pointercancel", birak); but.addEventListener("keydown", e => { if ((e.code === "Space" || e.code === "Enter") && !e.repeat) bas(e); else if (e.code === "Space") e.preventDefault(); }); but.addEventListener("keyup", birak); but.addEventListener("contextmenu", e => e.preventDefault()); addEventListener("blur", birak);
  function don(q) {
    const dt = Math.min(.05, (q - sonT) / 1000); sonT = q;
    if (gor && aktif) {
      faz += dt; if (faz >= PER) { faz -= PER; A.play("beep", 0, .9); } const k = Math.max(0, 1 - faz / (PER * ACIK)); kor.style.setProperty("--k", k.toFixed(3));
      if (ceza > 0) { ceza -= dt; yol = Math.max(0, yol - dt * 1.4); if (ceza <= 0) { yol = 0; de("bas"); } }
      else if (basili) { yol += dt * .2; adim += dt; if (adim > .24) { adim = 0; A.play("step", 0, .5); } if (faz > PER * ACIK + .13 && faz < PER - .1) { ceza = 1.1; basili = false; A.play("alert", 0, .8); de("duy"); } else if (yol > .04) de("git"); if (yol >= 1) { yol = 1; aktif = basili = false; kor.style.setProperty("--k", 0); A.play("win", 0, .8); de("ok"); } }
    }
    if (gor) er.style.transform = `translateY(${-(yol * (kor.clientWidth - 90)).toFixed(1)}px) rotate(${basili ? Math.sin(q / 70) * 4 : 0}deg)`; requestAnimationFrame(don);
  }
  new IntersectionObserver(e => { gor = e[0].isIntersecting; if (!gor) { basili = false; if (aktif) { aktif = false; yol = 0; de(""); kor.style.setProperty("--k", 0); } } }).observe(kor); requestAnimationFrame(don);
  window.SK_B = () => ({ yol, faz, k: PER * ACIK, durum, aktif });

  const SH = { 3: ["Ağır çekim tekrar ekranı", "Slow-motion replay screen"], 4: ["Günün turu sonuç ekranı", "Daily round result screen"], 5: ["Meydan okuma sonuç ekranı", "Challenge result screen"] };
  function apply() {
    document.documentElement.lang = lang; document.querySelectorAll("[data-en]").forEach(e => { if (e.dataset.tr === undefined) e.dataset.tr = e.textContent; e.textContent = lang === "en" ? e.dataset.en : e.dataset.tr; });
    document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.innerHTML = lang === "en" ? "TR/<b>EN</b>" : "<b>TR</b>/EN"));
    kart.forEach(([b, a, s]) => { b.querySelector("h3").textContent = t(a); b.querySelector("p").textContent = t(s); });
    document.querySelectorAll("[data-shot]").forEach(i => { i.src = `assets/shots/${lang}_${i.dataset.shot}.webp`; i.alt = t(SH[i.dataset.shot]); });
    $("sira").innerHTML = KY.map((k, i) => `<li><img src="assets/img/kiyafet_${i}_buyuk.webp" alt="" width="440" height="440" loading="lazy">${t(k)}</li>`).join("");
    if (durum) $("bip-s").textContent = t(MES[durum]); document.title = lang === "en" ? "Son Kalan | 1v5, in the dark, by ear" : "Son Kalan | 1'e 5, karanlıkta, kulağınla"; window.SK_REFRESH();
  }
  document.querySelectorAll("[data-lang-toggle]").forEach(b => (b.onclick = () => { lang = lang === "en" ? "tr" : "en"; try { localStorage.setItem("sk-lang", lang); } catch {} apply(); })); apply();
})();
