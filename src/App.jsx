// src/App.jsx
import React, { useEffect, useState } from "react";
import Setup from "./Setup.jsx";
import Tracker from "./Tracker.jsx";
import Dashboard from "./Dashboard.jsx";

/* =========================================================
   PERMANENT DEFAULT ACTIVITIES (CANNOT BE REMOVED)
========================================================= */
const DEFAULT_DAILY = [
  "Fajr Salah",
  "Exercise (30 min)",
  "Quran & Islamic Learning",
  "Car Driving Practice",
  "Breakfast & Ready",
  "Programming Technology Learning",
  "Aptitude Learning",
  "Dhuhr Salah",
  "English Learning (Interview Prep)",
  "Programming Projects / Revision",
  "Asr Salah",
  "Family & Friends Time",
  "Maghrib Salah",
  "Mock Interview / Speaking Practice",
  "Isha Salah",
  "Family Time / Dinner",
  "End of Day Reflection & Journaling",
  "Sleep (on time)",
];

const DEFAULT_WEEKLY = [
  { name: "Programming Technology + English Grammar", days: ["Mon"] },
  { name: "Aptitude Practice + Mock Interviews", days: ["Tue"] },
  { name: "Programming Concepts (New Tech) + Vocabulary", days: ["Wed"] },
  { name: "Aptitude Tests + Speaking Practice", days: ["Thu"] },
  { name: "Programming Projects + Jumu’ah & Islamic Studies", days: ["Fri"] },
  { name: "English Mock Interviews + Programming Revision", days: ["Sat"] },
  { name: "Family & Friends + Planning", days: ["Sun"] },
  { name: "Habit Tracking Review", days: ["Sun"] },
  { name: "Diverse Content (Podcast / Book)", days: ["Sun"] },
  { name: "Networking / Developer Community", days: ["Sun"] },
];

export default function App() {
  /* =========================================================
       STATE
  ========================================================= */
  const [activities, setActivities] = useState({ daily: [], weekly: [] });
  const [history, setHistory] = useState({});
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [activePage, setActivePage] = useState("tracker");
  const [theme, setTheme] = useState("light");
  const [initialized, setInitialized] = useState(false);

  /* =========================================================
       INITIAL LOAD — runs once
  ========================================================= */
 useEffect(() => {
  // THEME
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    setTheme("dark");
    document.body.classList.add("dark");
  }

  // ACTIVITIES LOAD + CLEANING ==========================
  const savedActivities = localStorage.getItem("activities");
  let loadedActivities;

  const normalizeDaily = (arr) => {
    return arr
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && item.name) return item.name;
        return null;
      })
      .filter(Boolean);
  };

  const normalizeWeekly = (arr) => {
    const clean = arr
      .map((w) => {
        if (!w || typeof w !== "object") return null;
        if (!w.name) return null;

        return {
          name: w.name,
          days: Array.isArray(w.days) ? w.days : [],
        };
      })
      .filter(Boolean);

    // remove duplicates by name
    const unique = [];
    const seen = new Set();

    for (const w of clean) {
      if (!seen.has(w.name)) {
        seen.add(w.name);
        unique.push(w);
      }
    }

    return unique;
  };

  if (!savedActivities) {
    loadedActivities = {
      daily: [...DEFAULT_DAILY],
      weekly: [...DEFAULT_WEEKLY],
    };
  } else {
    const parsed = JSON.parse(savedActivities);

    loadedActivities = {
      daily: [
        ...DEFAULT_DAILY,
        ...normalizeDaily(parsed.daily || []).filter(
          (d) => !DEFAULT_DAILY.includes(d)
        ),
      ],
      weekly: [
        ...DEFAULT_WEEKLY,
        ...normalizeWeekly(parsed.weekly || []).filter(
          (w) => !DEFAULT_WEEKLY.some((dw) => dw.name === w.name)
        ),
      ],
    };
  }

  setActivities(loadedActivities);

  // HISTORY LOAD =========================================
  const savedHistory = localStorage.getItem("activity_history");
  if (savedHistory) {
    try {
      setHistory(JSON.parse(savedHistory));
    } catch {
      setHistory({});
    }
  }

  setInitialized(true);
}, []);


  /* =========================================================
       SAVE activities to localStorage
  ========================================================= */
  useEffect(() => {
    if (!initialized) return;
    localStorage.setItem("activities", JSON.stringify(activities));
  }, [activities, initialized]);

  /* =========================================================
       SAVE history to localStorage
  ========================================================= */
  useEffect(() => {
    if (!initialized) return;
    localStorage.setItem("activity_history", JSON.stringify(history));
  }, [history, initialized]);

  /* =========================================================
       TOGGLE CHECKBOX (Tracker)
  ========================================================= */
  const updateDayStatus = (section, name, value) => {
    setHistory((prev) => {
      const old = prev[currentDate] || { daily: {}, weekly: {} };

      const updated = {
        daily: { ...old.daily },
        weekly: { ...old.weekly },
      };

      if (section === "daily") updated.daily[name] = value;
      if (section === "weekly") updated.weekly[name] = value;

      return { ...prev, [currentDate]: updated };
    });
  };

  /* =========================================================
       THEME SWITCHER
  ========================================================= */
  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.body.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
  };

  /* =========================================================
       EXPORT / IMPORT BACKUP
  ========================================================= */
  const exportBackup = () => {
    const data = {
      activities,
      history,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "activity_backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (x) => {
      try {
        const json = JSON.parse(x.target.result);

        // keep structure consistent
        setActivities({
          daily: json.activities?.daily || [],
          weekly: json.activities?.weekly || [],
        });
        setHistory(json.history || {});
        alert("Backup restored!");
      } catch {
        alert("Invalid backup file.");
      }
    };
    reader.readAsText(file);
  };

  /* =========================================================
       RENDER
  ========================================================= */
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-top">
          <div>
            <h1>Activity Tracker</h1>
            <p className="muted">
              Track your daily & weekly habits with a clean, simple UI.
            </p>
          </div>

          <div className="header-right">
            <button className="btn-small ghost" onClick={toggleTheme}>
              {theme === "dark" ? "☀ Light" : "🌙 Dark"}
            </button>

            <button className="btn-small" onClick={exportBackup}>
              ⬇ Export
            </button>

            <label className="btn-small import-btn">
              ⬆ Import
              <input
                type="file"
                hidden
                accept="application/json"
                onChange={importBackup}
              />
            </label>
          </div>
        </div>

        <nav className="top-nav">
          <button
            className={activePage === "tracker" ? "active" : ""}
            onClick={() => setActivePage("tracker")}
          >
            Tracker
          </button>

          <button
            className={activePage === "dashboard" ? "active" : ""}
            onClick={() => setActivePage("dashboard")}
          >
            Dashboard
          </button>
        </nav>
      </header>

      <main className="layout">
        {activePage === "tracker" && (
          <>
            <Setup activities={activities} setActivities={setActivities} />
            <Tracker
              activities={activities}
              history={history}
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
              updateDayStatus={updateDayStatus}
            />
          </>
        )}

        {activePage === "dashboard" && (
          <Dashboard activities={activities} history={history} />
        )}
      </main>
    </div>
  );
}
