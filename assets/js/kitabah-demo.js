(() => {
  const root = document.querySelector("[data-kitabah-demo]");
  if (!root) return;

  const AYAHS = [
    {
      num: 1,
      harakat: "قُلْ هُوَ اللّٰهُ اَحَدٌ",
      gundul: "قل هو الله احد",
      id: "Katakanlah (Nabi Muhammad), “Dialah Allah Yang Maha Esa."
    },
    {
      num: 2,
      harakat: "اَللّٰهُ الصَّمَدُ",
      gundul: "الله الصمد",
      id: "Allah tempat meminta segala sesuatu."
    },
    {
      num: 3,
      harakat: "لَمْ يَلِدْ وَلَمْ يُوْلَدْ",
      gundul: "لم يلد ولم يولد",
      id: "Dia tidak beranak dan tidak pula diperanakkan"
    },
    {
      num: 4,
      harakat: "وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
      gundul: "ولم يكن له كفوا احد",
      id: "serta tidak ada sesuatu pun yang setara dengan-Nya.”"
    }
  ];

  const ROW_HARAKAT = [
    { ch: "\u064e", label: "Fathah" },
    { ch: "\u0650", label: "Kasrah" },
    { ch: "\u064f", label: "Dammah" },
    { ch: "\u0670", label: "Fathah Berdiri" },
    { ch: "\u0656", label: "Kasrah Berdiri" },
    { ch: "\u0657", label: "Dammah Terbalik" },
    { ch: "\u0652", label: "Sukun" },
    { ch: "\u0651", label: "Tasydid" },
    { ch: "\u0653", label: "Maddah" },
    { ch: "\u064b", label: "Tanwin Fathah" },
    { ch: "\u064d", label: "Tanwin Kasrah" },
    { ch: "\u064c", label: "Tanwin Dammah" }
  ];
  const ROW_TOP = ["ج", "ح", "خ", "ه", "ع", "غ", "ف", "ق", "ث", "ص", "ض"];
  const ROW_MID = ["ط", "ك", "م", "ن", "ت", "ا", "ل", "ب", "ي", "س", "ش"];
  const ROW_BOT = ["BACK", "د", "ظ", "ز", "و", "ة", "ى", "ر", "ؤ", "ء", "ئ", "ذ"];

  const stageEl = root.querySelector("[data-demo-stage]");
  const transEl = root.querySelector("[data-demo-translation]");
  const ayahLabelEl = root.querySelector("[data-demo-ayah-label]");
  const accuracyEl = root.querySelector("[data-demo-accuracy]");
  const feedbackEl = root.querySelector("[data-demo-feedback]");
  const kbdEl = root.querySelector("[data-demo-keyboard]");
  const completeEl = root.querySelector("[data-demo-complete]");
  const summaryEl = root.querySelector("[data-demo-summary]");

  const sessionBtns = Array.from(root.querySelectorAll("[data-session-mode]"));
  const scriptBtns = Array.from(root.querySelectorAll("[data-script-mode]"));
  const hintBtn = root.querySelector("[data-demo-hint]");
  const resetBtn = root.querySelector("[data-demo-reset]");
  const restartBtn = root.querySelector("[data-demo-restart]");

  let sessionMode = "latihan"; // latihan | uji
  let scriptMode = "gundul";   // gundul | harakat
  let ayahIndex = 0;
  let typed = "";
  let totalCorrect = 0;
  let totalWrong = 0;
  let hintsUsed = 0;
  let finished = false;

  function currentTarget() {
    return scriptMode === "harakat" ? AYAHS[ayahIndex].harakat : AYAHS[ayahIndex].gundul;
  }

  function updateButtons() {
    sessionBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.sessionMode === sessionMode));
    });
    scriptBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.scriptMode === scriptMode));
    });
  }

  function updateStats() {
    ayahLabelEl.textContent = `QS. Al-Ikhlas : ${AYAHS[ayahIndex].num}/4`;
    const total = totalCorrect + totalWrong;
    const acc = total === 0 ? 100 : Math.round((totalCorrect / total) * 100);
    accuracyEl.textContent = `Akurasi ${acc}%`;
  }

  // Kelompokkan karakter berurutan berstatus sama ke satu span agar ligatur sambung Arab tetap utuh (HarfBuzz-safe).
  function renderStage() {
    const target = currentTarget();
    const statuses = [];
    for (let i = 0; i < target.length; i += 1) {
      if (i < typed.length) {
        statuses.push(typed[i] === target[i] ? "k-ok" : "k-err");
      } else {
        statuses.push(sessionMode === "uji" ? "k-hidden" : "k-pend");
      }
    }

    stageEl.textContent = "";
    let i = 0;
    while (i < target.length) {
      const cls = statuses[i];
      let j = i + 1;
      while (j < target.length && statuses[j] === cls) {
        j += 1;
      }
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = target.slice(i, j);
      stageEl.appendChild(span);
      i = j;
    }

    transEl.textContent = `${AYAHS[ayahIndex].num}. ${AYAHS[ayahIndex].id}`;
    updateStats();
  }

  const keyButtons = new Map();

  function pulseKeyButton(action) {
    const btn = keyButtons.get(action);
    if (!btn) return;
    btn.classList.add("is-pressed");
    window.setTimeout(() => btn.classList.remove("is-pressed"), 130);
  }

  function createKeyButton(label, action, extraClass) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = extraClass ? `kbd-key ${extraClass}` : "kbd-key";
    btn.textContent = label;
    btn.addEventListener("click", () => {
      pulseKeyButton(action);
      handleKey(action);
    });
    keyButtons.set(action, btn);
    return btn;
  }

  function renderKeyboard() {
    kbdEl.textContent = "";
    keyButtons.clear();

    if (scriptMode === "harakat") {
      const harakatRow = document.createElement("div");
      harakatRow.className = "kbd-row kbd-row-harakat";
      ROW_HARAKAT.forEach((item) => {
        // Pakai Tatweel penyangga ("ـ") agar harakat Kemenag tampil tajam seperti di Android
        const btn = createKeyButton(`\u0640${item.ch}`, item.ch, "kbd-key-harakat");
        btn.setAttribute("aria-label", item.label);
        btn.setAttribute("title", item.label);
        harakatRow.appendChild(btn);
      });
      kbdEl.appendChild(harakatRow);
    }

    [ROW_TOP, ROW_MID].forEach((keys) => {
      const rowEl = document.createElement("div");
      rowEl.className = "kbd-row kbd-row-letters";
      keys.forEach((k) => {
        rowEl.appendChild(createKeyButton(k, k, ""));
      });
      kbdEl.appendChild(rowEl);
    });

    const botRow = document.createElement("div");
    botRow.className = "kbd-row kbd-row-bot";
    ROW_BOT.forEach((k) => {
      if (k === "BACK") {
        const btn = createKeyButton("⌫", "BACK", "kbd-key-action kbd-key-back");
        btn.setAttribute("aria-label", "Hapus satu karakter");
        btn.setAttribute("title", "Hapus");
        botRow.appendChild(btn);
      } else {
        botRow.appendChild(createKeyButton(k, k, ""));
      }
    });
    kbdEl.appendChild(botRow);

    const utilRow = document.createElement("div");
    utilRow.className = "kbd-row kbd-row-util";
    utilRow.appendChild(createKeyButton("أ", "أ", ""));
    utilRow.appendChild(createKeyButton("إ", "إ", ""));
    utilRow.appendChild(createKeyButton("Spasi", " ", "kbd-key-space"));
    const nextBtn = createKeyButton("Lanjut", "NEXT", "kbd-key-action kbd-key-enter");
    nextBtn.setAttribute("aria-label", "Lanjut ke ayat berikutnya");
    utilRow.appendChild(nextBtn);
    kbdEl.appendChild(utilRow);
  }

  function advanceIfComplete() {
    const target = currentTarget();
    if (typed.length < target.length) return;
    if (typed !== target) {
      feedbackEl.textContent = "Masih ada huruf berwarna merah. Tekan Hapus untuk memperbaiki.";
      return;
    }

    if (ayahIndex < AYAHS.length - 1) {
      ayahIndex += 1;
      typed = "";
      feedbackEl.textContent = `Bagus! Lanjut ke ayat ${AYAHS[ayahIndex].num}.`;
      renderStage();
      return;
    }

    finished = true;
    const total = totalCorrect + totalWrong;
    const acc = total === 0 ? 100 : Math.round((totalCorrect / total) * 100);
    summaryEl.textContent = `Akurasi ketikan Anda ${acc}% (${totalCorrect} benar, ${totalWrong} keliru, ${hintsUsed} bantuan). Di aplikasi Android Qayyid, Anda bisa melanjutkan seluruh 114 surah dan 604 halaman secara offline.`;
    completeEl.hidden = false;
    feedbackEl.textContent = "Sesi demo selesai.";
  }

  function handleKey(key) {
    if (finished) return;
    const target = currentTarget();

    if (key === "BACK") {
      if (typed.length > 0) {
        typed = typed.slice(0, -1);
        feedbackEl.textContent = "Karakter dihapus.";
        renderStage();
      }
      return;
    }

    if (key === "NEXT") {
      if (typed === target) {
        advanceIfComplete();
      } else {
        feedbackEl.textContent = "Selesaikan ketikan ayat ini dengan benar terlebih dahulu.";
      }
      return;
    }

    if (key === " " && (typed.length === 0 || typed.endsWith(" "))) {
      return;
    }

    if (typed.length >= target.length) return;

    const expected = target[typed.length];
    typed += key;
    if (key === expected) {
      totalCorrect += 1;
      feedbackEl.textContent = "Tepat.";
    } else {
      totalWrong += 1;
      feedbackEl.textContent = sessionMode === "latihan"
        ? "Huruf/harakat belum cocok — tekan Hapus untuk koreksi."
        : "Belum cocok — coba ingat huruf berikutnya atau tekan Bantuan.";
    }
    renderStage();
    advanceIfComplete();
  }

  function resetDemo() {
    ayahIndex = 0;
    typed = "";
    totalCorrect = 0;
    totalWrong = 0;
    hintsUsed = 0;
    finished = false;
    completeEl.hidden = true;
    feedbackEl.textContent = "Ketuk tombol di bawah atau ketik lewat keyboard Anda.";
    updateButtons();
    renderKeyboard();
    renderStage();
  }

  sessionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sessionMode = btn.dataset.sessionMode;
      updateButtons();
      renderStage();
    });
  });

  scriptBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      scriptMode = btn.dataset.scriptMode;
      typed = "";
      finished = false;
      completeEl.hidden = true;
      updateButtons();
      renderKeyboard();
      renderStage();
    });
  });

  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      if (finished) return;
      const target = currentTarget();
      if (typed !== target.slice(0, typed.length)) {
        feedbackEl.textContent = "Hapus dulu huruf yang keliru sebelum memakai Bantuan.";
        return;
      }
      if (typed.length < target.length) {
        hintsUsed += 1;
        typed += target[typed.length];
        feedbackEl.textContent = "1 huruf bantuan ditambahkan.";
        renderStage();
        advanceIfComplete();
      }
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", resetDemo);
  if (restartBtn) restartBtn.addEventListener("click", resetDemo);

  document.addEventListener("keydown", (event) => {
    if (finished) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Backspace") {
      event.preventDefault();
      pulseKeyButton("BACK");
      handleKey("BACK");
    } else if (event.key === " ") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      event.preventDefault();
      pulseKeyButton(" ");
      handleKey(" ");
    } else if (event.key.length === 1 && /[\u0600-\u06ff]/.test(event.key)) {
      event.preventDefault();
      pulseKeyButton(event.key);
      handleKey(event.key);
    }
  });

  resetDemo();
})();
