// QuizPTIT — Shared Leaderboard & Player Profile Service
// Hỗ trợ đồng bộ Bảng Xếp Hạng công khai đa thiết bị qua Google Apps Script Web App
// và tự động lưu dự phòng cục bộ (localStorage) khi chưa gắn URL đồng bộ.

window.QUIZ_LEADERBOARD = (function () {
  // =========================================================================
  // DÁN URL GOOGLE APPS SCRIPT WEB APP VÀO ĐÂY ĐỂ ĐỒNG BỘ CÔNG KHAI ĐA THIẾT BỊ
  // (Xem file google-apps-script/LeaderboardScript.gs — thao tác mất ~1 phút)
  // Ví dụ: 'https://script.google.com/macros/s/AKfycb.../exec'
  // =========================================================================
  const PUBLIC_API_URL = 'https://script.google.com/macros/s/AKfycbz4MJdt8EOcZOoiTI6wtLC4KcN5fO_UG18NwQvVQZZpbKPLDcLXcaroUzox9sWEJqktgA/exec';

  const PROFILE_KEY = 'quiz_ptit_player_profile_v1';
  const LOCAL_BOARD_KEY = 'quiz_ptit_leaderboard_v1';
  const AVATARS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🦉', '🚀', '⚡', '🎓', '🐉'];

  function normalizeName(s) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  function normalizeClass(s) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && normalizeName(p.name).length >= 2) {
          return {
            name: normalizeName(p.name),
            classCode: normalizeClass(p.classCode || ''),
            avatar: AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0]
          };
        }
      }
    } catch (_) {}
    return null;
  }

  function saveProfile(name, classCode = '', avatar = AVATARS[0]) {
    const cleanName = normalizeName(name);
    if (cleanName.length < 2) return null;
    const profile = {
      name: cleanName,
      classCode: normalizeClass(classCode),
      avatar: AVATARS.includes(avatar) ? avatar : AVATARS[0]
    };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (_) {}
    return profile;
  }

  function loadLocalEntries() {
    try {
      const raw = localStorage.getItem(LOCAL_BOARD_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }

  function saveLocalEntries(entries) {
    try {
      localStorage.setItem(LOCAL_BOARD_KEY, JSON.stringify(entries.slice(0, 300)));
    } catch (_) {}
  }

  function isCloudEnabled() {
    return Boolean(PUBLIC_API_URL && PUBLIC_API_URL.startsWith('https://'));
  }

  function sanitizeEntry(raw) {
    const total = Math.max(1, Math.min(139, Number(raw.total) || 1));
    const correct = Math.max(0, Math.min(total, Number(raw.correct) || 0));
    const pct = Math.round((correct / total) * 100);
    const scale10 = Number(((correct / total) * 10).toFixed(1));
    const score = Math.max(0, Math.min(300000, Math.round(Number(raw.score) || 0)));
    const bestStreak = Math.max(0, Math.min(139, Math.round(Number(raw.bestStreak) || 0)));
    const mode = ['game', 'study', 'exam'].includes(raw.mode) ? raw.mode : 'game';

    return {
      id: String(raw.id || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
      name: normalizeName(raw.name) || 'Ẩn danh',
      classCode: normalizeClass(raw.classCode || ''),
      avatar: AVATARS.includes(raw.avatar) ? raw.avatar : AVATARS[0],
      mode,
      scope: String(raw.scope || 'all').slice(0, 24),
      score,
      correct,
      total,
      pct,
      scale10,
      bestStreak,
      createdAt: raw.createdAt || new Date().toISOString()
    };
  }

  function sortEntries(entries, sortBy = 'score') {
    const arr = entries.slice();
    arr.sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'scale10') {
        if (b.scale10 !== a.scale10) return b.scale10 - a.scale10;
        if (b.total !== a.total) return b.total - a.total;
        if (b.score !== a.score) return b.score - a.score;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      // Default: score -> scale10 -> correct -> latest
      if (b.score !== a.score) return b.score - a.score;
      if (b.scale10 !== a.scale10) return b.scale10 - a.scale10;
      if (b.correct !== a.correct) return b.correct - a.correct;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return arr;
  }

  function dedupeBestPerPlayer(entries, sortBy = 'score') {
    const sorted = sortEntries(entries, sortBy);
    const seen = new Set();
    const out = [];
    for (const item of sorted) {
      const key = `${item.name.toLowerCase()}|${(item.classCode || '').toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  }

  async function fetchAll() {
    const local = loadLocalEntries().map(sanitizeEntry);

    if (!isCloudEnabled()) {
      return { entries: sortEntries(local, 'score'), source: 'local', error: null };
    }

    try {
      const url = `${PUBLIC_API_URL}${PUBLIC_API_URL.includes('?') ? '&' : '?'}t=${Date.now()}`;
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const cloudList = Array.isArray(data.entries)
        ? data.entries.map(sanitizeEntry)
        : Array.isArray(data)
          ? data.map(sanitizeEntry)
          : [];
      saveLocalEntries(cloudList);
      return { entries: sortEntries(cloudList, 'score'), source: 'cloud', error: null };
    } catch (err) {
      return { entries: sortEntries(local, 'score'), source: 'local-fallback', error: String(err.message || err) };
    }
  }

  async function submit(rawEntry) {
    const entry = sanitizeEntry(rawEntry);

    // Always store immediately in local cache so UI never lags
    const local = loadLocalEntries().map(sanitizeEntry);
    local.unshift(entry);
    saveLocalEntries(local);

    let syncedCloud = false;
    let error = null;

    if (isCloudEnabled()) {
      try {
        // Use text/plain;charset=utf-8 to avoid CORS OPTIONS preflight on Google Apps Script
        const res = await fetch(PUBLIC_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(entry),
          redirect: 'follow'
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        syncedCloud = true;
      } catch (err) {
        error = String(err.message || err);
      }
    }

    // Re-fetch or compute rank
    const board = await fetchAll();
    const ranked = dedupeBestPerPlayer(board.entries, 'score');
    const key = `${entry.name.toLowerCase()}|${(entry.classCode || '').toLowerCase()}`;
    const rankIdx = ranked.findIndex(
      e => `${e.name.toLowerCase()}|${(e.classCode || '').toLowerCase()}` === key
    );

    return {
      entry,
      syncedCloud,
      source: board.source,
      rank: rankIdx >= 0 ? rankIdx + 1 : null,
      totalPlayers: ranked.length,
      error
    };
  }

  function clearLocalBoard() {
    try {
      localStorage.removeItem(LOCAL_BOARD_KEY);
    } catch (_) {}
  }

  return {
    AVATARS,
    isCloudEnabled,
    loadProfile,
    saveProfile,
    fetchAll,
    submit,
    sortEntries,
    dedupeBestPerPlayer,
    clearLocalBoard
  };
})();
