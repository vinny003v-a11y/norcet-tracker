/* NORCET Tracker - Offline Study & Lecture Tracker */
(function () {
  "use strict";

  const STORAGE_KEY = "norcet_tracker_v1";
  const HAS_ANDROID = typeof window.AndroidBridge === "object" && window.AndroidBridge !== null;

  const COLORS = [
    "#0F766E", // Teal
    "#0284C7", // Sky Blue
    "#DC2626", // Crimson (Cardio/Emergency)
    "#7C3AED", // Violet
    "#D97706", // Amber
    "#059669", // Emerald
    "#DB2777", // Pink (OBG)
    "#4F46E5", // Indigo
    "#EA580C", // Orange
    "#0891B2", // Cyan
    "#475569", // Slate
    "#65A30D", // Lime
  ];

  const ICONS = {
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  };

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function makeDefaultLectures(count) {
    const out = [];
    for (let i = 1; i <= count; i++) {
      out.push({ n: i, done: false, imp: false, note: "" });
    }
    return out;
  }

  function defaultSubjectsTemplate() {
    return [
      {
        id: "sub_msn",
        name: "Medical-Surgical Nursing",
        code: "MSN",
        color: "#DC2626",
        chapters: [
          {
            id: "ch_cvs",
            name: "Cardiovascular System",
            totalLectures: 40,
            lectures: makeDefaultLectures(40),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "Example chapter — +1 dabakar ya Lectures khol kar progress track karein.",
            updatedAt: Date.now(),
          },
          {
            id: "ch_resp",
            name: "Respiratory System",
            totalLectures: 22,
            lectures: makeDefaultLectures(22),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 1000,
          },
          {
            id: "ch_renal",
            name: "Renal & Urology",
            totalLectures: 18,
            lectures: makeDefaultLectures(18),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 2000,
          },
        ],
      },
      {
        id: "sub_fon",
        name: "Fundamentals of Nursing",
        code: "FON",
        color: "#0F766E",
        chapters: [
          {
            id: "ch_vitals",
            name: "Vital Signs & Assessment",
            totalLectures: 12,
            lectures: makeDefaultLectures(12),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 3000,
          },
          {
            id: "ch_fluids",
            name: "Fluid & Electrolytes",
            totalLectures: 15,
            lectures: makeDefaultLectures(15),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 4000,
          },
        ],
      },
      {
        id: "sub_obg",
        name: "Obstetrics & Gynaecology",
        code: "OBG",
        color: "#DB2777",
        chapters: [
          {
            id: "ch_anc",
            name: "Antenatal Care",
            totalLectures: 18,
            lectures: makeDefaultLectures(18),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 5000,
          },
          {
            id: "ch_labour",
            name: "Labour & Delivery",
            totalLectures: 20,
            lectures: makeDefaultLectures(20),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 6000,
          },
        ],
      },
      {
        id: "sub_chn",
        name: "Community Health Nursing",
        code: "CHN",
        color: "#059669",
        chapters: [
          {
            id: "ch_epi",
            name: "Epidemiology",
            totalLectures: 14,
            lectures: makeDefaultLectures(14),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 7000,
          },
          {
            id: "ch_imm",
            name: "Immunization & Programs",
            totalLectures: 16,
            lectures: makeDefaultLectures(16),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 8000,
          },
        ],
      },
      {
        id: "sub_ped",
        name: "Pediatrics (Child Health)",
        code: "PED",
        color: "#0284C7",
        chapters: [
          {
            id: "ch_growth",
            name: "Growth & Development",
            totalLectures: 12,
            lectures: makeDefaultLectures(12),
            notesDone: false,
            pyqDone: false,
            needsRevision: false,
            revisions: 0,
            targetDate: "",
            notes: "",
            updatedAt: Date.now() - 9000,
          },
        ],
      },
      {
        id: "sub_pharm",
        name: "Pharmacology",
        code: "PHARM",
        color: "#7C3AED",
        chapters: [],
      },
      {
        id: "sub_psy",
        name: "Psychiatry (Mental Health)",
        code: "PSY",
        color: "#4F46E5",
        chapters: [],
      },
      {
        id: "sub_micro",
        name: "Microbiology",
        code: "MICRO",
        color: "#D97706",
        chapters: [],
      },
      {
        id: "sub_anat",
        name: "Anatomy & Physiology",
        code: "ANAT",
        color: "#0891B2",
        chapters: [],
      },
      {
        id: "sub_nut",
        name: "Nutrition",
        code: "NUT",
        color: "#65A30D",
        chapters: [],
      },
      {
        id: "sub_res",
        name: "Nursing Research & Mgmt",
        code: "NRM",
        color: "#475569",
        chapters: [],
      },
      {
        id: "sub_gk",
        name: "GK, Reasoning & Aptitude",
        code: "GK",
        color: "#EA580C",
        chapters: [],
      },
    ];
  }

  function defaultReminders() {
    return {
      enabled1: false,
      time1: "20:00",
      enabled2: false,
      time2: "08:00",
      message: "Chalo aaj ke lectures complete karein!",
    };
  }

  function createInitialState() {
    return {
      version: 2,
      settings: {
        examName: "NORCET",
        examDate: "",
        dailyGoal: 4,
        theme: "light",
        reminders: defaultReminders(),
      },
      activity: {}, // { "YYYY-MM-DD": number }
      subjects: defaultSubjectsTemplate(),
    };
  }

  function normalizeChapter(ch) {
    const total = Math.max(1, Math.min(500, parseInt(ch.totalLectures, 10) || 1));
    const existing = Array.isArray(ch.lectures) ? ch.lectures : [];
    const byNum = new Map();
    for (const l of existing) {
      const n = parseInt(l.n, 10);
      if (n >= 1 && n <= total) {
        byNum.set(n, {
          n,
          done: !!l.done,
          imp: !!l.imp,
          note: typeof l.note === "string" ? l.note : "",
        });
      }
    }
    const lectures = [];
    for (let i = 1; i <= total; i++) {
      lectures.push(byNum.get(i) || { n: i, done: false, imp: false, note: "" });
    }
    return {
      id: ch.id || uid("ch"),
      name: String(ch.name || "Untitled Chapter"),
      totalLectures: total,
      dailyPace: Math.max(0, Math.min(50, parseInt(ch.dailyPace, 10) || 0)),
      lectures,
      notesDone: !!ch.notesDone,
      pyqDone: !!ch.pyqDone,
      needsRevision: !!ch.needsRevision,
      revisions: Math.max(0, parseInt(ch.revisions, 10) || 0),
      targetDate: typeof ch.targetDate === "string" ? ch.targetDate : "",
      targetTime: typeof ch.targetTime === "string" ? ch.targetTime : "",
      notes: typeof ch.notes === "string" ? ch.notes : "",
      updatedAt: ch.updatedAt || Date.now(),
    };
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== "object") return createInitialState();
    const s = raw.settings || {};
    const r = s.reminders || {};
    const subjects = Array.isArray(raw.subjects)
      ? raw.subjects.map((sub, idx) => ({
          id: sub.id || uid("sub"),
          name: String(sub.name || "Subject"),
          code: String(sub.code || sub.name?.slice(0, 4) || "SUB").toUpperCase().slice(0, 6),
          color: COLORS.includes(sub.color) ? sub.color : (typeof sub.color === "string" && /^#[0-9a-f]{6}$/i.test(sub.color) ? sub.color : COLORS[idx % COLORS.length]),
          chapters: Array.isArray(sub.chapters) ? sub.chapters.map(normalizeChapter) : [],
        }))
      : [];
    return {
      version: 2,
      settings: {
        examName: String(s.examName || "NORCET"),
        examDate: typeof s.examDate === "string" ? s.examDate : "",
        dailyGoal: Math.max(1, Math.min(50, parseInt(s.dailyGoal, 10) || 4)),
        theme: s.theme === "dark" ? "dark" : "light",
        reminders: {
          enabled1: !!r.enabled1,
          time1: typeof r.time1 === "string" && r.time1 ? r.time1 : "20:00",
          enabled2: !!r.enabled2,
          time2: typeof r.time2 === "string" && r.time2 ? r.time2 : "08:00",
          message: typeof r.message === "string" ? r.message : "Chalo aaj ke lectures complete karein!",
        },
      },
      activity: raw.activity && typeof raw.activity === "object" ? { ...raw.activity } : {},
      subjects,
    };
  }

  function loadState() {
    try {
      let json = "";
      if (HAS_ANDROID && typeof window.AndroidBridge.loadData === "function") {
        json = window.AndroidBridge.loadData();
      }
      if (!json) {
        json = localStorage.getItem(STORAGE_KEY) || "";
      }
      if (json) {
        return normalizeState(JSON.parse(json));
      }
    } catch (e) {
      console.warn("Load failed, using defaults:", e);
    }
    return createInitialState();
  }

  function saveState() {
    try {
      const json = JSON.stringify(state);
      try {
        localStorage.setItem(STORAGE_KEY, json);
      } catch (_) {}
      if (HAS_ANDROID && typeof window.AndroidBridge.saveData === "function") {
        window.AndroidBridge.saveData(json);
      }
    } catch (e) {
      console.warn("Save failed:", e);
    }
  }

  function haptic() {
    try {
      if (HAS_ANDROID && typeof window.AndroidBridge.vibrate === "function") {
        window.AndroidBridge.vibrate(14);
      } else if (navigator.vibrate) {
        navigator.vibrate(12);
      }
    } catch (_) {}
  }

  // App State
  let state = loadState();
  let ui = {
    tab: "home", // home | subjects | revisions | settings
    selectedSubjectId: null, // drill-down inside subjects tab
    search: "",
    statusFilter: "all", // all | progress | pending | done | revision
    activeModal: null, // { type, subjectId, chapterId, lectureView, lectureFilter }
  };

  let toastTimer = null;
  function showToast(msg, actionLabel, onAction) {
    const el = document.getElementById("toast");
    if (!el) return;
    clearTimeout(toastTimer);
    el.innerHTML = `<span>${esc(msg)}</span>${
      actionLabel ? `<button type="button" id="toast-action-btn">${esc(actionLabel)}</button>` : ""
    }`;
    el.classList.remove("hidden");
    if (actionLabel && onAction) {
      const btn = document.getElementById("toast-action-btn");
      btn.onclick = () => {
        el.classList.add("hidden");
        clearTimeout(toastTimer);
        onAction();
      };
    }
    toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, actionLabel ? 3600 : 2200);
  }

  // Theme
  function applyTheme() {
    const t = state.settings.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    document.getElementById("icon-moon").classList.toggle("hidden", t === "dark");
    document.getElementById("icon-sun").classList.toggle("hidden", t !== "dark");
    if (HAS_ANDROID && typeof window.AndroidBridge.setTheme === "function") {
      try {
        window.AndroidBridge.setTheme(t === "dark");
      } catch (_) {}
    }
  }

  // Helpers / Stats
  function getSubject(subId) {
    return state.subjects.find((s) => s.id === subId) || null;
  }

  function getChapter(subId, chId) {
    const s = getSubject(subId);
    if (!s) return null;
    return s.chapters.find((c) => c.id === chId) || null;
  }

  function chapterStats(ch) {
    const total = ch.totalLectures || ch.lectures.length;
    const done = ch.lectures.filter((l) => l.done).length;
    const imp = ch.lectures.filter((l) => l.imp).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    let status = "pending";
    if (total > 0 && done === total) status = "done";
    else if (done > 0) status = "progress";
    return { total, done, imp, pct, status };
  }

  function subjectStats(sub) {
    let total = 0;
    let done = 0;
    let chDone = 0;
    for (const ch of sub.chapters) {
      const st = chapterStats(ch);
      total += st.total;
      done += st.done;
      if (st.status === "done") chDone++;
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct, chCount: sub.chapters.length, chDone };
  }

  function globalStats() {
    let total = 0;
    let done = 0;
    let chCount = 0;
    let chDone = 0;
    let revFlagged = 0;
    let impCount = 0;
    for (const sub of state.subjects) {
      for (const ch of sub.chapters) {
        const st = chapterStats(ch);
        total += st.total;
        done += st.done;
        chCount++;
        if (st.status === "done") chDone++;
        if (ch.needsRevision) revFlagged++;
        impCount += st.imp;
      }
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const todayCount = state.activity[todayStr(0)] || 0;
    return {
      subjects: state.subjects.length,
      total,
      done,
      remaining: Math.max(0, total - done),
      pct,
      chCount,
      chDone,
      revFlagged,
      impCount,
      todayCount,
      streak: computeStreak(),
    };
  }

  function computeStreak() {
    let streak = 0;
    const startOffset = (state.activity[todayStr(0)] || 0) > 0 ? 0 : -1;
    for (let i = startOffset; i >= -365; i--) {
      if ((state.activity[todayStr(i)] || 0) > 0) streak++;
      else break;
    }
    return streak;
  }

  function recordActivity(delta) {
    if (!delta) return;
    const key = todayStr(0);
    const next = Math.max(0, (state.activity[key] || 0) + delta);
    if (next === 0) delete state.activity[key];
    else state.activity[key] = next;
  }

  function daysLeftUntil(dateStr) {
    if (!dateStr) return null;
    const target = new Date(dateStr + "T00:00:00");
    if (isNaN(target.getTime())) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatTime12(timeStr) {
    if (!timeStr) return "";
    const [hh, mm] = String(timeStr).split(":");
    const h = parseInt(hh, 10);
    const m = parseInt(mm, 10) || 0;
    if (isNaN(h)) return timeStr;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  }

  function getDeadlineInfo(ch, st) {
    const rem = Math.max(0, st.total - st.done);
    if (!ch.targetDate && !(ch.dailyPace > 0)) return null;
    if (rem === 0 && ch.targetDate) {
      return { cls: "done", label: `Completed before ${formatShortDate(ch.targetDate)}`, paceLabel: "" };
    }
    let cls = "";
    let label = "";
    let paceLabel = ch.dailyPace > 0 && rem > 0 ? `${ch.dailyPace} lec/day goal` : "";

    if (ch.targetDate) {
      const timePart = ch.targetTime ? ch.targetTime : "23:59";
      const due = new Date(`${ch.targetDate}T${timePart}:00`);
      const now = new Date();
      const diffMs = due - now;
      const daysLeft = daysLeftUntil(ch.targetDate);
      const timeText = ch.targetTime ? `, ${formatTime12(ch.targetTime)}` : "";

      if (diffMs < 0) {
        cls = "overdue";
        const lateDays = Math.max(0, Math.floor(Math.abs(diffMs) / 86400000));
        label = lateDays > 0 ? `Overdue ${lateDays}d (${formatShortDate(ch.targetDate)}${timeText})` : `Overdue (${formatTime12(timePart)})`;
        if (rem > 0) paceLabel = `${rem} lec baaki`;
      } else if (daysLeft === 0) {
        cls = "due-soon";
        const hrs = Math.max(1, Math.ceil(diffMs / 3600000));
        label = `Today • ${hrs}h left${timeText}`;
        if (rem > 0) paceLabel = `${rem} lec today`;
      } else if (daysLeft !== null && daysLeft <= 2) {
        cls = "due-soon";
        label = `${daysLeft}d left • ${formatShortDate(ch.targetDate)}${timeText}`;
        if (rem > 0) paceLabel = `~${Math.ceil(rem / daysLeft)} lec/day`;
      } else {
        label = `Due ${formatShortDate(ch.targetDate)}${timeText} (${daysLeft}d)`;
        if (rem > 0 && daysLeft > 0) paceLabel = `~${Math.ceil(rem / daysLeft)} lec/day`;
      }
    } else if (ch.dailyPace > 0 && rem > 0) {
      const needDays = Math.ceil(rem / ch.dailyPace);
      label = `~${needDays} din mein done`;
    }
    return { cls, label, paceLabel };
  }

  function openDailyGoalModal() {
    const presets = [2, 3, 4, 5, 6, 8, 10];
    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">Aaj ka Daily Goal Set Karein</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <form class="sheet-body" id="quick-goal-form">
          <div style="font-size:13px;color:var(--text-2)">
            Roz kitne lectures complete karna chahte hain? (jaise 4 ya 5 lectures/day)
          </div>
          <div class="goal-chip-row">
            ${presets.map((n) => `
              <button type="button" class="goal-chip ${state.settings.dailyGoal === n ? "active" : ""}" data-qgoal="${n}">${n} lec/day</button>
            `).join("")}
          </div>
          <div class="field">
            <label for="qg-input">Custom Number (1–50)</label>
            <input id="qg-input" type="number" min="1" max="50" required value="${state.settings.dailyGoal}" />
          </div>
          <button type="submit" class="btn primary full">Save Daily Goal</button>
        </form>
      `,
      (sheet) => {
        const inp = sheet.querySelector("#qg-input");
        sheet.querySelectorAll("[data-qgoal]").forEach((btn) => {
          btn.onclick = () => {
            inp.value = btn.dataset.qgoal;
            sheet.querySelectorAll("[data-qgoal]").forEach((x) => x.classList.toggle("active", x === btn));
          };
        });
        sheet.querySelector("#quick-goal-form").onsubmit = (e) => {
          e.preventDefault();
          state.settings.dailyGoal = Math.max(1, Math.min(50, parseInt(inp.value, 10) || 4));
          saveState();
          syncNativeReminders();
          haptic();
          closeModal();
          showToast(`Daily goal set: ${state.settings.dailyGoal} lec/day!`);
          render();
        };
      },
      { type: "daily-goal" }
    );
  }

  // Quick +1 / -1 Lecture
  function quickIncrementChapter(subId, chId, delta) {
    const ch = getChapter(subId, chId);
    if (!ch) return;
    let changedIndex = -1;
    if (delta > 0) {
      changedIndex = ch.lectures.findIndex((l) => !l.done);
      if (changedIndex === -1) {
        showToast("Saare lectures complete ho chuke hain!");
        return;
      }
      ch.lectures[changedIndex].done = true;
      recordActivity(1);
    } else {
      for (let i = ch.lectures.length - 1; i >= 0; i--) {
        if (ch.lectures[i].done) {
          changedIndex = i;
          break;
        }
      }
      if (changedIndex === -1) return;
      ch.lectures[changedIndex].done = false;
      recordActivity(-1);
    }
    ch.updatedAt = Date.now();
    saveState();
    haptic();
    const st = chapterStats(ch);
    const lecNo = ch.lectures[changedIndex].n;
    const label = delta > 0
      ? `Lec ${lecNo} done • ${st.done}/${st.total}`
      : `Lec ${lecNo} unchecked • ${st.done}/${st.total}`;
    showToast(label, "Undo", () => {
      ch.lectures[changedIndex].done = delta <= 0;
      recordActivity(delta > 0 ? -1 : 1);
      ch.updatedAt = Date.now();
      saveState();
      render();
    });
    render();
  }

  // Top Bar & Nav Sync
  function updateChrome() {
    const titleEl = document.getElementById("page-title");
    const subEl = document.getElementById("page-subtitle");
    const backBtn = document.getElementById("btn-back");
    const brandMark = document.getElementById("brand-mark");
    const fab = document.getElementById("fab");

    let showBack = false;
    if (ui.tab === "subjects" && ui.selectedSubjectId) {
      const sub = getSubject(ui.selectedSubjectId);
      if (sub) {
        showBack = true;
        titleEl.textContent = sub.code + " • " + sub.name;
        const st = subjectStats(sub);
        subEl.textContent = `${st.done}/${st.total} lectures • ${st.chCount} chapters`;
      }
    } else if (ui.tab === "home") {
      titleEl.textContent = `${state.settings.examName || "NORCET"} Tracker`;
      const g = globalStats();
      subEl.textContent = `${g.done}/${g.total} lectures complete (${g.pct}%)`;
    } else if (ui.tab === "subjects") {
      titleEl.textContent = "Subjects & Chapters";
      subEl.textContent = `${state.subjects.length} subjects • Apne topics add karein`;
    } else if (ui.tab === "revisions") {
      titleEl.textContent = "Revisions & Important";
      const g = globalStats();
      subEl.textContent = `${g.revFlagged} chapters • ${g.impCount} starred lectures`;
    } else {
      titleEl.textContent = "Settings & Backup";
      subEl.textContent = HAS_ANDROID ? "100% Offline Android App" : "Offline Preview Mode";
    }

    backBtn.classList.toggle("hidden", !showBack);
    brandMark.classList.toggle("hidden", showBack);
    fab.classList.toggle("hidden", ui.tab === "settings" || ui.tab === "revisions");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === ui.tab);
    });
  }

  // Rendering Views
  function render() {
    updateChrome();
    const root = document.getElementById("main-content");
    if (ui.tab === "home") root.innerHTML = renderHome();
    else if (ui.tab === "subjects") root.innerHTML = ui.selectedSubjectId ? renderSubjectDetail(ui.selectedSubjectId) : renderSubjects();
    else if (ui.tab === "revisions") root.innerHTML = renderRevisions();
    else root.innerHTML = renderSettings();

    bindViewEvents();
  }

  function renderHome() {
    const g = globalStats();
    const r = 36;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - g.pct / 100);
    const daysLeft = daysLeftUntil(state.settings.examDate);
    const pacePerDay = daysLeft !== null && daysLeft > 0 && g.remaining > 0
      ? Math.ceil(g.remaining / daysLeft)
      : null;

    // 7-day chart
    const days = [];
    let maxAct = state.settings.dailyGoal || 4;
    for (let i = 6; i >= 0; i--) {
      const k = todayStr(-i);
      const val = state.activity[k] || 0;
      if (val > maxAct) maxAct = val;
      const d = new Date(k + "T00:00:00");
      days.push({
        key: k,
        val,
        label: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 3),
        isToday: i === 0,
      });
    }

    // Active / Continue Studying chapters (prioritize in-progress, then recently updated pending)
    const allChapters = [];
    for (const sub of state.subjects) {
      for (const ch of sub.chapters) {
        const st = chapterStats(ch);
        allChapters.push({ sub, ch, st });
      }
    }
    const continueList = allChapters
      .filter((x) => x.st.status !== "done")
      .sort((a, b) => {
        if (a.st.status === "progress" && b.st.status !== "progress") return -1;
        if (b.st.status === "progress" && a.st.status !== "progress") return 1;
        return (b.ch.updatedAt || 0) - (a.ch.updatedAt || 0);
      })
      .slice(0, 4);

    // Top subjects with chapters first
    const orderedSubs = [...state.subjects].sort((a, b) => {
      const sa = subjectStats(a);
      const sb = subjectStats(b);
      if (sa.total > 0 && sb.total === 0) return -1;
      if (sb.total > 0 && sa.total === 0) return 1;
      return sb.pct - sa.pct;
    }).slice(0, 6);

    return `
      <div class="stack">
        <!-- Hero Progress Card -->
        <section class="hero-card">
          <div class="hero-top">
            <div class="ring-wrap">
              <svg viewBox="0 0 88 88">
                <circle cx="44" cy="44" r="${r}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="8"/>
                <circle cx="44" cy="44" r="${r}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"
                  stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
              </svg>
              <div class="ring-center">
                <div class="ring-pct">${g.pct}%</div>
                <div class="ring-lbl">Done</div>
              </div>
            </div>
            <div class="hero-info">
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                <button type="button" class="hero-eyebrow" id="btn-set-exam" style="margin-bottom:0">
                  ${ICONS.calendar.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="12" height="12"')}
                  ${daysLeft !== null
                    ? (daysLeft >= 0 ? `${daysLeft} days left` : `Exam date passed`)
                    : `Set ${esc(state.settings.examName)} Date`}
                </button>
                <button type="button" class="hero-eyebrow" id="btn-quick-rem" style="margin-bottom:0">
                  🔔 ${state.settings.reminders?.enabled1 ? esc(formatTime12(state.settings.reminders.time1)) : (state.settings.reminders?.enabled2 ? esc(formatTime12(state.settings.reminders.time2)) : "Set Reminder")}
                </button>
              </div>
              <div class="hero-main-stat">${g.done} / ${g.total} Lectures</div>
              <div class="hero-sub-stat">${g.remaining} lectures baaki • ${g.chDone}/${g.chCount} chapters done</div>
            </div>
          </div>
          <div class="hero-metrics">
            <button type="button" class="hero-metric" id="btn-quick-goal" style="border:none;color:#FFFFFF;cursor:pointer" title="Daily goal edit karein">
              <div class="hero-metric-val">${g.todayCount} / ${state.settings.dailyGoal} ✎</div>
              <div class="hero-metric-lbl">Aaj ka Goal</div>
            </button>
            <div class="hero-metric">
              <div class="hero-metric-val">${g.streak}d</div>
              <div class="hero-metric-lbl">Streak</div>
            </div>
            <div class="hero-metric">
              <div class="hero-metric-val">${g.subjects}</div>
              <div class="hero-metric-lbl">Subjects</div>
            </div>
          </div>
          ${pacePerDay !== null ? `
            <div class="pace-banner">
              <span>Target pace exam tak:</span>
              <strong>~${pacePerDay} lec/day</strong>
            </div>
          ` : ""}
        </section>

        <!-- 7-Day Activity -->
        <section class="card">
          <div class="chart-header">
            <h2 class="section-title">Last 7 Days Progress</h2>
            <button type="button" class="badge progress" id="btn-chart-goal" style="border:none;cursor:pointer" onclick="document.getElementById('btn-quick-goal')?.click()">Goal: ${state.settings.dailyGoal}/day ✎</button>
          </div>
          <div class="chart-bars">
            ${days.map((d) => {
              const hPct = d.val > 0 ? Math.max(12, Math.round((d.val / maxAct) * 100)) : 0;
              return `
                <div class="chart-col">
                  <div class="chart-val">${d.val > 0 ? d.val : ""}</div>
                  <div class="chart-bar-wrap">
                    <div class="chart-bar ${d.isToday ? "today" : ""}" style="height:${hPct}%"></div>
                  </div>
                  <div class="chart-day ${d.isToday ? "today" : ""}">${esc(d.label)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <!-- Continue Studying -->
        <div class="section-header">
          <h2 class="section-title">Quick Update / Continue</h2>
          <button type="button" class="link-btn" id="btn-go-subjects">All Subjects →</button>
        </div>
        ${continueList.length ? `
          <div class="stack">
            ${continueList.map(({ sub, ch }) => renderChapterCard(sub, ch, true)).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>${g.chCount > 0 ? "Shabash! Saare chapters complete!" : "Abhi koi chapter nahi hai"}</h3>
            <p>${g.chCount > 0 ? "Naya topic add karein ya Revisions tab mein revise karein." : "Neeche + button dabakar apna pehla Subject ya Chapter add karein."}</p>
            <button type="button" class="btn primary sm" id="btn-empty-add">+ Add Chapter</button>
          </div>
        `}

        <!-- Subject Snapshot -->
        ${orderedSubs.length ? `
          <div class="section-header">
            <h2 class="section-title">Subjects Overview</h2>
            <button type="button" class="link-btn" id="btn-add-subject-inline">+ Subject</button>
          </div>
          <div class="subject-grid">
            ${orderedSubs.map((sub) => {
              const st = subjectStats(sub);
              return `
                <button type="button" class="subject-mini" data-open-subject="${esc(sub.id)}">
                  <div class="subject-mini-top">
                    <span class="code-pill" style="background:${esc(sub.color)}">${esc(sub.code)}</span>
                    <span class="pct-text">${st.pct}%</span>
                  </div>
                  <div class="subject-mini-name">${esc(sub.name)}</div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${st.pct}%;background:${esc(sub.color)}"></div>
                  </div>
                  <div class="subject-mini-meta">${st.done}/${st.total} lec • ${st.chCount} ch</div>
                </button>
              `;
            }).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderSubjects() {
    const q = ui.search.trim().toLowerCase();
    const filter = ui.statusFilter;

    let matchingChapters = [];
    if (q || filter !== "all") {
      for (const sub of state.subjects) {
        for (const ch of sub.chapters) {
          const st = chapterStats(ch);
          const matchQ = !q ||
            ch.name.toLowerCase().includes(q) ||
            sub.name.toLowerCase().includes(q) ||
            sub.code.toLowerCase().includes(q);
          const matchF =
            filter === "all" ||
            (filter === "progress" && st.status === "progress") ||
            (filter === "pending" && st.status === "pending") ||
            (filter === "done" && st.status === "done") ||
            (filter === "revision" && ch.needsRevision);
          if (matchQ && matchF) matchingChapters.push({ sub, ch });
        }
      }
    }

    const filteredSubjects = state.subjects.filter((sub) => {
      if (!q) return true;
      return (
        sub.name.toLowerCase().includes(q) ||
        sub.code.toLowerCase().includes(q) ||
        sub.chapters.some((c) => c.name.toLowerCase().includes(q))
      );
    });

    const filters = [
      { id: "all", label: "All Subjects" },
      { id: "progress", label: "In Progress" },
      { id: "pending", label: "Pending" },
      { id: "done", label: "Completed" },
      { id: "revision", label: "Revision" },
    ];

    return `
      <div class="stack">
        <div class="search-box">
          ${ICONS.search}
          <input id="search-input" type="search" placeholder="Subject ya chapter search karein..." value="${esc(ui.search)}" />
          ${ui.search ? `<button type="button" class="link-btn" id="btn-clear-search">Clear</button>` : ""}
        </div>

        <div class="chips-row">
          ${filters.map((f) => `
            <button type="button" class="chip ${filter === f.id ? "active" : ""}" data-filter="${f.id}">${f.label}</button>
          `).join("")}
        </div>

        ${(filter !== "all" || q) ? `
          <div class="section-header">
            <h2 class="section-title">Matching Chapters (${matchingChapters.length})</h2>
          </div>
          ${matchingChapters.length ? `
            <div class="stack">
              ${matchingChapters.map(({ sub, ch }) => renderChapterCard(sub, ch, true)).join("")}
            </div>
          ` : `
            <div class="empty-state">
              <p>Is filter/search mein koi chapter nahi mila.</p>
            </div>
          `}
        ` : ""}

        ${filter === "all" ? `
          <div class="section-header">
            <h2 class="section-title">All Subjects (${filteredSubjects.length})</h2>
            <button type="button" class="link-btn" id="btn-add-subject-inline">+ Add Subject</button>
          </div>
          ${filteredSubjects.length ? `
            <div class="stack">
              ${filteredSubjects.map((sub) => {
                const st = subjectStats(sub);
                return `
                  <div class="subject-card" data-open-subject="${esc(sub.id)}">
                    <div class="subject-card-head">
                      <div class="subject-avatar" style="background:${esc(sub.color)}">${esc(sub.code)}</div>
                      <div class="subject-card-info">
                        <h3 class="subject-card-title">${esc(sub.name)}</h3>
                        <div class="subject-card-meta">${st.chCount} chapters • ${st.done} / ${st.total} lectures</div>
                      </div>
                      <div style="text-align:right;flex-shrink:0">
                        <div class="pct-text" style="color:${esc(sub.color)};font-size:14px">${st.pct}%</div>
                      </div>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${st.pct}%;background:${esc(sub.color)}"></div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <div class="empty-state">
              <h3>Koi subject nahi mila</h3>
              <p>Apna pehla NORCET subject add karein.</p>
              <button type="button" class="btn primary sm" id="btn-add-subject-empty">+ Add Subject</button>
            </div>
          `}
        ` : ""}
      </div>
    `;
  }

  function renderSubjectDetail(subId) {
    const sub = getSubject(subId);
    if (!sub) {
      ui.selectedSubjectId = null;
      return renderSubjects();
    }
    const st = subjectStats(sub);
    return `
      <div class="stack">
        <section class="subject-banner" style="background:linear-gradient(135deg, ${esc(sub.color)}, ${esc(sub.color)}CC)">
          <div class="subject-banner-top">
            <div style="min-width:0">
              <div style="font-size:11px;font-weight:700;opacity:0.86;letter-spacing:0.04em">${esc(sub.code)}</div>
              <h2 class="subject-banner-title">${esc(sub.name)}</h2>
              <div class="subject-banner-meta">${st.done} / ${st.total} lectures • ${st.chDone}/${st.chCount} chapters done (${st.pct}%)</div>
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="ghost-icon-btn" id="btn-edit-subject" aria-label="Edit subject">${ICONS.edit}</button>
              <button type="button" class="ghost-icon-btn" id="btn-delete-subject" aria-label="Delete subject">${ICONS.trash}</button>
            </div>
          </div>
          <div class="progress-track lg" style="background:rgba(255,255,255,0.26)">
            <div class="progress-fill" style="width:${st.pct}%;background:#FFFFFF"></div>
          </div>
        </section>

        <div class="section-header">
          <h2 class="section-title">Topics / Chapters (${sub.chapters.length})</h2>
          <button type="button" class="btn primary sm" id="btn-add-chapter-here">+ Add Chapter</button>
        </div>

        ${sub.chapters.length ? `
          <div class="stack">
            ${sub.chapters.map((ch) => renderChapterCard(sub, ch, false)).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>Is subject mein abhi chapter nahi hai</h3>
            <p>Jaise "Cardiovascular System" add karein aur total lectures (e.g. 40) enter karein.</p>
            <button type="button" class="btn primary sm" id="btn-add-chapter-empty">+ First Chapter Add Karein</button>
          </div>
        `}
      </div>
    `;
  }

  function renderChapterCard(sub, ch, showSubjectBadge) {
    const st = chapterStats(ch);
    const dlInfo = getDeadlineInfo(ch, st);
    const statusBadge =
      st.status === "done"
        ? `<span class="badge done">Done</span>`
        : st.status === "progress"
        ? `<span class="badge progress">${st.pct}%</span>`
        : `<span class="badge">Pending</span>`;

    return `
      <article class="chapter-card">
        <div class="chapter-top">
          <div class="chapter-title-wrap" data-open-lectures="${esc(sub.id)}|${esc(ch.id)}">
            <h3 class="chapter-title">${esc(ch.name)}</h3>
            <div class="chapter-sub">
              ${showSubjectBadge ? `<span class="code-pill" style="background:${esc(sub.color)};font-size:10px;padding:1px 6px;border-radius:6px">${esc(sub.code)}</span>` : ""}
              <strong>${st.done} / ${st.total} Lectures</strong>
              ${statusBadge}
            </div>
          </div>
          <button type="button" class="icon-btn" style="width:32px;height:32px;border-radius:9px" data-edit-chapter="${esc(sub.id)}|${esc(ch.id)}" aria-label="Edit chapter">
            ${ICONS.edit}
          </button>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width:${st.pct}%;background:${st.status === "done" ? "var(--success)" : esc(sub.color)}"></div>
        </div>

        ${(dlInfo || ch.notesDone || ch.pyqDone || ch.needsRevision || ch.revisions > 0 || st.imp > 0) ? `
          <div class="chapter-badges">
            ${dlInfo ? `<span class="badge ${dlInfo.cls}">${esc(dlInfo.label)}</span>` : ""}
            ${dlInfo && dlInfo.paceLabel ? `<span class="badge pace">${esc(dlInfo.paceLabel)}</span>` : ""}
            ${ch.notesDone ? `<span class="badge done">Notes ✓</span>` : ""}
            ${ch.pyqDone ? `<span class="badge done">PYQ ✓</span>` : ""}
            ${ch.revisions > 0 ? `<span class="badge progress">Rev ${ch.revisions}x</span>` : ""}
            ${ch.needsRevision ? `<span class="badge revision">Needs Revision</span>` : ""}
            ${st.imp > 0 ? `<span class="badge imp">★ ${st.imp} Imp</span>` : ""}
          </div>
        ` : ""}

        <div class="chapter-actions">
          <button type="button" class="step-btn" data-step="${esc(sub.id)}|${esc(ch.id)}|-1" ${st.done === 0 ? "disabled" : ""}>−1</button>
          <button type="button" class="step-btn primary" data-step="${esc(sub.id)}|${esc(ch.id)}|1" ${st.done >= st.total ? "disabled" : ""}>+1 Done</button>
          <button type="button" class="step-btn open-btn" data-open-lectures="${esc(sub.id)}|${esc(ch.id)}">
            ${ICONS.list.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="15" height="15"')}
            Lectures (${st.total})
          </button>
        </div>
      </article>
    `;
  }

  function renderRevisions() {
    const flagged = [];
    const starredLectures = [];
    const completed = [];

    for (const sub of state.subjects) {
      for (const ch of sub.chapters) {
        const st = chapterStats(ch);
        if (ch.needsRevision) flagged.push({ sub, ch, st });
        if (st.status === "done") completed.push({ sub, ch, st });
        for (const l of ch.lectures) {
          if (l.imp) starredLectures.push({ sub, ch, lec: l });
        }
      }
    }

    return `
      <div class="stack">
        <div class="section-header">
          <h2 class="section-title">Flagged for Revision (${flagged.length})</h2>
        </div>
        ${flagged.length ? `
          <div class="stack">
            ${flagged.map(({ sub, ch, st }) => `
              <div class="card" style="display:flex;flex-direction:column;gap:8px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                  <div style="min-width:0">
                    <span class="code-pill" style="background:${esc(sub.color)};font-size:10px;padding:1px 6px;border-radius:6px">${esc(sub.code)}</span>
                    <div style="font-weight:700;font-size:14.5px;margin-top:4px">${esc(ch.name)}</div>
                    <div style="font-size:12px;color:var(--text-3)">${st.done}/${st.total} lec • Revised ${ch.revisions}x</div>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">
                    <button type="button" class="btn primary sm" data-mark-revised="${esc(sub.id)}|${esc(ch.id)}">Revised ✓</button>
                    <button type="button" class="btn sm" data-open-lectures="${esc(sub.id)}|${esc(ch.id)}">Open</button>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <p>Kisi bhi chapter mein "Needs Revision" ON karein to wo yahan dikhega.</p>
          </div>
        `}

        <div class="section-header">
          <h2 class="section-title">Important / Starred Lectures (${starredLectures.length})</h2>
        </div>
        ${starredLectures.length ? `
          <div class="card" style="padding:8px 12px">
            ${starredLectures.map(({ sub, ch, lec }) => `
              <div class="setting-row" style="cursor:pointer" data-open-lectures="${esc(sub.id)}|${esc(ch.id)}">
                <div style="min-width:0">
                  <div class="setting-title">★ Lec ${lec.n} — ${esc(ch.name)}</div>
                  <div class="setting-desc">${esc(sub.code)}${lec.note ? " • " + esc(lec.note) : ""}</div>
                </div>
                <span class="badge ${lec.done ? "done" : ""}">${lec.done ? "Done" : "Pending"}</span>
              </div>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <p>Lectures list mein ★ dabakar high-yield lectures bookmark karein.</p>
          </div>
        `}

        <div class="section-header">
          <h2 class="section-title">Completed Chapters (${completed.length})</h2>
        </div>
        ${completed.length ? `
          <div class="card" style="padding:8px 12px">
            ${completed.map(({ sub, ch, st }) => `
              <div class="setting-row">
                <div style="min-width:0;cursor:pointer" data-open-lectures="${esc(sub.id)}|${esc(ch.id)}">
                  <div class="setting-title">${esc(ch.name)}</div>
                  <div class="setting-desc">${esc(sub.code)} • ${st.total} lectures • Rev ${ch.revisions}x</div>
                </div>
                <button type="button" class="btn sm" data-bump-rev="${esc(sub.id)}|${esc(ch.id)}">+1 Rev</button>
              </div>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <p>Jab koi chapter 100% ho jayega, uske revision cycles yahan track honge.</p>
          </div>
        `}
      </div>
    `;
  }

  function renderSettings() {
    const g = globalStats();
    const rem = state.settings.reminders || { enabled1: false, time1: "20:00", enabled2: false, time2: "08:00", message: "" };
    const notifPermOk = HAS_ANDROID && typeof window.AndroidBridge.hasNotificationPermission === "function"
      ? window.AndroidBridge.hasNotificationPermission()
      : true;
    const goalPresets = [2, 3, 4, 5, 6, 8];

    return `
      <div class="stack">
        <section class="card">
          <h2 class="section-title" style="margin-bottom:10px">Exam Goal & Daily Target</h2>
          <div class="stack">
            <div class="field">
              <label for="set-exam-name">Exam Name</label>
              <input id="set-exam-name" type="text" value="${esc(state.settings.examName)}" placeholder="e.g. NORCET 11" />
            </div>
            <div class="field-row">
              <div class="field">
                <label for="set-exam-date">Exam Date</label>
                <input id="set-exam-date" type="date" value="${esc(state.settings.examDate)}" />
              </div>
              <div class="field">
                <label for="set-daily-goal">Daily Goal (Lec/day)</label>
                <input id="set-daily-goal" type="number" min="1" max="50" value="${state.settings.dailyGoal}" />
              </div>
            </div>
            <div class="goal-chip-row">
              ${goalPresets.map((n) => `
                <button type="button" class="goal-chip ${state.settings.dailyGoal === n ? "active" : ""}" data-goal-preset="${n}">${n}/day</button>
              `).join("")}
            </div>
            <button type="button" class="btn primary full" id="btn-save-settings">Save Goals</button>
          </div>
        </section>

        <section class="card" id="reminder-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px">
            <h2 class="section-title">Daily Study Reminder</h2>
            <span class="badge ${notifPermOk ? "done" : "revision"}">${HAS_ANDROID ? (notifPermOk ? "Alerts Ready" : "Allow Permission") : "APK Feature"}</span>
          </div>
          <div class="stack">
            <div class="rem-card-row">
              <div style="min-width:0">
                <div class="setting-title">Daily Reminder 1</div>
                <div class="setting-desc">Roz is time par notification</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <input id="rem1-time" class="rem-time-input" type="time" value="${esc(rem.time1 || "20:00")}" />
                <label class="switch" aria-label="Toggle reminder 1">
                  <input id="rem1-enabled" type="checkbox" ${rem.enabled1 ? "checked" : ""} />
                  <span class="switch-slider"></span>
                </label>
              </div>
            </div>

            <div class="rem-card-row">
              <div style="min-width:0">
                <div class="setting-title">Daily Reminder 2 (Optional)</div>
                <div class="setting-desc">Morning / Night check-in</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <input id="rem2-time" class="rem-time-input" type="time" value="${esc(rem.time2 || "08:00")}" />
                <label class="switch" aria-label="Toggle reminder 2">
                  <input id="rem2-enabled" type="checkbox" ${rem.enabled2 ? "checked" : ""} />
                  <span class="switch-slider"></span>
                </label>
              </div>
            </div>

            <div class="field">
              <label for="rem-message">Custom Reminder Message (optional)</label>
              <input id="rem-message" type="text" maxlength="100" placeholder="e.g. Chalo 4-5 lectures complete karein!" value="${esc(rem.message || "")}" />
            </div>

            <div class="btn-row">
              <button type="button" class="btn primary" id="btn-save-reminders" style="flex:2">Save Reminder</button>
              <button type="button" class="btn" id="btn-test-reminder" style="flex:1">Test</button>
            </div>
            <div style="font-size:11.5px;color:var(--text-3)">
              Notification mein aaj ka live lecture count, overall progress aur deadline alerts automatically dikhte hain. App band hone par bhi kaam karta hai.
            </div>
          </div>
        </section>

        <section class="card">
          <h2 class="section-title" style="margin-bottom:4px">Appearance</h2>
          <div class="setting-row">
            <div>
              <div class="setting-title">Dark Mode</div>
              <div class="setting-desc">Raat mein padhai ke liye easy theme</div>
            </div>
            <button type="button" class="btn sm" id="btn-toggle-theme-set">
              ${state.settings.theme === "dark" ? "Switch to Light" : "Switch to Dark"}
            </button>
          </div>
        </section>

        <section class="card">
          <h2 class="section-title" style="margin-bottom:4px">Backup & Share</h2>
          <div class="setting-row">
            <div>
              <div class="setting-title">Share Progress Report</div>
              <div class="setting-desc">WhatsApp / Telegram summary text</div>
            </div>
            <button type="button" class="btn sm" id="btn-share-summary">
              ${ICONS.share.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="15" height="15"')} Share
            </button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">Export Backup (JSON)</div>
              <div class="setting-desc">Phone mein safe backup file save karein</div>
            </div>
            <button type="button" class="btn sm" id="btn-export-json">Export</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title">Restore Backup (JSON)</div>
              <div class="setting-desc">Purani backup file wapas load karein</div>
            </div>
            <button type="button" class="btn sm" id="btn-import-json">Import</button>
          </div>
        </section>

        <section class="card">
          <h2 class="section-title" style="margin-bottom:4px">Data Management</h2>
          <div class="setting-row">
            <div>
              <div class="setting-title">Restore Missing NORCET Subjects</div>
              <div class="setting-desc">Standard nursing subjects wapas add karein (aapka data safe rahega)</div>
            </div>
            <button type="button" class="btn sm" id="btn-restore-defaults">Add</button>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-title" style="color:var(--danger)">Clear All Data</div>
              <div class="setting-desc">Saare subjects & progress delete ho jayenge</div>
            </div>
            <button type="button" class="btn danger sm" id="btn-reset-all">Reset</button>
          </div>
        </section>

        <div class="card" style="text-align:center;color:var(--text-3);font-size:12px">
          <strong style="color:var(--text)">NORCET Tracker v1.1</strong><br/>
          ${g.subjects} subjects • ${g.chCount} chapters • ${g.done}/${g.total} lectures tracked<br/>
          100% Offline • Saara data sirf aapke phone mein save hota hai.
        </div>
      </div>
    `;
  }

  // Event Binding for Main View
  function bindViewEvents() {
    document.querySelectorAll("[data-open-subject]").forEach((el) => {
      el.onclick = () => {
        ui.tab = "subjects";
        ui.selectedSubjectId = el.dataset.openSubject;
        render();
        document.getElementById("main-content").scrollTop = 0;
      };
    });

    document.querySelectorAll("[data-step]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const [subId, chId, delta] = btn.dataset.step.split("|");
        quickIncrementChapter(subId, chId, parseInt(delta, 10));
      };
    });

    document.querySelectorAll("[data-open-lectures]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const [subId, chId] = el.dataset.openLectures.split("|");
        openChapterLecturesModal(subId, chId);
      };
    });

    document.querySelectorAll("[data-edit-chapter]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const [subId, chId] = btn.dataset.editChapter.split("|");
        openChapterFormModal(subId, chId);
      };
    });

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.onclick = () => {
        ui.statusFilter = btn.dataset.filter;
        render();
      };
    });

    document.querySelectorAll("[data-mark-revised]").forEach((btn) => {
      btn.onclick = () => {
        const [subId, chId] = btn.dataset.markRevised.split("|");
        const ch = getChapter(subId, chId);
        if (!ch) return;
        ch.needsRevision = false;
        ch.revisions = (ch.revisions || 0) + 1;
        ch.updatedAt = Date.now();
        saveState();
        haptic();
        showToast(`${ch.name} revised (${ch.revisions}x)!`);
        render();
      };
    });

    document.querySelectorAll("[data-bump-rev]").forEach((btn) => {
      btn.onclick = () => {
        const [subId, chId] = btn.dataset.bumpRev.split("|");
        const ch = getChapter(subId, chId);
        if (!ch) return;
        ch.revisions = (ch.revisions || 0) + 1;
        ch.updatedAt = Date.now();
        saveState();
        haptic();
        showToast(`Rev ${ch.revisions}x logged!`);
        render();
      };
    });

    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.oninput = () => {
        ui.search = searchInput.value;
        render();
        const next = document.getElementById("search-input");
        if (next) {
          next.focus();
          const len = next.value.length;
          next.setSelectionRange(len, len);
        }
      };
    }

    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = fn;
    };

    bindClick("btn-clear-search", () => {
      ui.search = "";
      render();
    });
    bindClick("btn-go-subjects", () => {
      ui.tab = "subjects";
      ui.selectedSubjectId = null;
      render();
    });
    bindClick("btn-set-exam", () => {
      ui.tab = "settings";
      render();
    });
    bindClick("btn-quick-goal", () => openDailyGoalModal());
    bindClick("btn-quick-rem", () => {
      ui.tab = "settings";
      render();
      setTimeout(() => {
        const el = document.getElementById("reminder-card");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });
    bindClick("btn-empty-add", () => openChapterFormModal(state.subjects[0]?.id || null, null));
    bindClick("btn-add-subject-inline", () => openSubjectFormModal(null));
    bindClick("btn-add-subject-empty", () => openSubjectFormModal(null));
    bindClick("btn-add-chapter-here", () => openChapterFormModal(ui.selectedSubjectId, null));
    bindClick("btn-add-chapter-empty", () => openChapterFormModal(ui.selectedSubjectId, null));
    bindClick("btn-edit-subject", () => openSubjectFormModal(ui.selectedSubjectId));
    bindClick("btn-delete-subject", () => confirmDeleteSubject(ui.selectedSubjectId));

    document.querySelectorAll("[data-goal-preset]").forEach((btn) => {
      btn.onclick = () => {
        const val = parseInt(btn.dataset.goalPreset, 10) || 4;
        const inp = document.getElementById("set-daily-goal");
        if (inp) inp.value = String(val);
        document.querySelectorAll("[data-goal-preset]").forEach((x) => x.classList.toggle("active", x === btn));
      };
    });

    // Settings
    bindClick("btn-save-settings", () => {
      state.settings.examName = document.getElementById("set-exam-name").value.trim() || "NORCET";
      state.settings.examDate = document.getElementById("set-exam-date").value || "";
      state.settings.dailyGoal = Math.max(1, Math.min(50, parseInt(document.getElementById("set-daily-goal").value, 10) || 4));
      saveState();
      syncNativeReminders();
      haptic();
      showToast(`Daily goal ${state.settings.dailyGoal} lec/day saved!`);
      render();
    });
    bindClick("btn-save-reminders", () => {
      state.settings.reminders = {
        enabled1: !!document.getElementById("rem1-enabled")?.checked,
        time1: document.getElementById("rem1-time")?.value || "20:00",
        enabled2: !!document.getElementById("rem2-enabled")?.checked,
        time2: document.getElementById("rem2-time")?.value || "08:00",
        message: (document.getElementById("rem-message")?.value || "").trim(),
      };
      saveState();
      syncNativeReminders();
      haptic();
      const rem = state.settings.reminders;
      if (rem.enabled1 || rem.enabled2) {
        const t = [
          rem.enabled1 ? formatTime12(rem.time1) : null,
          rem.enabled2 ? formatTime12(rem.time2) : null,
        ].filter(Boolean).join(" & ");
        showToast(HAS_ANDROID ? `Daily reminder set: ${t}!` : `Saved (${t}) — Android APK mein alarm bajega!`);
      } else {
        showToast("Daily reminders OFF kar diye gaye.");
      }
      render();
    });
    bindClick("btn-test-reminder", () => {
      const msg = (document.getElementById("rem-message")?.value || state.settings.reminders?.message || "").trim();
      if (HAS_ANDROID && typeof window.AndroidBridge.testNotification === "function") {
        window.AndroidBridge.testNotification(msg);
      } else {
        showToast("Test notification sirf Android APK mein aayega.");
      }
    });
    bindClick("btn-toggle-theme-set", () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
      render();
    });
    bindClick("btn-share-summary", shareProgressReport);
    bindClick("btn-export-json", exportBackupJson);
    bindClick("btn-import-json", importBackupJson);
    bindClick("btn-restore-defaults", () => {
      const defaults = defaultSubjectsTemplate();
      let added = 0;
      for (const d of defaults) {
        if (!state.subjects.some((s) => s.code.toLowerCase() === d.code.toLowerCase() || s.name.toLowerCase() === d.name.toLowerCase())) {
          state.subjects.push({ ...d, chapters: [] });
          added++;
        }
      }
      saveState();
      showToast(added > 0 ? `${added} subjects add ho gaye!` : "Saare standard subjects pehle se hain.");
      render();
    });
    bindClick("btn-reset-all", confirmResetAll);
  }

  // Modals / Bottom Sheets
  function openModal(html, bindFn, meta = { type: "generic" }) {
    ui.activeModal = meta;
    const root = document.getElementById("modal-root");
    const sheet = document.getElementById("modal-sheet");
    sheet.innerHTML = `<div class="sheet-handle"></div>${html}`;
    root.classList.remove("hidden");
    const closeBtn = sheet.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.onclick = closeModal;
    if (bindFn) bindFn(sheet);
  }

  function closeModal() {
    ui.activeModal = null;
    document.getElementById("modal-root").classList.add("hidden");
    document.getElementById("modal-sheet").innerHTML = "";
  }

  function openQuickAddMenu() {
    if (ui.tab === "subjects" && ui.selectedSubjectId) {
      openChapterFormModal(ui.selectedSubjectId, null);
      return;
    }
    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">Add New</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="sheet-body">
          <button type="button" class="action-menu-item" id="qa-add-chapter">
            <div class="action-menu-icon" style="background:#0F766E">${ICONS.list}</div>
            <div>
              <div class="setting-title">Add Topic / Chapter</div>
              <div class="setting-desc">Jaise MSN mein "Cardiovascular System" (40 lectures)</div>
            </div>
          </button>
          <button type="button" class="action-menu-item" id="qa-add-subject">
            <div class="action-menu-icon" style="background:#0284C7">${ICONS.book}</div>
            <div>
              <div class="setting-title">Add New Subject</div>
              <div class="setting-desc">Custom subject name, short code & color</div>
            </div>
          </button>
        </div>
      `,
      (sheet) => {
        sheet.querySelector("#qa-add-chapter").onclick = () => {
          closeModal();
          openChapterFormModal(ui.selectedSubjectId || state.subjects[0]?.id || null, null);
        };
        sheet.querySelector("#qa-add-subject").onclick = () => {
          closeModal();
          openSubjectFormModal(null);
        };
      },
      { type: "menu" }
    );
  }

  function openSubjectFormModal(subId) {
    const existing = subId ? getSubject(subId) : null;
    let selectedColor = existing ? existing.color : COLORS[state.subjects.length % COLORS.length];
    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">${existing ? "Edit Subject" : "Add Subject"}</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <form class="sheet-body" id="subject-form">
          <div class="field">
            <label for="sub-name">Subject Name *</label>
            <input id="sub-name" type="text" required placeholder="e.g. Medical-Surgical Nursing" value="${esc(existing?.name || "")}" />
          </div>
          <div class="field">
            <label for="sub-code">Short Code (max 6 letters)</label>
            <input id="sub-code" type="text" maxlength="6" placeholder="e.g. MSN" value="${esc(existing?.code || "")}" />
          </div>
          <div class="field">
            <label>Color Tag</label>
            <div class="color-grid" id="sub-colors">
              ${COLORS.map((c) => `
                <button type="button" class="color-swatch ${c === selectedColor ? "selected" : ""}" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>
              `).join("")}
            </div>
          </div>
          <button type="submit" class="btn primary full">${existing ? "Update Subject" : "Save Subject"}</button>
        </form>
      `,
      (sheet) => {
        sheet.querySelectorAll(".color-swatch").forEach((sw) => {
          sw.onclick = () => {
            selectedColor = sw.dataset.color;
            sheet.querySelectorAll(".color-swatch").forEach((x) => x.classList.toggle("selected", x === sw));
          };
        });
        sheet.querySelector("#subject-form").onsubmit = (e) => {
          e.preventDefault();
          const name = sheet.querySelector("#sub-name").value.trim();
          if (!name) return;
          const codeRaw = sheet.querySelector("#sub-code").value.trim() || name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4);
          const code = codeRaw.toUpperCase().slice(0, 6) || "SUB";
          if (existing) {
            existing.name = name;
            existing.code = code;
            existing.color = selectedColor;
            showToast("Subject updated!");
          } else {
            const newSub = { id: uid("sub"), name, code, color: selectedColor, chapters: [] };
            state.subjects.push(newSub);
            ui.tab = "subjects";
            ui.selectedSubjectId = newSub.id;
            showToast(`${code} add ho gaya!`);
          }
          saveState();
          haptic();
          closeModal();
          render();
        };
      },
      { type: "subject-form" }
    );
  }

  function openChapterFormModal(defaultSubId, chId) {
    if (state.subjects.length === 0) {
      showToast("Pehle ek Subject add karein.");
      openSubjectFormModal(null);
      return;
    }
    const existing = defaultSubId && chId ? getChapter(defaultSubId, chId) : null;
    const chosenSubId = existing ? defaultSubId : (getSubject(defaultSubId)?.id || state.subjects[0].id);
    const doneCount = existing ? existing.lectures.filter((l) => l.done).length : 0;
    const initialDays = existing && existing.targetDate
      ? Math.max(1, daysLeftUntil(existing.targetDate) || 1)
      : "";

    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">${existing ? "Edit Chapter / Topic" : "Add Chapter / Topic"}</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <form class="sheet-body" id="chapter-form">
          <div class="field">
            <label for="ch-subject">Subject *</label>
            <select id="ch-subject">
              ${state.subjects.map((s) => `
                <option value="${esc(s.id)}" ${s.id === chosenSubId ? "selected" : ""}>${esc(s.code)} — ${esc(s.name)}</option>
              `).join("")}
            </select>
          </div>
          <div class="field">
            <label for="ch-name">Chapter / Topic Name *</label>
            <input id="ch-name" type="text" required placeholder="e.g. Cardiovascular System" value="${esc(existing?.name || "")}" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="ch-total">Total Lectures *</label>
              <input id="ch-total" type="number" min="1" max="500" required value="${existing ? existing.totalLectures : 40}" />
            </div>
            <div class="field">
              <label for="ch-pace">Daily Pace (Lec/day)</label>
              <input id="ch-pace" type="number" min="0" max="50" placeholder="e.g. 4" value="${existing && existing.dailyPace > 0 ? existing.dailyPace : ""}" />
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="ch-days">Kitne din mein complete?</label>
              <input id="ch-days" type="number" min="1" max="365" placeholder="e.g. 10 din" value="${initialDays}" />
            </div>
            <div class="field">
              <label for="ch-date">Deadline Date</label>
              <input id="ch-date" type="date" value="${esc(existing?.targetDate || "")}" />
            </div>
          </div>

          <div class="field">
            <label for="ch-time">Deadline Time (optional)</label>
            <input id="ch-time" type="time" value="${esc(existing?.targetTime || "")}" />
          </div>

          <div id="ch-plan-preview" class="plan-box hidden"></div>

          <div class="field">
            <label for="ch-notes">Notes (optional)</label>
            <textarea id="ch-notes" placeholder="Book name, faculty, ya important topics...">${esc(existing?.notes || "")}</textarea>
          </div>
          <div class="btn-row">
            ${existing ? `<button type="button" class="btn danger" id="btn-del-ch" style="flex:1">Delete</button>` : ""}
            <button type="submit" class="btn primary" style="flex:2">${existing ? "Save Changes" : "Add Chapter"}</button>
          </div>
        </form>
      `,
      (sheet) => {
        const totalEl = sheet.querySelector("#ch-total");
        const paceEl = sheet.querySelector("#ch-pace");
        const daysEl = sheet.querySelector("#ch-days");
        const dateEl = sheet.querySelector("#ch-date");
        const timeEl = sheet.querySelector("#ch-time");
        const previewEl = sheet.querySelector("#ch-plan-preview");

        function updatePreview() {
          const total = Math.max(1, parseInt(totalEl.value, 10) || 1);
          const rem = Math.max(0, total - doneCount);
          const dStr = dateEl.value;
          const tStr = timeEl.value;
          const pace = parseInt(paceEl.value, 10) || 0;
          const days = dStr ? daysLeftUntil(dStr) : (parseInt(daysEl.value, 10) || null);

          if (!dStr && !pace && !daysEl.value) {
            previewEl.classList.add("hidden");
            return;
          }
          const parts = [];
          if (rem === 0) {
            parts.push("Saare lectures complete ho chuke hain!");
          } else if (days !== null) {
            if (days > 0) {
              const reqPace = Math.ceil(rem / days);
              parts.push(`<strong>${rem} lectures</strong> ÷ <strong>${days} din</strong> = <strong>~${reqPace} lec/day</strong>`);
            } else if (days === 0) {
              parts.push(`<strong>Aaj hi deadline hai!</strong> ${rem} lectures baaki`);
            } else {
              parts.push(`<strong>${Math.abs(days)} din overdue</strong> • ${rem} lectures baaki`);
            }
          } else if (pace > 0) {
            const needDays = Math.ceil(rem / pace);
            parts.push(`<strong>${pace} lec/day</strong> se ~<strong>${needDays} din</strong> mein complete`);
          }
          if (dStr) {
            parts.push(`Deadline: <strong>${esc(formatShortDate(dStr))}${tStr ? ", " + esc(formatTime12(tStr)) : ""}</strong>`);
          }
          previewEl.innerHTML = parts.join("<br/>");
          previewEl.classList.remove("hidden");
        }

        // Entering "Kitne din" auto-fills deadline date & required pace
        daysEl.oninput = () => {
          const d = parseInt(daysEl.value, 10);
          if (d >= 1 && d <= 365) {
            dateEl.value = todayStr(d);
            const total = Math.max(1, parseInt(totalEl.value, 10) || 1);
            const rem = Math.max(1, total - doneCount);
            paceEl.value = String(Math.ceil(rem / d));
          }
          updatePreview();
        };

        // Entering "Daily Pace" (e.g. 4 lec/day) auto-fills days & deadline date
        paceEl.oninput = () => {
          const p = parseInt(paceEl.value, 10);
          if (p >= 1 && p <= 50) {
            const total = Math.max(1, parseInt(totalEl.value, 10) || 1);
            const rem = Math.max(1, total - doneCount);
            const needDays = Math.ceil(rem / p);
            daysEl.value = String(needDays);
            dateEl.value = todayStr(needDays);
          }
          updatePreview();
        };

        // Picking Deadline Date updates days & required pace
        dateEl.onchange = () => {
          if (dateEl.value) {
            const dl = daysLeftUntil(dateEl.value);
            if (dl !== null && dl >= 1) {
              daysEl.value = String(dl);
              const total = Math.max(1, parseInt(totalEl.value, 10) || 1);
              const rem = Math.max(1, total - doneCount);
              paceEl.value = String(Math.ceil(rem / dl));
            } else {
              daysEl.value = "";
            }
          } else {
            daysEl.value = "";
          }
          updatePreview();
        };

        totalEl.oninput = () => {
          const d = parseInt(daysEl.value, 10);
          if (d >= 1) {
            const total = Math.max(1, parseInt(totalEl.value, 10) || 1);
            const rem = Math.max(1, total - doneCount);
            paceEl.value = String(Math.ceil(rem / d));
          }
          updatePreview();
        };

        timeEl.onchange = updatePreview;
        updatePreview();

        if (existing) {
          sheet.querySelector("#btn-del-ch").onclick = () => {
            confirmDeleteChapter(defaultSubId, chId);
          };
        }
        sheet.querySelector("#chapter-form").onsubmit = (e) => {
          e.preventDefault();
          const targetSubId = sheet.querySelector("#ch-subject").value;
          const targetSub = getSubject(targetSubId);
          if (!targetSub) return;
          const name = sheet.querySelector("#ch-name").value.trim();
          const totalLectures = Math.max(1, Math.min(500, parseInt(totalEl.value, 10) || 1));
          const dailyPace = Math.max(0, Math.min(50, parseInt(paceEl.value, 10) || 0));
          const targetDate = dateEl.value || "";
          const targetTime = timeEl.value || "";
          const notes = sheet.querySelector("#ch-notes").value.trim();
          if (!name) return;

          if (existing) {
            const oldSub = getSubject(defaultSubId);
            existing.name = name;
            existing.totalLectures = totalLectures;
            existing.dailyPace = dailyPace;
            existing.targetDate = targetDate;
            existing.targetTime = targetTime;
            existing.notes = notes;
            existing.updatedAt = Date.now();
            const updated = normalizeChapter(existing);
            if (targetSubId !== defaultSubId && oldSub) {
              oldSub.chapters = oldSub.chapters.filter((c) => c.id !== existing.id);
              targetSub.chapters.push(updated);
            } else {
              const idx = targetSub.chapters.findIndex((c) => c.id === existing.id);
              if (idx >= 0) targetSub.chapters[idx] = updated;
            }
            showToast("Chapter & deadline saved!");
          } else {
            const newCh = normalizeChapter({
              id: uid("ch"),
              name,
              totalLectures,
              dailyPace,
              lectures: makeDefaultLectures(totalLectures),
              targetDate,
              targetTime,
              notes,
              updatedAt: Date.now(),
            });
            targetSub.chapters.unshift(newCh);
            ui.tab = "subjects";
            ui.selectedSubjectId = targetSub.id;
            showToast(`${name} (${totalLectures} lec) added!`);
          }
          saveState();
          haptic();
          closeModal();
          render();
        };
      },
      { type: "chapter-form" }
    );
  }

  function openChapterLecturesModal(subId, chId, viewMode = "grid", lecFilter = "all") {
    const sub = getSubject(subId);
    const ch = getChapter(subId, chId);
    if (!sub || !ch) return;
    const st = chapterStats(ch);

    const visibleLectures = ch.lectures.filter((l) => {
      if (lecFilter === "pending") return !l.done;
      if (lecFilter === "done") return l.done;
      if (lecFilter === "imp") return l.imp;
      return true;
    });

    openModal(
      `
        <div class="sheet-header">
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;gap:6px">
              <span class="code-pill" style="background:${esc(sub.color)};font-size:10px;padding:1px 6px;border-radius:6px">${esc(sub.code)}</span>
              <span style="font-size:12px;color:var(--text-3);font-weight:700">${st.done} / ${st.total} (${st.pct}%)</span>
            </div>
            <h3 class="sheet-title" style="margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ch.name)}</h3>
          </div>
          <button type="button" class="icon-btn" id="lm-edit" aria-label="Edit">${ICONS.edit}</button>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="sheet-body">
          <div class="progress-track lg">
            <div class="progress-fill" style="width:${st.pct}%;background:${st.status === "done" ? "var(--success)" : esc(sub.color)}"></div>
          </div>

          <!-- Milestones -->
          <div class="toggle-grid">
            <button type="button" class="toggle-pill ${ch.notesDone ? "active" : ""}" id="lm-notes-done">
              <span>${ch.notesDone ? "✓" : "○"}</span>
              <span>Notes Done</span>
            </button>
            <button type="button" class="toggle-pill ${ch.pyqDone ? "active" : ""}" id="lm-pyq-done">
              <span>${ch.pyqDone ? "✓" : "○"}</span>
              <span>MCQ / PYQ</span>
            </button>
            <button type="button" class="toggle-pill warn ${ch.needsRevision ? "active" : ""}" id="lm-needs-rev">
              <span>${ch.needsRevision ? "!" : "○"}</span>
              <span>Revision</span>
            </button>
          </div>

          <div class="rev-bar">
            <div>
              <div style="font-size:12.5px;font-weight:700">Revision Count</div>
              <div style="font-size:11px;color:var(--text-3)">Kitni baar revise kiya</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <button type="button" class="step-btn" id="lm-rev-minus" ${ch.revisions <= 0 ? "disabled" : ""}>−</button>
              <strong style="min-width:44px;text-align:center">${ch.revisions}x</strong>
              <button type="button" class="step-btn primary" id="lm-rev-plus">+</button>
            </div>
          </div>

          <!-- Quick Bulk Actions -->
          <div class="btn-row">
            <button type="button" class="btn primary sm" id="lm-next-one" ${st.done >= st.total ? "disabled" : ""}>+1 Next</button>
            <button type="button" class="btn sm" id="lm-range">Mark Range</button>
            <button type="button" class="btn sm" id="lm-all-done" ${st.done >= st.total ? "disabled" : ""}>All Done</button>
            <button type="button" class="btn danger sm" id="lm-reset" ${st.done === 0 ? "disabled" : ""}>Reset</button>
          </div>

          <!-- View Switcher & Filters -->
          <div class="segmented">
            <button type="button" class="${viewMode === "grid" ? "active" : ""}" data-vm="grid">Grid View (1–${st.total})</button>
            <button type="button" class="${viewMode === "list" ? "active" : ""}" data-vm="list">List + Notes</button>
          </div>

          <div class="chips-row">
            <button type="button" class="chip ${lecFilter === "all" ? "active" : ""}" data-lf="all">All (${st.total})</button>
            <button type="button" class="chip ${lecFilter === "pending" ? "active" : ""}" data-lf="pending">Pending (${st.total - st.done})</button>
            <button type="button" class="chip ${lecFilter === "done" ? "active" : ""}" data-lf="done">Done (${st.done})</button>
            <button type="button" class="chip ${lecFilter === "imp" ? "active" : ""}" data-lf="imp">★ Imp (${st.imp})</button>
          </div>

          ${visibleLectures.length === 0 ? `
            <div class="empty-state" style="padding:18px">
              <p style="margin:0">Is filter mein koi lecture nahi hai.</p>
            </div>
          ` : viewMode === "grid" ? `
            <div class="lec-grid">
              ${visibleLectures.map((l) => `
                <button type="button" class="lec-tile ${l.done ? "done" : ""}" data-toggle-lec="${l.n}" aria-label="Lecture ${l.n}">
                  ${l.imp ? `<span class="star-dot">★</span>` : ""}
                  <span>${l.n}</span>
                  ${l.note ? `<span class="note-dot"></span>` : ""}
                </button>
              `).join("")}
            </div>
            <div style="font-size:11.5px;color:var(--text-3);text-align:center">
              Tap karein Done mark karne ke liye • Har lecture ka naam/note & ★ star add karne ke liye <strong>List + Notes</strong> kholein.
            </div>
          ` : `
            <div class="lec-list">
              ${visibleLectures.map((l) => `
                <div class="lec-row ${l.done ? "done" : ""}">
                  <button type="button" class="lec-check" data-toggle-lec="${l.n}" aria-label="Toggle lecture ${l.n}">
                    ${l.done ? ICONS.check : ""}
                  </button>
                  <span class="lec-num">L${l.n}</span>
                  <input type="text" class="lec-note-input" data-note-lec="${l.n}" placeholder="Topic / note (optional)..." value="${esc(l.note)}" />
                  <button type="button" class="star-btn ${l.imp ? "active" : ""}" data-star-lec="${l.n}" aria-label="Star lecture ${l.n}">
                    ${l.imp ? "★" : "☆"}
                  </button>
                </div>
              `).join("")}
            </div>
          `}

          <!-- Chapter Notes -->
          <div class="field" style="margin-top:4px">
            <label for="lm-ch-notes">Chapter Notes</label>
            <textarea id="lm-ch-notes" placeholder="Yahan chapter ke notes ya revision tips likhein...">${esc(ch.notes)}</textarea>
          </div>
        </div>
      `,
      (sheet) => {
        const reopen = (vm = viewMode, lf = lecFilter) => {
          openChapterLecturesModal(subId, chId, vm, lf);
          render();
        };

        sheet.querySelector("#lm-edit").onclick = () => openChapterFormModal(subId, chId);
        sheet.querySelector("#lm-notes-done").onclick = () => {
          ch.notesDone = !ch.notesDone;
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          reopen();
        };
        sheet.querySelector("#lm-pyq-done").onclick = () => {
          ch.pyqDone = !ch.pyqDone;
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          reopen();
        };
        sheet.querySelector("#lm-needs-rev").onclick = () => {
          ch.needsRevision = !ch.needsRevision;
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          reopen();
        };
        sheet.querySelector("#lm-rev-minus").onclick = () => {
          if (ch.revisions > 0) ch.revisions--;
          ch.updatedAt = Date.now();
          saveState();
          reopen();
        };
        sheet.querySelector("#lm-rev-plus").onclick = () => {
          ch.revisions = (ch.revisions || 0) + 1;
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          reopen();
        };
        sheet.querySelector("#lm-next-one").onclick = () => {
          const idx = ch.lectures.findIndex((l) => !l.done);
          if (idx >= 0) {
            ch.lectures[idx].done = true;
            recordActivity(1);
            ch.updatedAt = Date.now();
            saveState();
            haptic();
            reopen();
          }
        };
        sheet.querySelector("#lm-all-done").onclick = () => {
          let added = 0;
          for (const l of ch.lectures) {
            if (!l.done) {
              l.done = true;
              added++;
            }
          }
          if (added > 0) recordActivity(added);
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          showToast(`All ${ch.totalLectures} lectures marked Done!`);
          reopen();
        };
        sheet.querySelector("#lm-reset").onclick = () => {
          openConfirmModal(
            "Reset Lectures?",
            `"${ch.name}" ke saare completed ticks reset ho jayenge. Notes safe rahenge.`,
            "Reset",
            () => {
              for (const l of ch.lectures) l.done = false;
              ch.updatedAt = Date.now();
              saveState();
              reopen();
            }
          );
        };
        sheet.querySelector("#lm-range").onclick = () => openMarkRangeModal(subId, chId, viewMode, lecFilter);

        sheet.querySelectorAll("[data-vm]").forEach((b) => {
          b.onclick = () => reopen(b.dataset.vm, lecFilter);
        });
        sheet.querySelectorAll("[data-lf]").forEach((b) => {
          b.onclick = () => reopen(viewMode, b.dataset.lf);
        });
        sheet.querySelectorAll("[data-toggle-lec]").forEach((b) => {
          b.onclick = () => {
            const n = parseInt(b.dataset.toggleLec, 10);
            const l = ch.lectures.find((x) => x.n === n);
            if (!l) return;
            l.done = !l.done;
            recordActivity(l.done ? 1 : -1);
            ch.updatedAt = Date.now();
            saveState();
            haptic();
            reopen();
          };
        });
        sheet.querySelectorAll("[data-star-lec]").forEach((b) => {
          b.onclick = () => {
            const n = parseInt(b.dataset.starLec, 10);
            const l = ch.lectures.find((x) => x.n === n);
            if (!l) return;
            l.imp = !l.imp;
            ch.updatedAt = Date.now();
            saveState();
            haptic();
            reopen();
          };
        });
        sheet.querySelectorAll("[data-note-lec]").forEach((inp) => {
          inp.oninput = () => {
            const n = parseInt(inp.dataset.noteLec, 10);
            const l = ch.lectures.find((x) => x.n === n);
            if (!l) return;
            l.note = inp.value;
            ch.updatedAt = Date.now();
            saveState();
          };
        });
        const chNotes = sheet.querySelector("#lm-ch-notes");
        chNotes.oninput = () => {
          ch.notes = chNotes.value;
          ch.updatedAt = Date.now();
          saveState();
        };
      },
      { type: "lectures", subjectId: subId, chapterId: chId }
    );
  }

  function openMarkRangeModal(subId, chId, viewMode, lecFilter) {
    const ch = getChapter(subId, chId);
    if (!ch) return;
    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">Mark Lecture Range Done</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <form class="sheet-body" id="range-form">
          <div style="font-size:13px;color:var(--text-2)">
            Ek saath multiple lectures tick karein (e.g., 1 se 15 tak done):
          </div>
          <div class="field-row">
            <div class="field">
              <label for="rg-from">From Lecture</label>
              <input id="rg-from" type="number" min="1" max="${ch.totalLectures}" value="1" required />
            </div>
            <div class="field">
              <label for="rg-to">To Lecture</label>
              <input id="rg-to" type="number" min="1" max="${ch.totalLectures}" value="${Math.min(10, ch.totalLectures)}" required />
            </div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn" id="rg-back" style="flex:1">Cancel</button>
            <button type="submit" class="btn primary" style="flex:2">Mark Done</button>
          </div>
        </form>
      `,
      (sheet) => {
        sheet.querySelector("#rg-back").onclick = () => openChapterLecturesModal(subId, chId, viewMode, lecFilter);
        sheet.querySelector("#range-form").onsubmit = (e) => {
          e.preventDefault();
          const a = Math.max(1, parseInt(sheet.querySelector("#rg-from").value, 10) || 1);
          const b = Math.min(ch.totalLectures, parseInt(sheet.querySelector("#rg-to").value, 10) || a);
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          let added = 0;
          for (const l of ch.lectures) {
            if (l.n >= lo && l.n <= hi && !l.done) {
              l.done = true;
              added++;
            }
          }
          if (added > 0) recordActivity(added);
          ch.updatedAt = Date.now();
          saveState();
          haptic();
          showToast(`Lectures ${lo}–${hi} marked Done!`);
          openChapterLecturesModal(subId, chId, viewMode, lecFilter);
          render();
        };
      },
      { type: "range" }
    );
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm) {
    openModal(
      `
        <div class="sheet-header">
          <h3 class="sheet-title">${esc(title)}</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="sheet-body">
          <p style="margin:0;color:var(--text-2);font-size:13.5px">${esc(message)}</p>
          <div class="btn-row">
            <button type="button" class="btn" data-close-modal id="cf-cancel" style="flex:1">Cancel</button>
            <button type="button" class="btn danger" id="cf-ok" style="flex:1">${esc(confirmLabel)}</button>
          </div>
        </div>
      `,
      (sheet) => {
        sheet.querySelector("#cf-cancel").onclick = closeModal;
        sheet.querySelector("#cf-ok").onclick = () => {
          closeModal();
          onConfirm();
        };
      },
      { type: "confirm" }
    );
  }

  function confirmDeleteSubject(subId) {
    const sub = getSubject(subId);
    if (!sub) return;
    openConfirmModal(
      `Delete "${sub.code}"?`,
      `${sub.name} aur uske andar ke ${sub.chapters.length} chapters delete ho jayenge.`,
      "Delete",
      () => {
        state.subjects = state.subjects.filter((s) => s.id !== subId);
        ui.selectedSubjectId = null;
        saveState();
        showToast(`${sub.code} deleted.`);
        render();
      }
    );
  }

  function confirmDeleteChapter(subId, chId) {
    const sub = getSubject(subId);
    const ch = getChapter(subId, chId);
    if (!sub || !ch) return;
    openConfirmModal(
      `Delete Chapter?`,
      `"${ch.name}" (${ch.totalLectures} lectures) delete ho jayega.`,
      "Delete",
      () => {
        sub.chapters = sub.chapters.filter((c) => c.id !== chId);
        saveState();
        showToast("Chapter deleted.");
        render();
      }
    );
  }

  function confirmResetAll() {
    openConfirmModal(
      "Saara Data Clear Karein?",
      "Aapke saare subjects, chapters, notes aur lecture ticks delete ho jayenge. Pehle Export Backup kar lena best hai.",
      "Yes, Clear All",
      () => {
        state = {
          version: 1,
          settings: { ...state.settings },
          activity: {},
          subjects: [],
        };
        ui.selectedSubjectId = null;
        saveState();
        showToast("Data cleared.");
        render();
      }
    );
  }

  // Backup / Restore / Share
  function exportBackupJson() {
    const json = JSON.stringify(state, null, 2);
    const fileName = `norcet-tracker-backup-${todayStr(0)}.json`;
    if (HAS_ANDROID && typeof window.AndroidBridge.exportJson === "function") {
      window.AndroidBridge.exportJson(json, fileName);
      return;
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Backup download ho gaya!");
  }

  function importBackupJson() {
    if (HAS_ANDROID && typeof window.AndroidBridge.importJson === "function") {
      window.AndroidBridge.importJson();
      return;
    }
    const input = document.getElementById("file-import-input");
    input.value = "";
    input.click();
  }

  function applyImportedJson(rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed || !Array.isArray(parsed.subjects)) {
        showToast("Invalid backup file!");
        return;
      }
      state = normalizeState(parsed);
      ui.selectedSubjectId = null;
      applyTheme();
      saveState();
      showToast(`Backup restored (${state.subjects.length} subjects)!`);
      render();
    } catch (e) {
      showToast("Backup file read nahi hui.");
    }
  }

  function shareProgressReport() {
    const g = globalStats();
    const lines = [
      `📊 ${state.settings.examName || "NORCET"} Study Progress (${todayStr(0)})`,
      `Overall: ${g.done} / ${g.total} lectures (${g.pct}%)`,
      `Today: ${g.todayCount} / ${state.settings.dailyGoal} lec | Streak: ${g.streak} days`,
      "",
    ];
    for (const sub of state.subjects) {
      const st = subjectStats(sub);
      if (st.total === 0) continue;
      lines.push(`• ${sub.code}: ${st.done}/${st.total} (${st.pct}%)`);
      for (const ch of sub.chapters) {
        const cst = chapterStats(ch);
        lines.push(`   - ${ch.name}: ${cst.done}/${cst.total}`);
      }
    }
    const text = lines.join("\n");
    if (HAS_ANDROID && typeof window.AndroidBridge.shareText === "function") {
      window.AndroidBridge.shareText(text);
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "NORCET Progress", text }).catch(() => {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast("Progress report copied!"));
    } else {
      showToast("Share preview mein available nahi hai.");
    }
  }

  // Native Android Hooks
  window.__norcetHandleBack = function () {
    if (ui.activeModal) {
      closeModal();
      return true;
    }
    if (ui.tab === "subjects" && ui.selectedSubjectId) {
      ui.selectedSubjectId = null;
      render();
      return true;
    }
    if (ui.tab !== "home") {
      ui.tab = "home";
      render();
      return true;
    }
    return false;
  };

  window.__norcetOnImportJson = function (rawJson) {
    applyImportedJson(rawJson);
  };

  window.__norcetOnExportResult = function (ok, msg) {
    showToast(msg || (ok ? "Backup saved!" : "Backup cancelled."));
  };

  window.__norcetApplySafeInsets = function (topPx, bottomPx) {
    document.documentElement.style.setProperty("--safe-top", `${topPx}px`);
    document.documentElement.style.setProperty("--safe-bottom", `${bottomPx}px`);
  };

  window.__norcetOnNotifPerm = function (granted) {
    if (granted) {
      showToast("Notification permission allowed!");
    } else {
      showToast("Notification permission deny ho gayi — Settings se allow karein.");
    }
    if (ui.tab === "settings") render();
  };

  function parseTimeHHMM(str, fallbackH, fallbackM) {
    const parts = String(str || "").split(":");
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    return {
      h: !isNaN(h) && h >= 0 && h <= 23 ? h : fallbackH,
      m: !isNaN(m) && m >= 0 && m <= 59 ? m : fallbackM,
    };
  }

  function syncNativeReminders() {
    if (!HAS_ANDROID || typeof window.AndroidBridge.setReminders !== "function") return;
    const rem = state.settings.reminders || {};
    const t1 = parseTimeHHMM(rem.time1, 20, 0);
    const t2 = parseTimeHHMM(rem.time2, 8, 0);
    try {
      window.AndroidBridge.setReminders(
        !!rem.enabled1, t1.h, t1.m,
        !!rem.enabled2, t2.h, t2.m,
        String(rem.message || "")
      );
    } catch (_) {}
  }

  // Global Static Controls
  document.getElementById("btn-back").onclick = () => {
    ui.selectedSubjectId = null;
    render();
  };
  document.getElementById("btn-theme").onclick = () => {
    state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
    haptic();
    if (ui.tab === "settings") render();
  };
  document.getElementById("fab").onclick = openQuickAddMenu;
  document.getElementById("modal-backdrop").onclick = closeModal;

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.onclick = () => {
      ui.tab = btn.dataset.tab;
      if (ui.tab !== "subjects") ui.selectedSubjectId = null;
      render();
      document.getElementById("main-content").scrollTop = 0;
    };
  });

  document.getElementById("file-import-input").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyImportedJson(String(reader.result || ""));
    reader.readAsText(file);
  };

  // Boot
  applyTheme();
  render();
})();
