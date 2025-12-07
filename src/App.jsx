// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./Navbar.jsx";
import Tracker from "./Tracker.jsx";
import Dashboard from "./Dashboard.jsx";
import Setup from "./Setup.jsx";
import MonthView from "./MonthView.jsx";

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
  {
    name: "Programming Projects + Jumu’ah & Islamic Studies",
    days: ["Fri"],
  },
  { name: "English Mock Interviews + Programming Revision", days: ["Sat"] },
  { name: "Family & Friends + Planning", days: ["Sun"] },
  { name: "Habit Tracking Review", days: ["Sun"] },
  { name: "Diverse Content (Podcast / Book)", days: ["Sun"] },
  { name: "Networking / Developer Community", days: ["Sun"] },
];

const THEME_CLASSES = ["theme-light", "theme-dark", "theme-purple"];

function applyThemeClass(theme) {
  THEME_CLASSES.forEach((cls) => document.body.classList.remove(cls));
  document.body.classList.add(`theme-${theme}`);
}

export default function App() {
  const [activities, setActivities] = useState({ daily: [], weekly: [] });
  const [history, setHistory] = useState({});
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [theme, setTheme] = useState("purple");
  const [initialized, setInitialized] = useState(false);

  /* -----------------------------------------
      INITIAL LOAD
  ----------------------------------------- */
  useEffect(() => {
    let savedTheme = localStorage.getItem("theme");
    if (!["light", "dark", "purple"].includes(savedTheme)) {
      savedTheme = "purple";
    }
    setTheme(savedTheme);
    applyThemeClass(savedTheme);

    const normalizeDaily = (arr) =>
      (arr || []).map((x) => (typeof x === "string" ? x : x?.name)).filter(Boolean);

    const normalizeWeekly = (arr) =>
      (arr || [])
        .map((w) => (w?.name ? { name: w.name, days: w.days || [] } : null))
        .filter(Boolean);

    const saved = localStorage.getItem("activities");
    let loaded;

    if (!saved) {
      loaded = {
        daily: [...DEFAULT_DAILY],
        weekly: [...DEFAULT_WEEKLY],
      };
    } else {
      const parsed = JSON.parse(saved);
      loaded = {
        daily: [
          ...DEFAULT_DAILY,
          ...normalizeDaily(parsed.daily).filter((d) => !DEFAULT_DAILY.includes(d)),
        ],
        weekly: [
          ...DEFAULT_WEEKLY,
          ...normalizeWeekly(parsed.weekly).filter(
            (w) => !DEFAULT_WEEKLY.some((dw) => dw.name === w.name)
          ),
        ],
      };
    }

    setActivities(loaded);

    const savedHistory = localStorage.getItem("activity_history");
    setHistory(savedHistory ? JSON.parse(savedHistory) : {});

    setInitialized(true);
  }, []);

  /* -----------------------------------------
      SAVE ACTIVITIES
  ----------------------------------------- */
  useEffect(() => {
    if (!initialized) return;
    localStorage.setItem("activities", JSON.stringify(activities));
  }, [activities, initialized]);

  /* -----------------------------------------
      SAVE HISTORY
  ----------------------------------------- */
  useEffect(() => {
    if (!initialized) return;
    localStorage.setItem("activity_history", JSON.stringify(history));
  }, [history, initialized]);

  /* -----------------------------------------
      TOGGLE CHECKBOX
  ----------------------------------------- */
  const updateDayStatus = (type, name, value) => {
    setHistory((prev) => {
      const old = prev[currentDate] || { daily: {}, weekly: {} };
      const updated = {
        daily: { ...old.daily },
        weekly: { ...old.weekly },
      };
      if (type === "daily") updated.daily[name] = value;
      if (type === "weekly") updated.weekly[name] = value;

      return { ...prev, [currentDate]: updated };
    });
  };

  /* -----------------------------------------
      SWITCH THEME
  ----------------------------------------- */
  const toggleTheme = () => {
    const order = ["light", "dark", "purple"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    applyThemeClass(next);
    localStorage.setItem("theme", next);
  };

  const themeLabel =
    theme === "light" ? "☀ Light" : theme === "dark" ? "🌙 Dark" : "💜 Purple";

  /* -----------------------------------------
      EXPORT / IMPORT
  ----------------------------------------- */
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
        setActivities(json.activities || {});
        setHistory(json.history || {});
        alert("Backup restored!");
      } catch {
        alert("Invalid backup file.");
      }
    };
    reader.readAsText(file);
  };

  /* -----------------------------------------
      RENDER
  ----------------------------------------- */
  return (
    <div className="app-shell">
      {/* HEADER */}
      <header className="app-header">
        <div className="header-top">
          <div>
            <h1>Activity Tracker</h1>
            <p className="muted">
              Track your daily & weekly activities with a clean minimal UI.
            </p>
          </div>

          <div className="header-right">
            <button className="btn-small ghost" onClick={toggleTheme}>
              {themeLabel}
            </button>
            <button className="btn-small" onClick={exportBackup}>
              ⬇ Export
            </button>
            <label className="btn-small import-btn">
              ⬆ Import
              <input
                hidden
                type="file"
                accept="application/json"
                onChange={importBackup}
              />
            </label>
          </div>
        </div>

        {/* TOP NAV */}
        <Navbar />
      </header>

      {/* PAGES */}
      <main className="layout">
        <Routes>
          <Route
            path="/tracker"
            element={
              <Tracker
                activities={activities}
                history={history}
                currentDate={currentDate}
                setCurrentDate={setCurrentDate}
                updateDayStatus={updateDayStatus}
              />
            }
          />
          <Route
            path="/dashboard"
            element={<Dashboard activities={activities} history={history} />}
          />
          <Route
            path="/setup"
            element={<Setup activities={activities} setActivities={setActivities} />}
          />
          <Route
            path="/month-view"
            element={<MonthView activities={activities} history={history} />}
          />

          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to="/tracker" replace />} />
        </Routes>
      </main>
    </div>
  );
}
