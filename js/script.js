// ---------- Mobil menü ----------
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");
menuBtn?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});

// ---------- Hareketli yıldız / bağlantı arka planı ----------
const sky = document.getElementById("sky");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (sky && !reduceMotion) {
  const ctx = sky.getContext("2d");
  let dots = [];

  function resize() {
    sky.width = innerWidth;
    sky.height = innerHeight;
    const count = Math.min(70, Math.floor(innerWidth / 18));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * sky.width,
      y: Math.random() * sky.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, sky.width, sky.height);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > sky.width) d.vx *= -1;
      if (d.y < 0 || d.y > sky.height) d.vy *= -1;
      ctx.fillStyle = "rgba(245,165,36,0.7)";
      ctx.fillRect(d.x, d.y, 2, 2);
    }
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(76,201,240,${0.15 * (1 - dist / 120)})`;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
}

// ---------- Daktilo efekti (ana sayfa) ----------
const typing = document.querySelector(".typing");
if (typing) {
  const words = [
    "Bilgisayar Mühendisliği Öğrencisi",
    "Yazılım Meraklısı",
    "Web Geliştirici Adayı",
  ];
  let w = 0,
    c = 0,
    deleting = false;
  (function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typing.textContent = word.slice(0, c);
    let delay = deleting ? 40 : 80;
    if (!deleting && c === word.length) {
      deleting = true;
      delay = 1600;
    } else if (deleting && c === 0) {
      deleting = false;
      w = (w + 1) % words.length;
      delay = 300;
    }
    setTimeout(tick, delay);
  })();
}

// ---------- Sayfa geçişi: çıkarken içeriği kaydırıp soldur, sonra git ----------
if (!reduceMotion) {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (
      !a ||
      a.target === "_blank" ||
      a.origin !== location.origin ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.button !== 0
    )
      return;
    if (a.pathname === location.pathname) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => (location.href = a.href), 280);
  });
  // Geri tuşuyla önbellekten dönünce sayfa boş kalmasın
  addEventListener("pageshow", () => document.body.classList.remove("leaving"));
}

// ---------- Kaydırınca beliren öğeler ----------
const observer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("visible");
      observer.unobserve(e.target);
    }
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ---------- Sayı tahmin oyunu ----------
const MAX_LIVES = 7;

// Tahmini hedefle karşılaştırır: "win", "up" (daha büyük söyle) veya "down".
function compare(guess, target) {
  if (guess === target) return "win";
  return guess < target ? "up" : "down";
}
console.assert(
  compare(50, 50) === "win" &&
    compare(10, 50) === "up" &&
    compare(90, 50) === "down",
  "compare() hatalı",
);

const game = document.getElementById("game");
if (game) {
  const openBtn = document.getElementById("open-game");
  const form = document.getElementById("game-form");
  const input = document.getElementById("guess");
  const hint = document.getElementById("hint");
  const hearts = document.getElementById("hearts");
  const history = document.getElementById("history");
  const submitBtn = form.querySelector("button[type=submit]");
  const restartBtn = document.getElementById("restart");
  let target, lives;

  function renderHearts() {
    hearts.innerHTML = Array.from(
      { length: MAX_LIVES },
      (_, i) => `<span class="${i < lives ? "" : "lost"}">❤</span>`,
    ).join("");
    hearts.setAttribute("aria-label", `${lives} hak kaldı`);
  }

  function setHint(text, cls) {
    hint.textContent = text;
    hint.className = "hint " + cls;
  }

  function newGame() {
    target = Math.floor(Math.random() * 100) + 1;
    lives = MAX_LIVES;
    history.innerHTML = "";
    input.value = "";
    input.disabled = submitBtn.disabled = false;
    restartBtn.hidden = true;
    setHint("1 ile 100 arasında bir sayı tuttum. Bil bakalım!", "");
    renderHearts();
    input.focus();
  }

  function endGame() {
    input.disabled = submitBtn.disabled = true;
    restartBtn.hidden = false;
    restartBtn.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const guess = Number(input.value);
    if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
      setHint("Lütfen 1 ile 100 arasında tam sayı gir.", "lose");
      return;
    }
    const result = compare(guess, target);
    history.insertAdjacentHTML("beforeend", `<span>${guess}</span>`);
    input.value = "";

    if (result === "win") {
      setHint(`🎉 Tebrikler! Sayı ${target} idi.`, "win");
      return endGame();
    }
    lives--;
    renderHearts();
    hint.classList.remove("shake");
    void hint.offsetWidth; // animasyonu yeniden başlatmak için
    if (lives === 0) {
      setHint(`💀 Hakların bitti! Sayı ${target} idi.`, "lose");
      return endGame();
    }
    setHint(
      result === "up"
        ? "⬆ Daha büyük bir sayı dene."
        : "⬇ Daha küçük bir sayı dene.",
      result + " shake",
    );
    input.focus();
  });

  openBtn.addEventListener("click", () => {
    game.showModal();
    newGame();
  });
  restartBtn.addEventListener("click", newGame);
  document
    .getElementById("close-game")
    .addEventListener("click", () => game.close());
}

// ---------- İletişim formu ----------
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

// Alan geçerliyse boş metin, değilse kullanıcıya gösterilecek uyarıyı döndürür.
function validateField(name, value) {
  const text = value.trim();
  if (name === "name" && !text) return "Lütfen adını ve soyadını yaz.";
  if (name === "email" && !text) return "Lütfen e-posta adresini yaz.";
  if (name === "email" && !EMAIL_PATTERN.test(text))
    return "Geçerli bir e-posta adresi gir (ornek@mail.com).";
  if (name === "message" && !text) return "Lütfen bir mesaj yaz.";
  return "";
}

const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const fields = [...contactForm.querySelectorAll("input, textarea")];

  function checkField(field) {
    const error = validateField(field.name, field.value);
    document.getElementById(`${field.name}-error`).textContent = error;
    field.setAttribute("aria-invalid", error !== "");
    return error === "";
  }

  // Hatalı alan düzeltilirken uyarıyı anında güncelle
  fields.forEach((field) =>
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") checkField(field);
    }),
  );

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = fields.filter((field) => !checkField(field));
    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    // Not: form bir sunucuya bağlı değil; gerçek gönderim için Formspree gibi bir servis gerekir.
    contactForm.reset();
    const toast = document.getElementById("toast");
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
  });
}
