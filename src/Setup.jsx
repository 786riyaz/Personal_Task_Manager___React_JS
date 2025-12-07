// src/Setup.jsx
import React, { useState } from "react";

export default function Setup({ activities, setActivities }) {
  const [dailyInput, setDailyInput] = useState("");
  const [weeklyInput, setWeeklyInput] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);

  const [editDaily, setEditDaily] = useState(null); // name being edited
  const [editWeekly, setEditWeekly] = useState(null); // weekly object being edited
  const [editValue, setEditValue] = useState("");

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  /* --------------------------------------------------
        DEFAULT PROTECTION
  -------------------------------------------------- */
  const DEFAULT_DAILY = new Set([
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
  ]);

  const DEFAULT_WEEKLY = new Set([
    "Programming Technology + English Grammar",
    "Aptitude Practice + Mock Interviews",
    "Programming Concepts (New Tech) + Vocabulary",
    "Aptitude Tests + Speaking Practice",
    "Programming Projects + Jumu’ah & Islamic Studies",
    "English Mock Interviews + Programming Revision",
    "Family & Friends + Planning",
    "Habit Tracking Review",
    "Diverse Content (Podcast / Book)",
    "Networking / Developer Community",
  ]);

  /* --------------------------------------------------
        DAILY ADD
  -------------------------------------------------- */
  const addDaily = () => {
    const name = dailyInput.trim();
    if (!name) return;

    if (!activities.daily.includes(name)) {
      setActivities({
        ...activities,
        daily: [...activities.daily, name],
      });
    }
    setDailyInput("");
  };

  /* --------------------------------------------------
        DAILY EDIT SAVE
  -------------------------------------------------- */
  const saveDailyEdit = (oldName) => {
    if (!editValue.trim()) return;
    if (DEFAULT_DAILY.has(oldName)) return; // Safety

    setActivities((prev) => ({
      ...prev,
      daily: prev.daily.map((d) => (d === oldName ? editValue.trim() : d)),
    }));

    setEditDaily(null);
    setEditValue("");
  };

  /* --------------------------------------------------
        DAILY DELETE
  -------------------------------------------------- */
  const deleteDaily = (name) => {
    if (DEFAULT_DAILY.has(name)) return;
    setActivities((prev) => ({
      ...prev,
      daily: prev.daily.filter((d) => d !== name),
    }));
  };

  /* --------------------------------------------------
        WEEKLY ADD
  -------------------------------------------------- */
  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const addWeekly = () => {
    const name = weeklyInput.trim();
    if (!name || selectedDays.length === 0) return;

    if (!activities.weekly.some((w) => w.name === name)) {
      setActivities({
        ...activities,
        weekly: [...activities.weekly, { name, days: selectedDays }],
      });
    }
    setWeeklyInput("");
    setSelectedDays([]);
  };

  /* --------------------------------------------------
        WEEKLY EDIT SAVE
  -------------------------------------------------- */
  const saveWeeklyEdit = () => {
    if (!editValue.trim()) return;
    if (!editWeekly) return;
    if (DEFAULT_WEEKLY.has(editWeekly.name)) return;

    setActivities((prev) => ({
      ...prev,
      weekly: prev.weekly.map((w) =>
        w.name === editWeekly.name
          ? { ...w, name: editValue.trim(), days: selectedDays }
          : w
      ),
    }));

    setEditWeekly(null);
    setEditValue("");
    setSelectedDays([]);
  };

  /* --------------------------------------------------
        WEEKLY DELETE
  -------------------------------------------------- */
  const deleteWeekly = (name) => {
    if (DEFAULT_WEEKLY.has(name)) return;

    setActivities((prev) => ({
      ...prev,
      weekly: prev.weekly.filter((w) => w.name !== name),
    }));
  };

  /* --------------------------------------------------
        RENDER
  -------------------------------------------------- */
  return (
    <div className="card">
      <h2>Setup Activities</h2>

      {/* DAILY SETUP */}
      <h3>Daily Activities</h3>

      <div className="form-row">
        <input
          className="input"
          value={dailyInput}
          placeholder="Add new daily activity..."
          onChange={(e) => setDailyInput(e.target.value)}
        />
        <button className="btn" onClick={addDaily}>
          Add
        </button>
      </div>

      <ul className="list small-list">
        {activities.daily.map((d) => {
          const isDefault = DEFAULT_DAILY.has(d);

          return (
            <li key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {/* EDIT MODE */}
              {editDaily === d ? (
                <div style={{ display: "flex", gap: "6px", width: "100%" }}>
                  <input
                    className="input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                  />
                  <button className="btn-small" onClick={() => saveDailyEdit(d)}>
                    Save
                  </button>
                  <button className="btn-small ghost" onClick={() => setEditDaily(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span>{d}</span>

                  {!isDefault && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        className="icon-btn"
                        onClick={() => {
                          setEditDaily(d);
                          setEditValue(d);
                        }}
                      >
                        ✎
                      </button>

                      <button className="icon-btn danger" onClick={() => deleteDaily(d)}>
                        ✖
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>

      {/* WEEKLY SETUP */}
      <h3>Weekly Activities</h3>

      <input
        className="input"
        value={weeklyInput}
        placeholder="Weekly activity..."
        onChange={(e) => setWeeklyInput(e.target.value)}
      />

      <div className="days-grid">
        {dayLabels.map((d) => (
          <button
            key={d}
            type="button"
            className={selectedDays.includes(d) ? "day-btn active" : "day-btn"}
            onClick={() => toggleDay(d)}
          >
            {d}
          </button>
        ))}
      </div>

      <button className="btn" type="button" onClick={addWeekly}>
        Add Weekly Activity
      </button>

      <ul className="list small-list">
        {activities.weekly.map((w) => {
          const isDefault = DEFAULT_WEEKLY.has(w.name);

          return (
            <li
              key={w.name}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              {/* EDIT MODE */}
              {editWeekly?.name === w.name ? (
                <div style={{ width: "100%" }}>
                  <input
                    className="input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                  />

                  <div className="days-grid" style={{ marginTop: "6px" }}>
                    {dayLabels.map((d) => (
                      <button
                        key={d}
                        className={selectedDays.includes(d) ? "day-btn active" : "day-btn"}
                        onClick={() => toggleDay(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <button className="btn-small" onClick={saveWeeklyEdit}>
                      Save
                    </button>
                    <button
                      className="btn-small ghost"
                      onClick={() => {
                        setEditWeekly(null);
                        setSelectedDays([]);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span>
                    {w.name} <span className="muted">({w.days.join(", ")})</span>
                  </span>

                  {!isDefault && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        className="icon-btn"
                        onClick={() => {
                          setEditWeekly(w);
                          setEditValue(w.name);
                          setSelectedDays(w.days);
                        }}
                      >
                        ✎
                      </button>

                      <button className="icon-btn danger" onClick={() => deleteWeekly(w.name)}>
                        ✖
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
