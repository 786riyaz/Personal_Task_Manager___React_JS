// src/activityConfig.js

// =======================================
// CATEGORY VISUAL META (icon + color)
// =======================================
export const CATEGORY_META = {
  "Salah": { icon: "🕌", color: "#7c3aed" },
  "Health": { icon: "🏋", color: "#16a34a" },
  "Islamic Learning": { icon: "📖", color: "#0ea5e9" },
  "Programming / Work": { icon: "💻", color: "#9333ea" },
  "Aptitude": { icon: "🧠", color: "#eab308" },
  "English / Interview": { icon: "🎙", color: "#ec4899" },
  "Family & Social": { icon: "👨‍👩‍👧", color: "#06b6d4" },
  "Life Skills": { icon: "🛠", color: "#22c55e" },
  "Personal": { icon: "🙋", color: "#64748b" },
  "Reflection / Night": { icon: "🌙", color: "#475569" },
  "Other / Custom": { icon: "🧩", color: "#9ca3af" },
};

export const CATEGORY_ORDER = [
  "Salah",
  "Health",
  "Islamic Learning",
  "Programming / Work",
  "Aptitude",
  "English / Interview",
  "Family & Social",
  "Life Skills",
  "Personal",
  "Reflection / Night",
  "Other / Custom",
];

// =======================================
// DEFAULT DAILY ACTIVITIES
// (single source of truth)
// =======================================
export const DEFAULT_DAILY = {
  "Fajr Salah": { time: "05:30", category: "Salah" },
  "Exercise (30 min)": { time: "05:50", category: "Health" },
  "Quran & Islamic Learning": {
    time: "06:20",
    category: "Islamic Learning",
  },
  "Car Driving Practice": { time: "06:40", category: "Life Skills" },
  "Breakfast & Ready": { time: "07:10", category: "Personal" },
  "Programming Technology Learning": {
    time: "07:40",
    category: "Programming / Work",
  },
  "Aptitude Learning": { time: "11:30", category: "Aptitude" },
  "Dhuhr Salah": { time: "13:30", category: "Salah" },
  "English Learning (Interview Prep)": {
    time: "13:50",
    category: "English / Interview",
  },
  "Programming Projects / Revision": {
    time: "15:30",
    category: "Programming / Work",
  },
  "Asr Salah": { time: "17:30", category: "Salah" },
  "Family & Friends Time": {
    time: "17:50",
    category: "Family & Social",
  },
  "Maghrib Salah": { time: "19:00", category: "Salah" },
  "Mock Interview / Speaking Practice": {
    time: "19:20",
    category: "English / Interview",
  },
  "Isha Salah": { time: "20:30", category: "Salah" },
  "Family Time / Dinner": {
    time: "20:50",
    category: "Family & Social",
  },
  "End of Day Reflection & Journaling": {
    time: "21:30",
    category: "Reflection / Night",
  },
  "Sleep (on time)": { time: "22:00", category: "Health" },
};

export const DEFAULT_DAILY_NAMES = Object.keys(DEFAULT_DAILY);
export const DEFAULT_DAILY_SET = new Set(DEFAULT_DAILY_NAMES);

// =======================================
// DEFAULT WEEKLY ACTIVITIES
// (category + days)
// =======================================
export const DEFAULT_WEEKLY = {
  "Programming Technology + English Grammar": {
    category: "Programming / Work",
    days: ["Mon"],
  },
  "Aptitude Practice + Mock Interviews": {
    category: "Aptitude",
    days: ["Tue"],
  },
  "Programming Concepts (New Tech) + Vocabulary": {
    category: "Programming / Work",
    days: ["Wed"],
  },
  "Aptitude Tests + Speaking Practice": {
    category: "Aptitude",
    days: ["Thu"],
  },
  "Programming Projects + Jumu'ah & Islamic Studies": {
    category: "Programming / Work",
    days: ["Fri"],
  },
  "English Mock Interviews + Programming Revision": {
    category: "English / Interview",
    days: ["Sat"],
  },
  "Family & Friends + Planning": {
    category: "Family & Social",
    days: ["Sun"],
  },
  "Habit Tracking Review": {
    category: "Reflection / Night",
    days: ["Sun"],
  },
  "Diverse Content (Podcast / Book)": {
    category: "Personal",
    days: ["Sun"],
  },
  "Networking / Developer Community": {
    category: "Programming / Work",
    days: ["Sun"],
  },
};

export const DEFAULT_WEEKLY_ITEMS = Object.entries(DEFAULT_WEEKLY).map(
  ([name, v]) => ({
    name,
    days: v.days || [],
  })
);

export const DEFAULT_WEEKLY_SET = new Set(Object.keys(DEFAULT_WEEKLY));

// =======================================
// HELPERS
// =======================================
export function formatTimeLabel(time24) {
  if (!time24) return "";
  const [hStr, mStr = "00"] = time24.split(":");
  let h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return "";

  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const hh = String(h12).padStart(2, "0");
  return `${hh}:${mStr} ${ampm}`;
}

// customMeta: { "My Activity": { time, category }, ... }
export function getDailyMeta(name, customMeta = {}) {
  const custom = customMeta[name];
  if (custom) {
    const time = custom.time || "";
    return {
      category: custom.category || "Other / Custom",
      time,
      timeLabel: formatTimeLabel(time),
      sortKey: time || "99:99",
    };
  }

  const def = DEFAULT_DAILY[name];
  if (def) {
    const time = def.time || "";
    return {
      category: def.category || "Other / Custom",
      time,
      timeLabel: formatTimeLabel(time),
      sortKey: time || "99:99",
    };
  }

  // fallback for unknown names
  return {
    category: "Other / Custom",
    time: "",
    timeLabel: "",
    sortKey: "99:99",
  };
}

export function getWeeklyMeta(name) {
  const def = DEFAULT_WEEKLY[name];
  const category = def?.category || "Other / Custom";
  return {
    category,
    time: "",
    timeLabel: "",
  };
}
