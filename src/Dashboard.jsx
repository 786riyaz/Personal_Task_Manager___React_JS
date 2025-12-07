// src/Dashboard.jsx
import React, { useState, useMemo } from "react";

export default function Dashboard({ activities, history }) {
  const [selected, setSelected] = useState(null);

  const dates = Object.keys(history).sort((a, b) => b.localeCompare(a));

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatsForDate = (date) => {
    const entry = history[date] || { daily: {}, weekly: {} };

    const dailyDone = activities.daily.filter(
      (n) => entry.daily?.[n]
    ).length;

    const weeklyDone = activities.weekly.filter(
      (w) => entry.weekly?.[w.name]
    ).length;

    return { dailyDone, weeklyDone };
  };

  const progressPercent = useMemo(() => {
    if (!selected) return 0;

    const { dailyDone, weeklyDone } = getStatsForDate(selected);
    const total = activities.daily.length + activities.weekly.length;
    const completed = dailyDone + weeklyDone;

    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }, [selected, activities, history]);

  const selectedEntry = selected ? history[selected] || {} : {};
  const selectedDaily = selectedEntry.daily || {};
  const selectedWeekly = selectedEntry.weekly || {};

  return (
    <div className="card">
      {/* HEADER WITH PROGRESS */}
      <div className="dashboard-header">
        <h2>Dashboard</h2>

        <div
          className="progress-circle"
          style={{ "--progress": progressPercent }}
        >
          <span>{progressPercent}%</span>
        </div>
      </div>

      {dates.length === 0 && (
        <p className="muted">No history yet. Mark some habits as done first.</p>
      )}

      {dates.length > 0 && (
        <div className="dashboard">
          {/* DATE LIST (LEFT) */}
          <div className="date-list">
            {dates.map((date) => {
              const { dailyDone, weeklyDone } = getStatsForDate(date);
              const isSelected = selected === date;

              return (
                <button
                  key={date}
                  className={`date-list-btn ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelected(date)}
                >
                  <div className="date-main-line">{formatDate(date)}</div>

                  <div className="date-sub-line">
                    <span className="pill tiny">
                      D: {dailyDone}/{activities.daily.length}
                    </span>
                    <span className="pill tiny">
                      W: {weeklyDone}/{activities.weekly.length}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* DETAILS (RIGHT) */}
          <div className="details">
            {!selected && (
              <p className="muted">
                Select a date from the left to view your completed activities.
              </p>
            )}

            {selected && (
              <>
                <h3 className="detail-date">{formatDate(selected)}</h3>

                {/* DAILY */}
                <div className="detail-section">
                  <h4 className="detail-section-title">Daily Activities</h4>

                  <ul className="detail-section-list">
                    {activities.daily.map((name) => {
                      const done = !!selectedDaily[name];

                      return (
                        <li key={name} className="detail-row">
                          <span className={done ? "done-text" : "miss-text"}>
                            {name}
                          </span>

                          <span className={`status-pill ${done ? "ok" : "miss"}`}>
                            {done ? "Done" : "Missed"}
                          </span>
                        </li>
                      );
                    })}

                    {activities.daily.length === 0 && (
                      <li className="muted">No daily activities configured.</li>
                    )}
                  </ul>
                </div>

                {/* WEEKLY */}
                <div className="detail-section">
                  <h4 className="detail-section-title">Weekly Activities</h4>

                  <ul className="detail-section-list">
                    {activities.weekly.map((w) => {
                      const done = !!selectedWeekly[w.name];

                      return (
                        <li key={w.name} className="detail-row">
                          <span className={done ? "done-text" : "miss-text"}>
                            {w.name}
                          </span>

                          <span className={`status-pill ${done ? "ok" : "miss"}`}>
                            {done ? "Done" : "Missed"}
                          </span>
                        </li>
                      );
                    })}

                    {activities.weekly.length === 0 && (
                      <li className="muted">No weekly activities configured.</li>
                    )}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
