// src/Tracker.jsx
import React from "react";

export default function Tracker({
  activities,
  history,
  currentDate,
  setCurrentDate,
  updateDayStatus,
}) {
  const dayName = new Date(currentDate).toLocaleDateString("en-US", {
    weekday: "short",
  });

  const dayHistory = history[currentDate] || {};
  const daily = dayHistory.daily || {};
  const weekly = dayHistory.weekly || {};

  const goToday = () => {
    setCurrentDate(new Date().toISOString().split("T")[0]);
  };

  const goPrev = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  const goNext = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  const todaysWeekly = activities.weekly.filter((w) =>
    (w.days || []).includes(dayName)
  );

  const dailyTotal = activities.daily.length;
  const dailyDone = activities.daily.filter((name) => daily[name]).length;

  const weeklyTotal = todaysWeekly.length;
  const weeklyDone = todaysWeekly.filter((w) => weekly[w.name]).length;

  return (
    <div className="card tracker-card">
      <div className="card-header-row">
        <h2>Tracker</h2>
        <div className="tracker-stats">
          <span className="pill">
            Daily: {dailyDone}/{dailyTotal}
          </span>
          <span className="pill">
            Weekly: {weeklyDone}/{weeklyTotal}
          </span>
        </div>
      </div>

      <div className="date-controls">
        <button className="icon-btn" onClick={goPrev} aria-label="Previous day">
          ◀
        </button>

        <div className="date-center">
          <div className="date-label">
            <span className="muted">Selected day</span>
            <span className="date-main">
              {currentDate} ({dayName})
            </span>
          </div>
          <div className="date-input-row">
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
            />
            <button className="today-btn" onClick={goToday}>
              Today
            </button>
          </div>
        </div>

        <button className="icon-btn" onClick={goNext} aria-label="Next day">
          ▶
        </button>
      </div>

      <section className="tracker-section">
        <h3>Daily</h3>
        {activities.daily.length === 0 && (
          <p className="muted">No daily activities yet. Add some on the left.</p>
        )}
        {activities.daily.map((name) => {
          const checked = !!daily[name];
          return (
            <label
              className={`check-row ${checked ? "checked" : ""}`}
              key={name}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  updateDayStatus("daily", name, e.target.checked)
                }
              />
              <span className={checked ? "done-text" : ""}>{name}</span>
            </label>
          );
        })}
      </section>

      <section className="tracker-section">
        <h3>
          Weekly <span className="muted">({dayName})</span>
        </h3>
        {todaysWeekly.length === 0 && (
          <p className="muted">
            No weekly activities for {dayName}. You can assign some in Setup.
          </p>
        )}
        {todaysWeekly.map((w) => {
          const checked = !!weekly[w.name];
          return (
            <label
              className={`check-row ${checked ? "checked" : ""}`}
              key={w.name}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  updateDayStatus("weekly", w.name, e.target.checked)
                }
              />
              <span className={checked ? "done-text" : ""}>{w.name}</span>
            </label>
          );
        })}
      </section>
    </div>
  );
}
