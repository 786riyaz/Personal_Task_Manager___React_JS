// src/Setup.jsx
import React, { useState } from "react";

export default function Setup({ activities, setActivities }) {
  const [dailyInput, setDailyInput] = useState("");
  const [weeklyInput, setWeeklyInput] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
        {activities.daily.map((d) => (
          <li key={d}>{d}</li>
        ))}
        {activities.daily.length === 0 && (
          <li className="muted">No daily activities yet.</li>
        )}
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
        {activities.weekly.map((w) => (
          <li key={w.name}>
            {w.name}{" "}
            <span className="muted">({w.days.join(", ")})</span>
          </li>
        ))}
        {activities.weekly.length === 0 && (
          <li className="muted">No weekly activities yet.</li>
        )}
      </ul>
    </div>
  );
}
