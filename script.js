(() => {
  // DOM Elements
  const playfield = document.getElementById("playfield");
  const clawCarriage = document.getElementById("claw-carriage");
  const clawCable = document.getElementById("claw-cable");
  const clawHead = document.getElementById("claw-head");
  const heldSlot = document.getElementById("held-slot");
  const capsulesPit = document.getElementById("capsules-pit");
  const statusPill = document.getElementById("status-pill");
  const joystickStick = document.getElementById("joystick-stick");

  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnGrab = document.getElementById("btn-grab");
  const soundBtn = document.getElementById("sound-btn");
  const albumBtn = document.getElementById("album-btn");

  const collectedCountEl = document.getElementById("collected-count");
  const remainingCountEl = document.getElementById("remaining-count");
  const progressBadge = document.getElementById("progress-badge");
  const daysTextEl = document.getElementById("days-text");
  const machineTitleEl = document.getElementById("machine-title");
  const machineSubtitleEl = document.getElementById("machine-subtitle");
  const bulbRow = document.getElementById("bulb-row");

  // Modals
  const memoryModal = document.getElementById("memory-modal");
  const closeMemoryModal = document.getElementById("close-memory-modal");
  const saveMemoryBtn = document.getElementById("save-memory-btn");
  const modalBadge = document.getElementById("modal-badge");
  const modalImg = document.getElementById("modal-img");
  const modalFallback = document.getElementById("modal-fallback");
  const modalFallbackEmoji = document.getElementById("modal-fallback-emoji");
  const modalDate = document.getElementById("modal-date");
  const modalTitle = document.getElementById("modal-title");
  const modalCaption = document.getElementById("modal-caption");

  const finalModal = document.getElementById("final-modal");
  const closeFinalModal = document.getElementById("close-final-modal");
  const finalBadge = document.getElementById("final-badge");
  const finalHeadline = document.getElementById("final-headline");
  const finalBody = document.getElementById("final-body");
  const finalSignature = document.getElementById("final-signature");
  const bonusVoucher = document.getElementById("bonus-voucher");
  const openAlbumFromFinal = document.getElementById("open-album-from-final");
  const replayBtn = document.getElementById("replay-btn");

  const albumModal = document.getElementById("album-modal");
  const closeAlbumModal = document.getElementById("close-album-modal");
  const albumGrid = document.getElementById("album-grid");
  const albumSub = document.getElementById("album-sub");

  const mascots = document.getElementById("mascots");
  const dayCounter = document.getElementById("day-counter");
  const easterModal = document.getElementById("easter-modal");
  const closeEasterModal = document.getElementById("close-easter-modal");
  const closeEasterBtn = document.getElementById("close-easter-btn");
  const easterTitle = document.getElementById("easter-title");
  const easterMsg = document.getElementById("easter-msg");

  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  // State
  let soundEnabled = true;
  let audioCtx = null;
  let isBusy = false;
  let moveDir = 0; // -1 left, 0 idle, 1 right
  let clawXPercent = 56; // 18% .. 88%
  let collectedIds = new Set();
  let goldenCollected = false;
  let capsules = []; // { id, isGolden, xPercent, bottomPx, el, data }

  // --------------------------------------------------------------------------
  // Web Audio API (Retro Cute Arcade Sounds)
  // --------------------------------------------------------------------------
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.08, type = "sine", volume = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playGrabSound() {
    playTone(330, 0.08, "triangle", 0.08, 0);
    playTone(260, 0.12, "triangle", 0.08, 0.07);
  }

  function playSuccessSound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.14, "sine", 0.09, idx * 0.07);
    });
  }

  function playMissSound() {
    playTone(280, 0.12, "sawtooth", 0.05, 0);
    playTone(210, 0.16, "sawtooth", 0.05, 0.1);
  }

  function playFinalFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      playTone(f, 0.18, "triangle", 0.1, idx * 0.09);
    });
  }

  // --------------------------------------------------------------------------
  // Confetti
  // --------------------------------------------------------------------------
  let confettiParticles = [];
  let confettiAnimId = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  function launchConfetti(count = 70) {
    const colors = ["#ff6b9d", "#ffd166", "#06d6a0", "#a78bfa", "#7afcff", "#ff85a1"];
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.45,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 11 - 4,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        life: 1
      });
    }
    if (!confettiAnimId) renderConfetti();
  }

  function renderConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter((p) => p.life > 0);
    for (const p of confettiParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vRot;
      p.life -= 0.014;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      confettiCtx.restore();
    }
    if (confettiParticles.length > 0) {
      confettiAnimId = requestAnimationFrame(renderConfetti);
    } else {
      confettiAnimId = null;
    }
  }

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------
  function initHeader() {
    machineTitleEl.textContent = CONFIG.machineTitle;
    machineSubtitleEl.textContent = CONFIG.machineSubtitle;

    // Bulbs
    bulbRow.innerHTML = "";
    for (let i = 0; i < 12; i++) {
      const b = document.createElement("span");
      b.className = "bulb";
      bulbRow.appendChild(b);
    }

    // Day counter
    const start = new Date(CONFIG.startDate + "T00:00:00");
    const now = new Date();
    const diffDays = Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    daysTextEl.textContent = `${diffDays} ngày bên nhau`;
  }

  function createCapsuleElement(item, isGolden = false) {
    const el = document.createElement("div");
    el.className = "capsule" + (isGolden ? " golden locked" : "");
    if (!isGolden) {
      el.style.setProperty("--cap-color", item.capsuleColor || "#ff7eb3");
    }

    const shine = document.createElement("span");
    shine.className = "capsule-shine";

    const emoji = document.createElement("span");
    emoji.className = "capsule-emoji";
    emoji.textContent = isGolden ? "👑" : (item.emoji || "💖");

    el.appendChild(shine);
    el.appendChild(emoji);
    return el;
  }

  function setupCapsules() {
    capsulesPit.innerHTML = "";
    capsules = [];
    collectedIds.clear();
    goldenCollected = false;

    // 10 capsules arranged in two cozy rows on the right side of the chute
    // X positions from ~28% to ~90% so they don't overlap the left prize chute
    const slots = [
      { x: 30, bottom: 14 },
      { x: 43, bottom: 12 },
      { x: 56, bottom: 15 },
      { x: 69, bottom: 12 },
      { x: 82, bottom: 14 },
      { x: 36, bottom: 52 },
      { x: 50, bottom: 55 },
      { x: 64, bottom: 51 },
      { x: 77, bottom: 54 },
      { x: 88, bottom: 44 }
    ];

    CONFIG.memories.forEach((mem, idx) => {
      const pos = slots[idx] || { x: 30 + idx * 6, bottom: 18 };
      const el = createCapsuleElement(mem, false);
      el.style.left = `calc(${pos.x}% - 22px)`;
      el.style.bottom = `${pos.bottom}px`;
      el.style.transform = `rotate(${((idx % 3) - 1) * 10}deg)`;
      capsulesPit.appendChild(el);

      capsules.push({
        id: mem.id,
        isGolden: false,
        xPercent: pos.x,
        bottomPx: pos.bottom,
        el,
        data: mem
      });
    });

  // 11th Final Golden Capsule (hidden until 10/10 memories are collected)
    const goldenEl = createCapsuleElement(null, true);
    goldenEl.style.left = "calc(56% - 25px)";
    goldenEl.style.bottom = "24px";
    goldenEl.title = "Mở khóa sau khi gắp đủ 10 kỷ niệm!";
    capsulesPit.appendChild(goldenEl);

    capsules.push({
      id: "final",
      isGolden: true,
      xPercent: 56,
      bottomPx: 24,
      el: goldenEl,
      data: CONFIG.finalMessage
    });

    updateProgressUI();
    setStatus("Di chuyển cần gắp & bấm GẮP!");
  }

  function updateProgressUI() {
    const collected = collectedIds.size;
    const total = CONFIG.memories.length;
    const remaining = total - collected;

    collectedCountEl.textContent = collected;
    remainingCountEl.textContent = remaining;

    if (remaining > 0) {
      progressBadge.innerHTML = `Còn lại: <strong>${remaining}</strong> kỷ niệm`;
    } else if (!goldenCollected) {
      progressBadge.innerHTML = `👑 <strong>Hộp quà cuối</strong> đã mở!`;
      const goldenCap = capsules.find((c) => c.isGolden);
      if (goldenCap && goldenCap.el.classList.contains("locked")) {
        goldenCap.el.classList.remove("locked");
        goldenCap.el.classList.add("appear");
        playSuccessSound();
        setStatus("🎉 Đủ 10 ảnh rồi! Viên nang Vàng bí mật vừa xuất hiện!");
      }
    } else {
      progressBadge.innerHTML = `💖 <strong>Hoàn thành 100%!</strong>`;
    }
  }

  function setStatus(msg) {
    statusPill.textContent = msg;
  }

  // --------------------------------------------------------------------------
  // Claw Movement Loop
  // --------------------------------------------------------------------------
  function updateClawPosition() {
    clawCarriage.style.left = `${clawXPercent}%`;
  }

  function tick() {
    if (!isBusy && moveDir !== 0) {
      clawXPercent += moveDir * 0.65;
      clawXPercent = Math.max(16, Math.min(89, clawXPercent));
      updateClawPosition();
    }
    requestAnimationFrame(tick);
  }
  updateClawPosition();
  requestAnimationFrame(tick);

  function setMove(dir) {
    if (isBusy) return;
    moveDir = dir;
    joystickStick.classList.toggle("tilt-left", dir < 0);
    joystickStick.classList.toggle("tilt-right", dir > 0);
    btnLeft.classList.toggle("active", dir < 0);
    btnRight.classList.toggle("active", dir > 0);
  }

  // Button & Touch Controls
  function bindHoldButton(btn, dir) {
    const start = (e) => {
      if (e.cancelable) e.preventDefault();
      ensureAudio();
      setMove(dir);
    };
    const end = () => {
      if (moveDir === dir) setMove(0);
    };
    btn.addEventListener("mousedown", start);
    btn.addEventListener("touchstart", start, { passive: false });
    window.addEventListener("mouseup", end);
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    btn.addEventListener("mouseleave", end);
  }

  bindHoldButton(btnLeft, -1);
  bindHoldButton(btnRight, 1);

  // Keyboard Controls
  window.addEventListener("keydown", (e) => {
    if (!memoryModal.classList.contains("hidden") ||
        !finalModal.classList.contains("hidden") ||
        !albumModal.classList.contains("hidden")) {
      if (e.key === "Escape") {
        memoryModal.classList.add("hidden");
        finalModal.classList.add("hidden");
        albumModal.classList.add("hidden");
      }
      return;
    }

    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      setMove(-1);
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      setMove(1);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      triggerGrab();
    }
  });

  window.addEventListener("keyup", (e) => {
    if ((e.key === "ArrowLeft" || e.key === "a" || e.key === "A") && moveDir === -1) {
      setMove(0);
    } else if ((e.key === "ArrowRight" || e.key === "d" || e.key === "D") && moveDir === 1) {
      setMove(0);
    }
  });

  btnGrab.addEventListener("click", () => {
    ensureAudio();
    triggerGrab();
  });

  // --------------------------------------------------------------------------
  // Grab Sequence
  // --------------------------------------------------------------------------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function animateCable(targetHeight, durationMs) {
    return new Promise((resolve) => {
      clawCable.style.transition = `height ${durationMs}ms ease-in-out`;
      clawCable.style.height = `${targetHeight}px`;
      setTimeout(resolve, durationMs);
    });
  }

  function animateCarriage(targetPercent, durationMs) {
    return new Promise((resolve) => {
      clawCarriage.style.transition = `left ${durationMs}ms ease-in-out`;
      clawCarriage.style.left = `${targetPercent}%`;
      clawXPercent = targetPercent;
      setTimeout(() => {
        clawCarriage.style.transition = "";
        resolve();
      }, durationMs);
    });
  }

  function findTargetCapsule() {
    const allMemoriesDone = collectedIds.size >= CONFIG.memories.length;
    const eligible = capsules.filter((c) => {
      if (c.isGolden) return allMemoriesDone && !goldenCollected;
      return !collectedIds.has(c.id);
    });

    if (eligible.length === 0) return null;

    // Pick closest capsule within horizontal tolerance (11% of playfield width)
    let best = null;
    let bestDist = Infinity;
    for (const c of eligible) {
      const dist = Math.abs(c.xPercent - clawXPercent);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    }

    return bestDist <= 11 ? best : null;
  }

  async function triggerGrab() {
    if (isBusy) return;
    if (collectedIds.size >= CONFIG.memories.length && goldenCollected) {
      openFinalModal();
      return;
    }

    isBusy = true;
    setMove(0);
    btnGrab.disabled = true;
    playGrabSound();
    setStatus("Đang thả cần gắp...");

    const target = findTargetCapsule();
    const fieldHeight = playfield.clientHeight;
    // Calculate drop cable length based on target height or floor
    const dropHeight = target
      ? Math.max(85, fieldHeight - 88 - target.bottomPx)
      : fieldHeight - 115;

    // 1. Lower claw
    await animateCable(dropHeight, 520);

    // 2. Close claw arms
    clawHead.classList.add("closed");
    await sleep(220);

    if (target) {
      setStatus(target.isGolden ? "👑 Trúng viên nang Vàng rồi!!" : "✨ Trúng rồi! Đang kéo lên...");
      // Attach capsule to claw
      target.el.style.position = "relative";
      target.el.style.left = "0";
      target.el.style.bottom = "0";
      target.el.style.transform = "scale(0.92)";
      heldSlot.appendChild(target.el);

      // 3. Lift up
      await animateCable(22, 520);

      // 4. Carry to prize chute on the left (~10%)
      await animateCarriage(10, 620);

      // 5. Open claw & drop capsule into chute
      clawHead.classList.remove("closed");
      target.el.classList.add("dropping-out");
      await sleep(340);
      heldSlot.innerHTML = "";

      if (target.isGolden) {
        goldenCollected = true;
        cheerMascots();
        playFinalFanfare();
        launchConfetti(120);
        updateProgressUI();
        setStatus("🎉 Chúc mừng 1 năm bên nhau!");
        await sleep(250);
        openFinalModal();
      } else {
        collectedIds.add(target.id);
        cheerMascots();
        playSuccessSound();
        launchConfetti(60);
        updateProgressUI();
        openMemoryModal(target.data);
      }
    } else {
      // Missed slightly
      playMissSound();
      setStatus("Suýt trúng rồi! Dịch qua trái/phải xíu nhé~");
      await animateCable(22, 420);
      clawHead.classList.remove("closed");
    }

    isBusy = false;
    btnGrab.disabled = false;
  }

  // --------------------------------------------------------------------------
  // Modals
  // --------------------------------------------------------------------------
  function openMemoryModal(mem) {
    modalBadge.textContent = `✨ Kỷ niệm #${mem.id}/10`;
    modalDate.textContent = mem.date;
    modalTitle.textContent = mem.title;
    modalCaption.textContent = mem.caption;
    modalFallbackEmoji.textContent = mem.emoji || "💖";

    // Handle image loading with graceful fallback
    modalImg.classList.remove("hidden");
    modalFallback.classList.add("hidden");
    modalImg.onload = () => {
      modalImg.classList.remove("hidden");
      modalFallback.classList.add("hidden");
    };
    modalImg.onerror = () => {
      modalImg.classList.add("hidden");
      modalFallback.classList.remove("hidden");
    };
    modalImg.src = mem.image;

    memoryModal.classList.remove("hidden");
  }

  function closeMemory() {
    memoryModal.classList.add("hidden");
    if (collectedIds.size < CONFIG.memories.length) {
      setStatus(`Tuyệt vời! Còn ${CONFIG.memories.length - collectedIds.size} kỷ niệm nữa~`);
    }
  }

  closeMemoryModal.addEventListener("click", closeMemory);
  saveMemoryBtn.addEventListener("click", closeMemory);

  function cheerMascots() {
    if (!mascots) return;
    mascots.classList.remove("cheering");
    void mascots.offsetWidth;
    mascots.classList.add("cheering");
    setTimeout(() => mascots.classList.remove("cheering"), 1400);
  }

  let letterRevealTimers = [];

  function openFinalModal() {
    letterRevealTimers.forEach((t) => clearTimeout(t));
    letterRevealTimers = [];

    const fm = CONFIG.finalMessage;
    finalBadge.textContent = fm.badge;
    finalHeadline.textContent = fm.headline;
    finalBody.innerHTML = fm.body.map((p) => `<p>${p}</p>`).join("");
    finalSignature.textContent = fm.signature;
    finalSignature.classList.remove("visible");

    if (fm.bonusVoucher && fm.bonusVoucher.trim() !== "") {
      bonusVoucher.textContent = fm.bonusVoucher;
      bonusVoucher.classList.remove("hidden");
    } else {
      bonusVoucher.classList.add("hidden");
    }

    finalModal.classList.remove("hidden");

    const paragraphs = finalBody.querySelectorAll("p");
    paragraphs.forEach((p, idx) => {
      const timer = setTimeout(() => {
        p.classList.add("visible");
      }, 250 + idx * 750);
      letterRevealTimers.push(timer);
    });

    const sigTimer = setTimeout(() => {
      finalSignature.classList.add("visible");
    }, 350 + paragraphs.length * 750);
    letterRevealTimers.push(sigTimer);
  }

  closeFinalModal.addEventListener("click", () => finalModal.classList.add("hidden"));

  openAlbumFromFinal.addEventListener("click", () => {
    finalModal.classList.add("hidden");
    openAlbumModal();
  });

  replayBtn.addEventListener("click", () => {
    finalModal.classList.add("hidden");
    setupCapsules();
  });

  function openAlbumModal() {
    albumGrid.innerHTML = "";
    albumSub.textContent = `Đã mở khóa ${collectedIds.size}/${CONFIG.memories.length} khoảnh khắc`;

    CONFIG.memories.forEach((mem) => {
      const unlocked = collectedIds.has(mem.id);
      const card = document.createElement("button");
      card.className = "album-item" + (unlocked ? "" : " locked");
      card.type = "button";

      const thumb = document.createElement("div");
      thumb.className = "album-thumb";

      if (unlocked) {
        const img = document.createElement("img");
        img.src = mem.image;
        img.alt = mem.title;
        img.onerror = () => {
          thumb.innerHTML = mem.emoji || "💖";
        };
        thumb.appendChild(img);
      } else {
        thumb.textContent = "🔒";
      }

      const dateEl = document.createElement("div");
      dateEl.className = "album-item-date";
      dateEl.textContent = unlocked ? mem.date : "??.??.????";

      const titleEl = document.createElement("div");
      titleEl.className = "album-item-title";
      titleEl.textContent = unlocked ? mem.title : "Chưa mở khóa";

      card.appendChild(thumb);
      card.appendChild(dateEl);
      card.appendChild(titleEl);

      if (unlocked) {
        card.addEventListener("click", () => {
          albumModal.classList.add("hidden");
          openMemoryModal(mem);
        });
      }

      albumGrid.appendChild(card);
    });

    albumModal.classList.remove("hidden");
  }

  albumBtn.addEventListener("click", openAlbumModal);
  closeAlbumModal.addEventListener("click", () => albumModal.classList.add("hidden"));

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
  });

  // 5-Tap Secret Easter Egg on Day Counter
  let heartTapCount = 0;
  let heartTapResetTimer = null;

  if (dayCounter && easterModal) {
    dayCounter.addEventListener("click", () => {
      ensureAudio();
      heartTapCount += 1;
      clearTimeout(heartTapResetTimer);
      heartTapResetTimer = setTimeout(() => {
        heartTapCount = 0;
      }, 2000);

      playTone(540 + heartTapCount * 60, 0.05, "sine", 0.06);

      if (heartTapCount >= 5) {
        heartTapCount = 0;
        const egg = CONFIG.easterEgg || {
          title: "🤫 Bí mật nhỏ",
          message: "Iu vợ nhứt trơn đời!!"
        };
        easterTitle.textContent = egg.title;
        easterMsg.textContent = egg.message;
        playSuccessSound();
        launchConfetti(80);
        easterModal.classList.remove("hidden");
      }
    });

    closeEasterModal.addEventListener("click", () => easterModal.classList.add("hidden"));
    closeEasterBtn.addEventListener("click", () => easterModal.classList.add("hidden"));
  }

  // --------------------------------------------------------------------------
  // Passcode Lock Screen
  // --------------------------------------------------------------------------
  const lockScreen = document.getElementById("lock-screen");
  const passcodeDots = document.getElementById("passcode-dots");
  const lockError = document.getElementById("lock-error");
  const keypad = document.getElementById("keypad");
  const expectedCode = String(CONFIG.passcode || "191225");
  let enteredCode = "";

  function updateDots() {
    const dots = passcodeDots.querySelectorAll(".dot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("filled", i < enteredCode.length);
    });
  }

  function handlePasscodeInput(key) {
    if (!lockScreen || lockScreen.classList.contains("hidden")) return;
    ensureAudio();

    if (key === "del") {
      if (enteredCode.length > 0) {
        enteredCode = enteredCode.slice(0, -1);
        lockError.textContent = "";
        playTone(300, 0.04, "sine", 0.04);
        updateDots();
      }
      return;
    }

    if (enteredCode.length >= expectedCode.length) return;
    enteredCode += key;
    lockError.textContent = "";
    playTone(520 + enteredCode.length * 45, 0.05, "sine", 0.05);
    updateDots();

    if (enteredCode.length === expectedCode.length) {
      if (enteredCode === expectedCode) {
        playSuccessSound();
        sessionStorage.setItem("claw_unlocked", "1");
        lockScreen.classList.add("unlocked");
        setTimeout(() => {
          lockScreen.classList.add("hidden");
        }, 380);
      } else {
        playMissSound();
        lockError.textContent = "Sai mất rồi, thử lại nhé! 🥺";
        passcodeDots.classList.remove("shake");
        void passcodeDots.offsetWidth;
        passcodeDots.classList.add("shake");
        setTimeout(() => {
          enteredCode = "";
          updateDots();
        }, 360);
      }
    }
  }

  if (lockScreen) {
    if (sessionStorage.getItem("claw_unlocked") === "1") {
      lockScreen.classList.add("hidden");
    } else {
      keypad.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-key]");
        if (btn) handlePasscodeInput(btn.dataset.key);
      });

      window.addEventListener("keydown", (e) => {
        if (lockScreen.classList.contains("hidden")) return;
        if (/^[0-9]$/.test(e.key)) {
          handlePasscodeInput(e.key);
        } else if (e.key === "Backspace") {
          handlePasscodeInput("del");
        }
      });
    }
  }

  // Boot
  initHeader();
  setupCapsules();
})();
