// QuizPTIT — Quizizz-style Interactive Engine (139 Verified Questions from PTIT PDF)

(function () {
  const ALL_QUESTIONS = window.QUIZ_QUESTIONS || [];
  const STORAGE_KEY = 'quiz_ptit_xlathha_ch3_v1';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const PRAISE_MSGS = [
    'Chính xác tuyệt đối!',
    'Đỉnh cao phong độ!',
    'Quá xuất sắc!',
    'Chuẩn không cần chỉnh!',
    'Tư duy siêu bén!',
    'Tuyệt vời ông mặt trời!'
  ];

  // Persistent progress
  let store = loadStore();
  const LB = window.QUIZ_LEADERBOARD;
  let playerProfile = LB.loadProfile();
  let pendingStartAfterName = null;
  let selectedAvatar = playerProfile ? playerProfile.avatar : LB.AVATARS[0];

  // Leaderboard UI state
  const lbState = {
    entries: [],
    source: 'local',
    modeFilter: 'all',
    sortBy: 'score',
    bestOnly: true,
    query: '',
    loading: false
  };

  // Lobby configuration
  const config = {
    mode: 'game',     // 'game' | 'study' | 'exam'
    scope: 'all',     // 'all' | 'part1' | 'part2' | 'visual' | 'wrong' | 'bookmarked'
    count: 20,
    shuffleQ: true,
    shuffleA: true,
    autoNext: false
  };

  // Active Quiz Session state
  let session = null;
  let timerInterval = null;
  let autoNextTimeout = null;
  let bannerTimeout = null;

  // Bank filter state
  const bankState = {
    filter: 'all',
    query: '',
    showAnswers: true,
    revealedIds: new Set()
  };

  // ==================== STORAGE ====================
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          mastered: Array.isArray(parsed.mastered) ? parsed.mastered : [],
          wrong: Array.isArray(parsed.wrong) ? parsed.wrong : [],
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
          bestScore: Number(parsed.bestScore) || 0,
          sound: parsed.sound !== false
        };
      }
    } catch (_) {}
    return { mastered: [], wrong: [], bookmarks: [], bestScore: 0, sound: true };
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  // ==================== HELPERS ====================
  function $(id) { return document.getElementById(id); }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return (tmp.textContent || tmp.innerText || '').trim();
  }

  function isVisualQuestion(q) {
    return Boolean(q.diagram || q.optionDiagrams || (q.id >= 83 && q.id <= 86));
  }

  function getScopedQuestions(scope) {
    switch (scope) {
      case 'part1': return ALL_QUESTIONS.filter(q => q.part === 1);
      case 'part2': return ALL_QUESTIONS.filter(q => q.part === 2);
      case 'visual': return ALL_QUESTIONS.filter(isVisualQuestion);
      case 'multi': return ALL_QUESTIONS.filter(q => q.correct.length > 1);
      case 'wrong': return ALL_QUESTIONS.filter(q => store.wrong.includes(q.id));
      case 'bookmarked': return ALL_QUESTIONS.filter(q => store.bookmarks.includes(q.id));
      default: return ALL_QUESTIONS.slice();
    }
  }

  function arraysEqualAsSet(a, b) {
    if (a.length !== b.length) return false;
    const sb = new Set(b);
    return a.every(x => sb.has(x));
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    $(`view-${name}`).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function syncSoundIcons() {
    window.QUIZ_AUDIO.setEnabled(store.sound);
    const ico = store.sound ? '🔊' : '🔇';
    $('btn-sound-lobby').textContent = ico;
    $('btn-sound-quiz').textContent = ico;
  }

  function toggleSound() {
    store.sound = !store.sound;
    saveStore();
    syncSoundIcons();
    if (store.sound) window.QUIZ_AUDIO.click();
  }

  // ==================== CONFETTI ====================
  const confetti = (function () {
    const canvas = $('confettiCanvas');
    const ctx = canvas.getContext('2d');
    let pieces = [];
    let rafId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function burst(count = 55) {
      const colors = ['#22c55e', '#fbbf24', '#ec4899', '#38bdf8', '#a855f7', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * Math.random());
        const speed = 3 + Math.random() * 8;
        pieces.push({
          x: window.innerWidth * (0.25 + Math.random() * 0.5),
          y: window.innerHeight * 0.28,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.5,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.25,
          color: colors[i % colors.length],
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vrot;
        p.life -= 0.015;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      pieces = pieces.filter(p => p.life > 0 && p.y < canvas.height + 30);
      if (pieces.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    return { burst };
  })();

  // ==================== LOBBY UI ====================
  function updateLobbyStats() {
    $('stat-mastered').textContent = store.mastered.length;
    $('stat-wrong').textContent = store.wrong.length;
    $('stat-bookmarks').textContent = store.bookmarks.length;
    $('stat-best').textContent = store.bestScore.toLocaleString('vi-VN');

    const visualCount = ALL_QUESTIONS.filter(isVisualQuestion).length;
    const visChip = document.querySelector('#scope-chips [data-scope="visual"]');
    if (visChip) visChip.textContent = `Có hình & ma trận (${visualCount})`;

    const wrongChip = $('chip-wrong');
    wrongChip.textContent = `Câu làm sai (${store.wrong.length})`;
    wrongChip.disabled = store.wrong.length === 0;

    const bmChip = $('chip-bookmark');
    bmChip.textContent = `Đánh dấu ⭐ (${store.bookmarks.length})`;
    bmChip.disabled = store.bookmarks.length === 0;

    // Fallback to 'all' if current scope becomes empty
    if ((config.scope === 'wrong' && store.wrong.length === 0) ||
        (config.scope === 'bookmarked' && store.bookmarks.length === 0)) {
      config.scope = 'all';
      document.querySelectorAll('#scope-chips .chip').forEach(c => {
        c.classList.toggle('active', c.dataset.scope === 'all');
      });
    }

    updateStartSummary();
  }

  function updateStartSummary() {
    const pool = getScopedQuestions(config.scope);
    const actualCount = Math.min(config.count, pool.length);
    const modeNames = {
      game: 'Thi Đấu Quizizz',
      study: 'Ôn Tập Tự Do',
      exam: 'Thi Thử Tính Giờ'
    };
    $('start-summary').innerHTML = `Sẵn sàng: <strong>${actualCount} câu</strong> (trên ${pool.length} câu phù hợp) &bull; Chế độ <strong>${modeNames[config.mode]}</strong>`;
  }

  // ==================== PLAYER NAME GATE ====================
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPlayerBadge() {
    if (playerProfile) {
      $('player-pill-avatar').textContent = playerProfile.avatar;
      $('player-pill-name').textContent = playerProfile.name;
      $('hud-player-tag').textContent = `${playerProfile.avatar} ${playerProfile.name}`;
    } else {
      $('player-pill-avatar').textContent = '👤';
      $('player-pill-name').textContent = 'Nhập tên';
      $('hud-player-tag').textContent = '👤 Chưa nhập tên';
    }
  }

  function renderAvatarPicker() {
    const picker = $('avatar-picker');
    picker.innerHTML = LB.AVATARS
      .map(av => `<button type="button" class="avatar-opt ${av === selectedAvatar ? 'selected' : ''}" data-av="${av}">${av}</button>`)
      .join('');
    picker.querySelectorAll('.avatar-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedAvatar = btn.dataset.av;
        window.QUIZ_AUDIO.click();
        renderAvatarPicker();
      });
    });
  }

  function openNameModal(allowCancel = false) {
    const modal = $('name-modal');
    const closeBtn = $('btn-close-name-modal');
    const canClose = allowCancel && Boolean(playerProfile);
    closeBtn.classList.toggle('hidden', !canClose);

    $('name-modal-title').textContent = playerProfile
      ? 'Đổi thông tin người chơi'
      : 'Nhập tên của bạn để vào làm bài!';
    $('btn-save-name').innerHTML = playerProfile
      ? '<span>LƯU THAY ĐỔI</span><span>✓</span>'
      : '<span>XÁC NHẬN &amp; VÀO PHÒNG THI</span><span>🚀</span>';

    selectedAvatar = playerProfile ? playerProfile.avatar : LB.AVATARS[0];
    renderAvatarPicker();
    $('input-player-name').value = playerProfile ? playerProfile.name : '';
    $('input-player-class').value = playerProfile ? (playerProfile.classCode || '') : '';
    $('name-error').classList.add('hidden');

    modal.classList.remove('hidden');
    setTimeout(() => $('input-player-name').focus(), 40);
  }

  function closeNameModal() {
    if (!playerProfile) return; // Mandatory gate when no profile exists
    $('name-modal').classList.add('hidden');
  }

  // ==================== START QUIZ SESSION ====================
  function startSession(customQuestions = null, overrideMode = null) {
    if (!playerProfile) {
      pendingStartAfterName = { customQuestions, overrideMode };
      openNameModal(false);
      return;
    }
    clearTimers();
    const mode = overrideMode || config.mode;
    let pool = customQuestions ? customQuestions.slice() : getScopedQuestions(config.scope);
    if (pool.length === 0) {
      alert('Không có câu hỏi nào trong phạm vi đã chọn!');
      return;
    }

    if (config.shuffleQ && !customQuestions) {
      pool = shuffleArray(pool);
    }
    const targetCount = customQuestions ? pool.length : Math.min(config.count, pool.length);
    const picked = pool.slice(0, targetCount);

    // Prepare each session item (preserving option shuffle mapping)
    const items = picked.map(q => {
      const origIndices = q.options.map((_, idx) => idx);
      const shouldShuffle = config.shuffleA && !q.noShuffleOptions;
      const order = shouldShuffle ? shuffleArray(origIndices) : origIndices;
      const mappedOptions = order.map(origIdx => ({
        origIdx,
        html: q.options[origIdx],
        diagram: q.optionDiagrams ? q.optionDiagrams[origIdx] : null
      }));
      const mappedCorrect = q.correct.map(cIdx => order.indexOf(cIdx)).sort((a, b) => a - b);

      return {
        q,
        options: mappedOptions,
        correct: mappedCorrect,
        selected: [],     // array of option indices (in displayed order)
        submitted: false,
        isCorrect: false,
        eliminated: [],   // indices hidden by 50:50
        pointsEarned: 0,
        timeSpent: 0
      };
    });

    session = {
      mode,
      items,
      index: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      powerups: { p5050: 1, p2x: 1, pFreeze: 1 },
      active2x: false,
      frozen: false,
      questionTimeLeft: 30,
      questionDuration: 30,
      examTimeLeft: items.length * 45, // 45s per question in exam mode
      finished: false
    };

    // Configure HUD visibility by mode
    const modeLabels = { game: '⚡ THI ĐẤU', study: '🎯 ÔN TẬP', exam: '⏱️ THI THỬ' };
    $('hud-mode-tag').textContent = modeLabels[mode];
    $('hud-streak').classList.toggle('hidden', mode !== 'game');
    $('hud-score').classList.toggle('hidden', mode !== 'game');
    $('hud-timer').classList.toggle('hidden', mode === 'study');
    $('btn-submit-exam').classList.toggle('hidden', mode !== 'exam');
    $('powerups-bar').classList.toggle('hidden', mode !== 'game');

    updatePowerupUI();
    showView('quiz');
    renderCurrentQuestion();

    if (mode === 'exam') {
      startExamTimer();
    }
  }

  function clearTimers() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (autoNextTimeout) { clearTimeout(autoNextTimeout); autoNextTimeout = null; }
  }

  // ==================== TIMERS ====================
  function startQuestionTimer(item) {
    clearTimers();
    if (!session || session.mode !== 'game' || item.submitted) return;
    const baseSec = (isVisualQuestion(item.q) || item.q.correct.length > 1) ? 45 : 30;
    session.questionDuration = baseSec;
    session.questionTimeLeft = baseSec;
    session.frozen = false;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
      if (!session || session.frozen) return;
      session.questionTimeLeft -= 1;
      item.timeSpent += 1;
      updateTimerDisplay();
      if (session.questionTimeLeft <= 0) {
        clearTimers();
        handleTimeUp();
      }
    }, 1000);
  }

  function startExamTimer() {
    clearTimers();
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      if (!session || session.finished) return;
      session.examTimeLeft -= 1;
      updateTimerDisplay();
      if (session.examTimeLeft <= 0) {
        clearTimers();
        finishSession();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const pill = $('hud-timer');
    const val = $('hud-timer-val');
    pill.classList.remove('danger', 'frozen');
    if (!session) return;

    if (session.mode === 'game') {
      val.textContent = session.frozen ? '❄️ Dừng' : `${session.questionTimeLeft}s`;
      if (session.frozen) pill.classList.add('frozen');
      else if (session.questionTimeLeft <= 7) pill.classList.add('danger');
    } else if (session.mode === 'exam') {
      val.textContent = formatMMSS(session.examTimeLeft);
      if (session.examTimeLeft <= 60) pill.classList.add('danger');
    }
  }

  function handleTimeUp() {
    if (!session) return;
    const item = session.items[session.index];
    if (item.submitted) return;
    finalizeAnswer(item, true);
  }

  // ==================== RENDER QUESTION ====================
  function renderCurrentQuestion() {
    if (!session) return;
    if (autoNextTimeout) { clearTimeout(autoNextTimeout); autoNextTimeout = null; }
    if (bannerTimeout) { clearTimeout(bannerTimeout); bannerTimeout = null; }
    $('feedback-banner').classList.add('hidden');
    if (session.mode === 'game') clearTimers();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const item = session.items[session.index];
    const q = item.q;
    const isMulti = item.correct.length > 1;

    // HUD counters
    $('hud-q-pos').textContent = `${session.index + 1} / ${session.items.length}`;
    const pct = ((session.index + 1) / session.items.length) * 100;
    $('quiz-progress-bar').style.width = `${pct}%`;
    $('hud-score-val').textContent = session.score.toLocaleString('vi-VN');
    $('hud-streak-val').textContent = session.streak;
    $('hud-streak').classList.toggle('hot', session.streak >= 3);

    // Bookmark button
    const isBm = store.bookmarks.includes(q.id);
    $('btn-bookmark-q').textContent = isBm ? '★' : '☆';
    $('btn-bookmark-q').classList.toggle('bookmarked', isBm);

    // Origin & multi badges
    $('q-origin-badge').textContent = `Câu ${q.id} • Loại ${q.part} • Trang ${q.page} PDF`;
    $('q-multi-badge').classList.toggle('hidden', !isMulti);
    if (isMulti) {
      $('q-multi-badge').textContent = `☑ Chọn ${item.correct.length} đáp án (theo dấu * tài liệu gốc)`;
    }

    // Question content & diagram
    $('q-text').innerHTML = q.question;
    const diagEl = $('q-diagram');
    if (q.diagram) {
      diagEl.innerHTML = window.QUIZ_DIAGRAMS.render(q.diagram);
      diagEl.classList.remove('hidden');
      window.QUIZ_DIAGRAMS.hydrateCanvases(diagEl);
    } else {
      diagEl.innerHTML = '';
      diagEl.classList.add('hidden');
    }

    // Animate question card smoothly
    const qCard = $('question-card');
    qCard.style.animation = 'none';
    void qCard.offsetWidth;
    qCard.style.animation = '';

    // Options grid
    const grid = $('options-grid');
    grid.className = 'options-grid';
    if (q.wideOptions) {
      grid.classList.add('wide-opts');
    } else if (item.options.length === 3 && !q.options.some(o => o.includes('mtx'))) {
      grid.classList.add('cols-3');
    }

    grid.innerHTML = item.options
      .map((opt, idx) => {
        const bodyHtml = opt.diagram
          ? window.QUIZ_DIAGRAMS.render(opt.diagram)
          : opt.html;
        return `<button class="opt-tile color-${idx % 4}" data-idx="${idx}" type="button">
          <span class="opt-key">${LETTERS[idx]}</span>
          <span class="opt-body">${bodyHtml}</span>
          <span class="opt-status-ico" aria-hidden="true"></span>
        </button>`;
      })
      .join('');

    grid.querySelectorAll('.opt-tile').forEach(btn => {
      btn.addEventListener('click', () => onOptionClick(Number(btn.dataset.idx)));
    });

    // Restore visual state if already answered or selected
    applyOptionStates(item);

    // Note box
    const noteEl = $('q-note-box');
    if (item.submitted && session.mode !== 'exam' && q.note) {
      const shuffleHint = (config.shuffleA && !q.noShuffleOptions) ? ' <em>(Chữ cái trong ghi chú tính theo thứ tự PDF gốc; đáp án hiển thị đang được trộn.)</em>' : '';
      noteEl.innerHTML = `💡 <strong>Ghi chú tài liệu gốc:</strong> ${q.note}${shuffleHint}`;
      noteEl.classList.remove('hidden');
    } else {
      noteEl.classList.add('hidden');
    }

    // Footer buttons
    updateFooterButtons(item);
    updatePowerupUI();

    if (session.mode === 'game' && !item.submitted) {
      startQuestionTimer(item);
    }
  }

  function applyOptionStates(item) {
    const grid = $('options-grid');
    const tiles = grid.querySelectorAll('.opt-tile');
    const isRevealed = item.submitted && session.mode !== 'exam';

    tiles.forEach((tile, idx) => {
      tile.classList.remove('is-selected', 'is-correct', 'is-wrong', 'is-dimmed', 'is-eliminated');
      const ico = tile.querySelector('.opt-status-ico');
      ico.textContent = '';

      if (item.eliminated.includes(idx) && !isRevealed) {
        tile.classList.add('is-eliminated');
        tile.disabled = true;
        return;
      }

      if (isRevealed) {
        tile.disabled = true;
        const isCorrectOpt = item.correct.includes(idx);
        const isSelectedOpt = item.selected.includes(idx);
        if (isCorrectOpt) {
          tile.classList.add('is-correct');
          ico.textContent = '✓';
        } else if (isSelectedOpt) {
          tile.classList.add('is-wrong');
          ico.textContent = '✕';
        } else {
          tile.classList.add('is-dimmed');
        }
      } else {
        tile.disabled = false;
        if (item.selected.includes(idx)) {
          tile.classList.add('is-selected');
          ico.textContent = '✓';
        }
      }
    });
  }

  function updateFooterButtons(item) {
    const isMulti = item.correct.length > 1;
    const isLast = session.index === session.items.length - 1;

    // Prev button in study & exam mode
    const showPrev = (session.mode === 'study' || session.mode === 'exam') && session.index > 0;
    $('btn-prev-q').classList.toggle('hidden', !showPrev);

    // Confirm button for multi-select in game/study before submit
    const showConfirm = isMulti && session.mode !== 'exam' && !item.submitted;
    $('btn-confirm-multi').classList.toggle('hidden', !showConfirm);
    $('btn-confirm-multi').disabled = item.selected.length === 0;

    // Next button
    const nextBtn = $('btn-next-q');
    if (session.mode === 'exam') {
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = isLast ? 'Xem lại / Nộp bài ✓' : 'Câu tiếp theo →';
    } else if (session.mode === 'study') {
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = isLast ? 'Hoàn thành & Xem kết quả 🏆' : 'Câu tiếp theo →';
    } else {
      // Game mode: show after submitting
      nextBtn.classList.toggle('hidden', !item.submitted);
      nextBtn.textContent = isLast ? 'Xem tổng kết 🏆' : 'Câu tiếp theo →';
    }
  }

  // ==================== INTERACTION ====================
  function onOptionClick(optIdx) {
    if (!session) return;
    const item = session.items[session.index];
    if (item.submitted && session.mode !== 'exam') return;
    if (item.eliminated.includes(optIdx)) return;

    const isMulti = item.correct.length > 1;

    if (session.mode === 'exam') {
      window.QUIZ_AUDIO.click();
      if (isMulti) {
        const pos = item.selected.indexOf(optIdx);
        if (pos >= 0) item.selected.splice(pos, 1);
        else item.selected.push(optIdx);
      } else {
        item.selected = [optIdx];
      }
      applyOptionStates(item);
      return;
    }

    // Game or Study mode
    if (isMulti) {
      window.QUIZ_AUDIO.click();
      const pos = item.selected.indexOf(optIdx);
      if (pos >= 0) item.selected.splice(pos, 1);
      else item.selected.push(optIdx);
      applyOptionStates(item);
      updateFooterButtons(item);
    } else {
      item.selected = [optIdx];
      finalizeAnswer(item, false);
    }
  }

  function finalizeAnswer(item, timedOut) {
    if (item.submitted) return;
    if (session.mode === 'game') clearTimers();

    item.submitted = true;
    const isRight = !timedOut && arraysEqualAsSet(item.selected, item.correct);
    item.isCorrect = isRight;

    // Update persistent bank progress
    const qid = item.q.id;
    if (isRight) {
      if (!store.mastered.includes(qid)) store.mastered.push(qid);
      store.wrong = store.wrong.filter(id => id !== qid);
    } else {
      if (!store.wrong.includes(qid)) store.wrong.push(qid);
    }

    if (isRight) {
      session.streak += 1;
      if (session.streak > session.bestStreak) session.bestStreak = session.streak;

      let pts = 0;
      if (session.mode === 'game') {
        const speedRatio = Math.max(0, session.questionTimeLeft / session.questionDuration);
        const base = 600 + Math.round(speedRatio * 400);
        const streakBonus = Math.min(session.streak - 1, 5) * 100;
        pts = (base + streakBonus) * (session.active2x ? 2 : 1);
        session.score += pts;
        item.pointsEarned = pts;
        if (session.score > store.bestScore) store.bestScore = session.score;
      }

      window.QUIZ_AUDIO.correct(session.streak);
      const praise = PRAISE_MSGS[Math.floor(Math.random() * PRAISE_MSGS.length)];
      const msg = session.mode === 'game'
        ? `${praise} +${pts.toLocaleString('vi-VN')} điểm${session.streak >= 3 ? ` • 🔥 Streak x${session.streak}` : ''}`
        : `✓ ${praise}`;
      showBanner(msg, 'ok');
      if (session.streak >= 3 || session.active2x) {
        confetti.burst(session.streak >= 5 ? 65 : 35);
      }
    } else {
      session.streak = 0;
      window.QUIZ_AUDIO.wrong();
      const rightLetters = item.correct.map(i => LETTERS[i]).join(', ');
      showBanner(
        timedOut ? `⏰ Hết giờ! Đáp án đúng: ${rightLetters}` : `✕ Chưa chính xác! Đáp án đúng: ${rightLetters}`,
        'err'
      );
    }

    session.active2x = false;
    saveStore();

    // Update HUD & UI
    $('hud-score-val').textContent = session.score.toLocaleString('vi-VN');
    $('hud-streak-val').textContent = session.streak;
    $('hud-streak').classList.toggle('hot', session.streak >= 3);
    applyOptionStates(item);

    if (item.q.note) {
      const noteEl = $('q-note-box');
      const shuffleHint = (config.shuffleA && !item.q.noShuffleOptions) ? ' <em>(Chữ cái trong ghi chú tính theo thứ tự PDF gốc; đáp án hiển thị đang được trộn.)</em>' : '';
      noteEl.innerHTML = `💡 <strong>Ghi chú tài liệu gốc:</strong> ${item.q.note}${shuffleHint}`;
      noteEl.classList.remove('hidden');
    }

    updateFooterButtons(item);
    updatePowerupUI();

    if (config.autoNext && session.mode !== 'exam') {
      autoNextTimeout = setTimeout(() => {
        goNextQuestion();
      }, isRight ? 1150 : 1900);
    }
  }

  function showBanner(text, type = 'ok') {
    const el = $('feedback-banner');
    el.textContent = text;
    el.className = `feedback-banner ${type}`;
    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(() => {
      el.classList.add('hidden');
    }, 1800);
  }

  function goNextQuestion() {
    if (!session) return;
    if (session.index < session.items.length - 1) {
      session.index += 1;
      renderCurrentQuestion();
    } else {
      if (session.mode === 'exam') {
        confirmSubmitExam();
      } else {
        finishSession();
      }
    }
  }

  function goPrevQuestion() {
    if (!session || session.index <= 0) return;
    session.index -= 1;
    renderCurrentQuestion();
  }

  function confirmSubmitExam() {
    const unanswered = session.items.filter(it => it.selected.length === 0).length;
    const msg = unanswered > 0
      ? `Bạn còn ${unanswered} câu chưa chọn đáp án. Bạn có chắc muốn nộp bài ngay bây giờ?`
      : 'Bạn đã hoàn thành tất cả các câu hỏi. Xác nhận nộp bài?';
    if (confirm(msg)) {
      finishSession();
    }
  }

  // ==================== POWER-UPS (GAME MODE) ====================
  function updatePowerupUI() {
    if (!session || session.mode !== 'game') return;
    const item = session.items[session.index];
    const locked = item.submitted;

    $('pu-5050-cnt').textContent = session.powerups.p5050;
    $('pu-2x-cnt').textContent = session.powerups.p2x;
    $('pu-freeze-cnt').textContent = session.powerups.pFreeze;

    // 50:50 only works if at least 2 wrong options exist and not already used on this question
    const wrongIndices = item.options
      .map((_, i) => i)
      .filter(i => !item.correct.includes(i) && !item.eliminated.includes(i));
    $('pu-5050').disabled = locked || session.powerups.p5050 <= 0 || wrongIndices.length < 2;
    $('pu-2x').disabled = locked || session.powerups.p2x <= 0 || session.active2x;
    $('pu-freeze').disabled = locked || session.powerups.pFreeze <= 0 || session.frozen;

    $('pu-2x').classList.toggle('active-pu', session.active2x);
    $('pu-freeze').classList.toggle('active-pu', session.frozen);
  }

  function usePowerup5050() {
    if (!session || session.mode !== 'game' || session.powerups.p5050 <= 0) return;
    const item = session.items[session.index];
    if (item.submitted) return;
    const wrongIndices = shuffleArray(
      item.options.map((_, i) => i).filter(i => !item.correct.includes(i))
    );
    if (wrongIndices.length < 2) return;
    const toRemove = wrongIndices.slice(0, Math.min(2, wrongIndices.length - 1) || 1);
    item.eliminated.push(...toRemove);
    item.selected = item.selected.filter(i => !toRemove.includes(i));
    session.powerups.p5050 -= 1;
    window.QUIZ_AUDIO.powerup();
    showBanner('✂️ Đã loại bỏ đáp án nhiễu!', 'info');
    applyOptionStates(item);
    updatePowerupUI();
  }

  function usePowerup2x() {
    if (!session || session.mode !== 'game' || session.powerups.p2x <= 0 || session.active2x) return;
    if (session.items[session.index].submitted) return;
    session.powerups.p2x -= 1;
    session.active2x = true;
    window.QUIZ_AUDIO.powerup();
    showBanner('⚡ Kích hoạt x2 Điểm cho câu này!', 'info');
    updatePowerupUI();
  }

  function usePowerupFreeze() {
    if (!session || session.mode !== 'game' || session.powerups.pFreeze <= 0 || session.frozen) return;
    if (session.items[session.index].submitted) return;
    session.powerups.pFreeze -= 1;
    session.frozen = true;
    window.QUIZ_AUDIO.powerup();
    showBanner('❄️ Đã đóng băng đồng hồ câu này!', 'info');
    updateTimerDisplay();
    updatePowerupUI();
  }

  // ==================== FINISH & RESULTS ====================
  function finishSession() {
    if (!session) return;
    clearTimers();
    session.finished = true;

    // Grade all items in exam mode (or unsubmitted items in study mode)
    if (session.mode === 'exam') {
      let curStreak = 0;
      session.items.forEach(item => {
        item.submitted = true;
        item.isCorrect = arraysEqualAsSet(item.selected, item.correct);
        const qid = item.q.id;
        if (item.isCorrect) {
          curStreak += 1;
          if (curStreak > session.bestStreak) session.bestStreak = curStreak;
          if (!store.mastered.includes(qid)) store.mastered.push(qid);
          store.wrong = store.wrong.filter(id => id !== qid);
        } else {
          curStreak = 0;
          if (!store.wrong.includes(qid)) store.wrong.push(qid);
        }
      });
      session.score = Math.round((session.items.filter(i => i.isCorrect).length / session.items.length) * 10000);
      saveStore();
    } else if (session.mode === 'study') {
      const answeredCorrect = session.items.filter(i => i.isCorrect).length;
      session.score = Math.round((answeredCorrect / session.items.length) * 10000);
    }

    const total = session.items.length;
    const correctCount = session.items.filter(i => i.isCorrect).length;
    const wrongCount = total - correctCount;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const scale10 = total > 0 ? ((correctCount / total) * 10).toFixed(1) : '0.0';

    const modeNames = { game: 'Thi Đấu Quizizz', study: 'Ôn Tập Tự Do', exam: 'Thi Thử Tính Giờ' };
    $('res-mode-sub').textContent = `${modeNames[session.mode]} • ${total} câu hỏi`;
    $('res-pct').textContent = `${pct}%`;
    $('res-score').textContent = session.score.toLocaleString('vi-VN');
    $('res-correct').textContent = correctCount;
    $('res-wrong').textContent = wrongCount;
    $('res-streak').textContent = session.bestStreak;
    $('res-scale10').textContent = scale10;

    // Grade badge & headline
    const badge = $('res-grade-badge');
    const headline = $('res-headline');
    const ring = $('res-ring-fg');
    if (pct >= 90) {
      badge.textContent = '🏆 XUẤT SẮC (A+)';
      headline.textContent = 'Đỉnh cao! Bạn gần như thuộc lòng toàn bộ Chương 3!';
      ring.style.stroke = '#22c55e';
    } else if (pct >= 75) {
      badge.textContent = '🌟 GIỎI (A/B+)';
      headline.textContent = 'Rất tốt! Kiến thức vững vàng, sẵn sàng đi thi!';
      ring.style.stroke = '#38bdf8';
    } else if (pct >= 55) {
      badge.textContent = '👍 KHÁ (B/C)';
      headline.textContent = 'Khởi đầu ổn! Hãy luyện lại các câu sai bên dưới nhé.';
      ring.style.stroke = '#fbbf24';
    } else {
      badge.textContent = '💪 CẦN ÔN THÊM';
      headline.textContent = 'Đừng lo! Xem lại đáp án và bấm luyện lại các câu sai ngay.';
      ring.style.stroke = '#f87171';
    }

    $('btn-retry-wrong').classList.toggle('hidden', wrongCount === 0);

    showView('result');

    // Animate accuracy ring
    const circumference = 2 * Math.PI * 58;
    ring.style.strokeDashoffset = circumference;
    requestAnimationFrame(() => {
      setTimeout(() => {
        ring.style.strokeDashoffset = circumference * (1 - pct / 100);
      }, 60);
    });

    window.QUIZ_AUDIO.finish(pct >= 60);
    if (pct >= 70) confetti.burst(95);

    // Submit score automatically to Leaderboard
    submitSessionToLeaderboard({
      mode: session.mode,
      scope: config.scope,
      score: session.score,
      correct: correctCount,
      total,
      bestStreak: session.bestStreak
    });

    // Render review list
    document.querySelectorAll('#review-filter-chips .chip').forEach(c => {
      c.classList.toggle('active', c.dataset.rf === 'all');
    });
    renderReviewList('all');
  }

  function renderReviewList(filter) {
    if (!session) return;
    const list = $('review-list');
    const items = session.items.filter(it => {
      if (filter === 'wrong') return !it.isCorrect;
      if (filter === 'correct') return it.isCorrect;
      return true;
    });

    if (items.length === 0) {
      list.innerHTML = `<div class="rev-card"><div class="rev-q" style="text-align:center;color:#94a3b8">Không có câu hỏi nào trong mục lọc này 🎉</div></div>`;
      return;
    }

    list.innerHTML = items
      .map(it => {
        const q = it.q;
        const statusCls = it.isCorrect ? 'ok' : (it.selected.length === 0 ? 'skip' : 'err');
        const statusTxt = it.isCorrect ? '✓ Đúng' : (it.selected.length === 0 ? '— Bỏ qua' : '✕ Sai');
        const diagHtml = q.diagram ? `<div class="q-diagram">${window.QUIZ_DIAGRAMS.render(q.diagram)}</div>` : '';

        const optsHtml = it.options
          .map((opt, idx) => {
            const isRight = it.correct.includes(idx);
            const isPicked = it.selected.includes(idx);
            const cls = isRight ? 'is-right' : (isPicked ? 'is-picked-wrong' : '');
            const tag = isRight ? ' ✓' : (isPicked ? ' ✕ (Bạn chọn)' : '');
            const body = opt.diagram ? window.QUIZ_DIAGRAMS.render(opt.diagram) : opt.html;
            return `<div class="rev-opt ${cls}">
              <span class="rev-opt-lbl">${LETTERS[idx]}/</span>
              <span>${body}${tag}</span>
            </div>`;
          })
          .join('');

        const noteHtml = q.note ? `<div class="q-note-box">💡 ${q.note}</div>` : '';
        return `<article class="rev-card ${it.isCorrect ? 'rev-ok' : 'rev-err'}">
          <div class="rev-top">
            <div class="rev-badges">
              <span class="q-origin-badge">Câu ${q.id} • Loại ${q.part} • Trang ${q.page}</span>
              <span class="rev-status ${statusCls}">${statusTxt}</span>
            </div>
            <button class="bank-reveal-btn" data-bm-rev="${q.id}" type="button">${store.bookmarks.includes(q.id) ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
          </div>
          <div class="rev-q">${q.question}</div>
          ${diagHtml}
          <div class="rev-opts">${optsHtml}</div>
          ${noteHtml}
        </article>`;
      })
      .join('');

    window.QUIZ_DIAGRAMS.hydrateCanvases(list);

    list.querySelectorAll('[data-bm-rev]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.bmRev);
        toggleBookmarkById(qid);
        btn.textContent = store.bookmarks.includes(qid) ? '★ Đã đánh dấu' : '☆ Đánh dấu';
      });
    });
  }

  // ==================== QUESTION MAP MODAL ====================
  function openMapModal() {
    if (!session) return;
    const grid = $('map-grid');
    grid.innerHTML = session.items
      .map((it, i) => {
        const classes = ['map-cell'];
        if (i === session.index) classes.push('m-cur');
        else if (session.mode === 'exam') {
          if (it.selected.length > 0) classes.push('m-sel');
        } else if (it.submitted) {
          classes.push(it.isCorrect ? 'm-ok' : 'm-err');
        }
        if (store.bookmarks.includes(it.q.id)) classes.push('m-star');
        return `<button class="${classes.join(' ')}" data-jump="${i}" type="button" title="Câu ${it.q.id} (PDF)">${i + 1}</button>`;
      })
      .join('');

    grid.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.jump);
        session.index = idx;
        closeMapModal();
        renderCurrentQuestion();
      });
    });

    $('map-modal').classList.remove('hidden');
  }

  function closeMapModal() {
    $('map-modal').classList.add('hidden');
  }

  // ==================== BOOKMARKS ====================
  function toggleBookmarkById(qid) {
    const idx = store.bookmarks.indexOf(qid);
    if (idx >= 0) store.bookmarks.splice(idx, 1);
    else store.bookmarks.push(qid);
    saveStore();
    if (session && session.items[session.index].q.id === qid) {
      const isBm = store.bookmarks.includes(qid);
      $('btn-bookmark-q').textContent = isBm ? '★' : '☆';
      $('btn-bookmark-q').classList.toggle('bookmarked', isBm);
    }
  }

  // ==================== QUESTION BANK VIEW ====================
  function getFilteredBankQuestions() {
    let list = getScopedQuestions(bankState.filter);
    const q = bankState.query.trim().toLowerCase();
    if (q) {
      list = list.filter(item => {
        if (String(item.id) === q || `câu ${item.id}` === q) return true;
        const hay = (stripHtml(item.question) + ' ' + item.options.map(stripHtml).join(' ')).toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }

  function renderBank() {
    const items = getFilteredBankQuestions();
    $('bank-count-line').textContent = `Hiển thị ${items.length} / ${ALL_QUESTIONS.length} câu hỏi`;

    const listEl = $('bank-list');
    if (items.length === 0) {
      listEl.innerHTML = `<div class="rev-card rev-bank"><div class="rev-q" style="text-align:center;color:#94a3b8">Không tìm thấy câu hỏi nào khớp với từ khóa.</div></div>`;
      return;
    }

    listEl.innerHTML = items
      .map(q => {
        const showAns = bankState.showAnswers || bankState.revealedIds.has(q.id);
        const isBm = store.bookmarks.includes(q.id);
        const isMulti = q.correct.length > 1;
        const diagHtml = q.diagram ? `<div class="q-diagram">${window.QUIZ_DIAGRAMS.render(q.diagram)}</div>` : '';

        const optsHtml = q.options
          .map((opt, idx) => {
            const isRight = q.correct.includes(idx);
            const body = q.optionDiagrams ? window.QUIZ_DIAGRAMS.render(q.optionDiagrams[idx]) : opt;
            return `<div class="rev-opt ${showAns && isRight ? 'is-right' : ''}">
              <span class="rev-opt-lbl">${LETTERS[idx]}${showAns && isRight ? '*' : ''}/</span>
              <span>${body}</span>
            </div>`;
          })
          .join('');

        const noteHtml = q.note && showAns ? `<div class="q-note-box">💡 ${q.note}</div>` : '';
        return `<article class="rev-card rev-bank">
          <div class="rev-top">
            <div class="rev-badges">
              <span class="q-origin-badge">Câu ${q.id} • Loại ${q.part} • Trang ${q.page}</span>
              ${isMulti ? `<span class="q-multi-badge">☑ ${q.correct.length} đáp án (*)</span>` : ''}
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              ${!bankState.showAnswers ? `<button class="bank-reveal-btn" data-reveal-q="${q.id}" type="button">${showAns ? '🙈 Ẩn đáp án' : '👁️ Xem đáp án'}</button>` : ''}
              <button class="bank-reveal-btn" data-bm-bank="${q.id}" type="button">${isBm ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
            </div>
          </div>
          <div class="rev-q">${q.question}</div>
          ${diagHtml}
          <div class="rev-opts ${q.wideOptions ? 'wide-opts' : ''}">${optsHtml}</div>
          ${noteHtml}
        </article>`;
      })
      .join('');

    window.QUIZ_DIAGRAMS.hydrateCanvases(listEl);

    listEl.querySelectorAll('[data-reveal-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.revealQ);
        if (bankState.revealedIds.has(qid)) bankState.revealedIds.delete(qid);
        else bankState.revealedIds.add(qid);
        renderBank();
      });
    });

    listEl.querySelectorAll('[data-bm-bank]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.bmBank);
        toggleBookmarkById(qid);
        renderBank();
      });
    });
  }

  function openBank() {
    showView('bank');
    renderBank();
  }

  // ==================== PUBLIC LEADERBOARD ====================
  function formatTimeAgo(iso) {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '—';
    const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
    if (diffSec < 60) return 'Vừa xong';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const mi = String(dt.getMinutes()).padStart(2, '0');
    return `${hh}:${mi} ${dd}/${mm}`;
  }

  async function refreshLeaderboardCountBadge() {
    const res = await LB.fetchAll();
    lbState.entries = res.entries;
    lbState.source = res.source;
    const uniqueCount = LB.dedupeBestPerPlayer(res.entries, 'score').length;
    $('lb-count-badge').textContent = uniqueCount;
  }

  async function submitSessionToLeaderboard(payload) {
    const banner = $('res-rank-banner');
    if (!playerProfile) {
      banner.classList.add('hidden');
      return;
    }
    banner.textContent = '⏳ Đang lưu thành tích vào Bảng Xếp Hạng...';
    banner.classList.remove('hidden');

    const res = await LB.submit({
      name: playerProfile.name,
      classCode: playerProfile.classCode,
      avatar: playerProfile.avatar,
      ...payload
    });

    const syncTag = res.syncedCloud
      ? ' (đã đồng bộ công khai trực tuyến)'
      : '';
    const rankTxt = res.rank
      ? `Hạng hiện tại: <strong>#${res.rank} / ${res.totalPlayers}</strong> người chơi`
      : 'Đã lưu thành công';
    banner.innerHTML = `🏆 Đã ghi nhận thành tích của <strong>${playerProfile.avatar} ${escapeHtml(playerProfile.name)}</strong> — ${rankTxt}${syncTag}!`;
    refreshLeaderboardCountBadge();
  }

  async function openLeaderboard() {
    showView('leaderboard');
    $('lb-sync-status').textContent = '⏳ Đang tải bảng xếp hạng...';
    const res = await LB.fetchAll();
    lbState.entries = res.entries;
    lbState.source = res.source;
    if (res.source === 'cloud') {
      $('lb-sync-status').textContent = '🌐 Đã đồng bộ công khai trực tuyến giữa tất cả người chơi';
    } else if (res.source === 'local-fallback') {
      $('lb-sync-status').textContent = '⚠️ Tạm dùng dữ liệu trên máy (mất kết nối máy chủ bảng xếp hạng)';
    } else {
      $('lb-sync-status').textContent = '🏆 Bảng thành tích chung (lưu trên trình duyệt • sẵn sàng kết nối Google Sheets đồng bộ mọi máy)';
    }
    $('lb-count-badge').textContent = LB.dedupeBestPerPlayer(res.entries, 'score').length;
    renderLeaderboard();
  }

  function renderLeaderboard() {
    let list = lbState.entries.slice();
    if (lbState.modeFilter !== 'all') {
      list = list.filter(e => e.mode === lbState.modeFilter);
    }
    if (lbState.bestOnly) {
      list = LB.dedupeBestPerPlayer(list, lbState.sortBy);
    } else {
      list = LB.sortEntries(list, lbState.sortBy);
    }

    const q = lbState.query.trim().toLowerCase();
    const filtered = q
      ? list.filter(e =>
          e.name.toLowerCase().includes(q) ||
          (e.classCode || '').toLowerCase().includes(q)
        )
      : list;

    const podiumEl = $('lb-podium');
    const listEl = $('lb-list');
    const modeNames = { game: '⚡ Thi Đấu', exam: '⏱️ Thi Thử', study: '🎯 Ôn Tập' };

    $('lb-meta-line').textContent = lbState.bestOnly
      ? `Hiển thị ${filtered.length} người chơi (mỗi người lấy thành tích cao nhất)`
      : `Hiển thị ${filtered.length} lượt hoàn thành`;

    if (filtered.length === 0) {
      podiumEl.innerHTML = '';
      listEl.innerHTML = `<div class="lb-empty">
        <div class="lb-empty-ico">🏆</div>
        <div><strong>Chưa có thành tích nào trong mục này!</strong><br/>Hãy hoàn thành một lượt làm bài để trở thành người đầu tiên lên Bảng Xếp Hạng.</div>
        <button class="cta-btn" type="button" id="btn-lb-empty-go">⚡ Làm bài ngay</button>
      </div>`;
      const goBtn = $('btn-lb-empty-go');
      if (goBtn) goBtn.addEventListener('click', () => { updateLobbyStats(); showView('lobby'); });
      return;
    }

    // Top 3 Podium (always based on top 3 of filtered view when not searching)
    const top3 = filtered.slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    podiumEl.innerHTML = top3
      .map((e, i) => `<div class="podium-card podium-${i + 1}">
        ${i === 0 ? '<div class="podium-crown">👑</div>' : ''}
        <div class="podium-medal">${medals[i]}</div>
        <div class="podium-avatar">${escapeHtml(e.avatar)}</div>
        <div class="podium-name" title="${escapeHtml(e.name)}">${escapeHtml(e.name)}</div>
        <div class="podium-cls">${e.classCode ? escapeHtml(e.classCode) : modeNames[e.mode]}</div>
        <div class="podium-score">${e.score.toLocaleString('vi-VN')} đ</div>
        <div class="podium-sub">${e.correct}/${e.total} (${e.pct}%) &bull; ${e.scale10}/10</div>
      </div>`)
      .join('');

    const myKey = playerProfile
      ? `${playerProfile.name.toLowerCase()}|${(playerProfile.classCode || '').toLowerCase()}`
      : '';

    const headRow = `<div class="lb-row lb-head">
      <div style="text-align:center">Hạng</div>
      <div>Người chơi</div>
      <div>Chế độ</div>
      <div>Điểm số</div>
      <div>Đúng / Tổng</div>
      <div>Hệ 10</div>
      <div>Streak</div>
      <div style="text-align:right">Thời gian</div>
    </div>`;

    const rowsHtml = filtered
      .map((e, i) => {
        const rankLabel = i < 3 ? medals[i] : `#${i + 1}`;
        const rowKey = `${e.name.toLowerCase()}|${(e.classCode || '').toLowerCase()}`;
        const isMe = Boolean(myKey && rowKey === myKey);
        return `<div class="lb-row ${isMe ? 'is-me' : ''}">
          <div class="lb-rank">${rankLabel}</div>
          <div class="lb-player">
            <div class="lb-av">${escapeHtml(e.avatar)}</div>
            <div class="lb-pinfo">
              <div class="lb-pname">${escapeHtml(e.name)}${isMe ? '<span class="me-tag">Bạn</span>' : ''}</div>
              <div class="lb-pcls">${e.classCode ? escapeHtml(e.classCode) : 'Thí sinh PTIT'}</div>
            </div>
          </div>
          <div class="lb-mode-col"><span class="lb-mode-pill m-${e.mode}">${modeNames[e.mode]}</span></div>
          <div class="lb-num lb-score-val">${e.score.toLocaleString('vi-VN')}</div>
          <div class="lb-num lb-acc-col">${e.correct}/${e.total} (${e.pct}%)</div>
          <div class="lb-num lb-s10-val">${e.scale10}</div>
          <div class="lb-num lb-streak-col">🔥 ${e.bestStreak}</div>
          <div class="lb-time">${formatTimeAgo(e.createdAt)}</div>
        </div>`;
      })
      .join('');

    listEl.innerHTML = headRow + rowsHtml;
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Sound toggles, profile, leaderboard & reset
    $('btn-sound-lobby').addEventListener('click', toggleSound);
    $('btn-sound-quiz').addEventListener('click', toggleSound);
    $('btn-open-bank-top').addEventListener('click', openBank);
    $('btn-open-leaderboard-top').addEventListener('click', openLeaderboard);
    $('btn-res-leaderboard').addEventListener('click', openLeaderboard);
    $('btn-lb-home').addEventListener('click', () => { updateLobbyStats(); showView('lobby'); });
    $('btn-lb-refresh').addEventListener('click', openLeaderboard);

    // Player profile modal
    $('btn-player-profile').addEventListener('click', () => openNameModal(true));
    $('btn-close-name-modal').addEventListener('click', closeNameModal);
    $('name-modal').addEventListener('click', e => {
      if (e.target.id === 'name-modal' && playerProfile) closeNameModal();
    });
    $('name-form').addEventListener('submit', e => {
      e.preventDefault();
      const rawName = $('input-player-name').value;
      const rawClass = $('input-player-class').value;
      const saved = LB.saveProfile(rawName, rawClass, selectedAvatar);
      if (!saved) {
        $('name-error').classList.remove('hidden');
        $('input-player-name').focus();
        return;
      }
      playerProfile = saved;
      window.QUIZ_AUDIO.correct(1);
      renderPlayerBadge();
      $('name-modal').classList.add('hidden');
      if (pendingStartAfterName) {
        const pending = pendingStartAfterName;
        pendingStartAfterName = null;
        startSession(pending.customQuestions, pending.overrideMode);
      }
    });

    // Leaderboard filters
    $('lb-search').addEventListener('input', e => {
      lbState.query = e.target.value;
      renderLeaderboard();
    });
    $('lb-best-only').addEventListener('change', e => {
      lbState.bestOnly = e.target.checked;
      renderLeaderboard();
    });
    document.querySelectorAll('#lb-mode-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#lb-mode-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        lbState.modeFilter = chip.dataset.lbm;
        renderLeaderboard();
      });
    });
    document.querySelectorAll('#lb-sort-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#lb-sort-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        lbState.sortBy = chip.dataset.lbs;
        renderLeaderboard();
      });
    });

    $('btn-reset-progress').addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn đặt lại toàn bộ điểm cá nhân, danh sách câu sai và đánh dấu ⭐ về 0?')) {
        store = { mastered: [], wrong: [], bookmarks: [], bestScore: 0, sound: store.sound };
        saveStore();
        updateLobbyStats();
      }
    });

    // Mode selection
    document.querySelectorAll('#mode-grid .mode-card').forEach(card => {
      card.addEventListener('click', () => {
        window.QUIZ_AUDIO.click();
        const m = card.dataset.mode;
        if (m === 'bank') {
          openBank();
          return;
        }
        config.mode = m;
        document.querySelectorAll('#mode-grid .mode-card').forEach(c => {
          c.classList.toggle('selected', c.dataset.mode === m);
        });
        updateStartSummary();
      });
    });

    // Scope chips
    document.querySelectorAll('#scope-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.disabled) return;
        window.QUIZ_AUDIO.click();
        config.scope = chip.dataset.scope;
        document.querySelectorAll('#scope-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        updateStartSummary();
      });
    });

    // Count chips
    document.querySelectorAll('#count-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        window.QUIZ_AUDIO.click();
        config.count = Number(chip.dataset.count);
        document.querySelectorAll('#count-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        updateStartSummary();
      });
    });

    // Toggles
    $('opt-shuffle-q').addEventListener('change', e => { config.shuffleQ = e.target.checked; });
    $('opt-shuffle-a').addEventListener('change', e => { config.shuffleA = e.target.checked; });
    $('opt-auto-next').addEventListener('change', e => { config.autoNext = e.target.checked; });

    // Start Quiz
    $('btn-start-quiz').addEventListener('click', () => {
      window.QUIZ_AUDIO.click();
      startSession();
    });

    // Quiz Arena HUD & Actions
    $('btn-exit-quiz').addEventListener('click', () => {
      if (session && !session.finished && !confirm('Thoát phiên làm bài hiện tại và quay về trang chủ?')) {
        return;
      }
      clearTimers();
      session = null;
      updateLobbyStats();
      showView('lobby');
    });

    $('btn-open-map').addEventListener('click', openMapModal);
    $('btn-close-map').addEventListener('click', closeMapModal);
    $('map-modal').addEventListener('click', e => {
      if (e.target.id === 'map-modal') closeMapModal();
    });

    $('btn-bookmark-q').addEventListener('click', () => {
      if (!session) return;
      window.QUIZ_AUDIO.click();
      toggleBookmarkById(session.items[session.index].q.id);
    });

    $('btn-submit-exam').addEventListener('click', confirmSubmitExam);
    $('btn-prev-q').addEventListener('click', goPrevQuestion);
    $('btn-next-q').addEventListener('click', goNextQuestion);
    $('btn-confirm-multi').addEventListener('click', () => {
      if (!session) return;
      const item = session.items[session.index];
      if (!item.submitted && item.selected.length > 0) {
        finalizeAnswer(item, false);
      }
    });

    // Power-ups
    $('pu-5050').addEventListener('click', usePowerup5050);
    $('pu-2x').addEventListener('click', usePowerup2x);
    $('pu-freeze').addEventListener('click', usePowerupFreeze);

    // Results screen
    $('btn-res-home').addEventListener('click', () => { updateLobbyStats(); showView('lobby'); });
    $('btn-res-lobby').addEventListener('click', () => { updateLobbyStats(); showView('lobby'); });
    $('btn-play-again').addEventListener('click', () => startSession());
    $('btn-retry-wrong').addEventListener('click', () => {
      if (!session) return;
      const wrongQs = session.items.filter(i => !i.isCorrect).map(i => i.q);
      if (wrongQs.length > 0) startSession(wrongQs, 'study');
    });

    document.querySelectorAll('#review-filter-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#review-filter-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderReviewList(chip.dataset.rf);
      });
    });

    // Bank screen
    $('btn-bank-home').addEventListener('click', () => { updateLobbyStats(); showView('lobby'); });
    $('btn-bank-practice').addEventListener('click', () => {
      const filtered = getFilteredBankQuestions();
      if (filtered.length === 0) return;
      startSession(filtered, 'study');
    });

    $('bank-search').addEventListener('input', e => {
      bankState.query = e.target.value;
      renderBank();
    });

    $('bank-show-answers').addEventListener('change', e => {
      bankState.showAnswers = e.target.checked;
      bankState.revealedIds.clear();
      renderBank();
    });

    document.querySelectorAll('#bank-filter-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#bank-filter-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        bankState.filter = chip.dataset.bf;
        renderBank();
      });
    });

    // Keyboard shortcuts inside Quiz Arena
    document.addEventListener('keydown', e => {
      if (!$('view-quiz').classList.contains('active') || !session) return;
      if (!$('map-modal').classList.contains('hidden')) {
        if (e.key === 'Escape') closeMapModal();
        return;
      }

      const key = e.key.toLowerCase();
      const item = session.items[session.index];

      const mapIdx = { '1': 0, 'a': 0, '2': 1, 'b': 1, '3': 2, 'c': 2, '4': 3, 'd': 3 };
      if (key in mapIdx && mapIdx[key] < item.options.length) {
        e.preventDefault();
        onOptionClick(mapIdx[key]);
      } else if (key === 'enter' || key === ' ') {
        e.preventDefault();
        if (item.correct.length > 1 && session.mode !== 'exam' && !item.submitted) {
          if (item.selected.length > 0) finalizeAnswer(item, false);
        } else if (item.submitted || session.mode !== 'game') {
          goNextQuestion();
        }
      } else if (key === 'arrowright') {
        if (item.submitted || session.mode !== 'game') goNextQuestion();
      } else if (key === 'arrowleft') {
        if (session.mode !== 'game') goPrevQuestion();
      } else if (key === 's') {
        toggleBookmarkById(item.q.id);
      }
    });
  }

  // ==================== INIT ====================
  syncSoundIcons();
  renderPlayerBadge();
  updateLobbyStats();
  refreshLeaderboardCountBadge();
  bindEvents();

  // Require entering a player name immediately on first visit
  if (!playerProfile) {
    openNameModal(false);
  }
})();
