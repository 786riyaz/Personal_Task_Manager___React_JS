// src/Dashboard.jsx
import React, { useState } from "react";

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
    const dailyDone = activities.daily.filter((n) => entry.daily?.[n]).length;
    const weeklyDone = activities.weekly.filter(
      (w) => entry.weekly?.[w.name]
    ).length;
    return { dailyDone, weeklyDone };
  };

  const selectedEntry = selected ? history[selected] || {} : {};
  const selectedDaily = selectedEntry.daily || {};
  const selectedWeekly = selectedEntry.weekly || {};

  return (
    <div className="card">
      <h2>Dashboard</h2>
      {dates.length === 0 && (
        <p className="muted">No history yet. Mark some habits as done first.</p>
      )}

      {dates.length > 0 && (
        <div className="dashboard">
          <div className="date-list">
            {dates.map((date) => {
              const { dailyDone, weeklyDone } = getStatsForDate(date);
              const isSelected = selected === date;
              return (
                <button
                  key={date}
                  className={`date-list-btn ${
                    isSelected ? "selected" : ""
                  }`.trim()}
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

          <div className="details">
            {selected ? (
              <>
                <h3>{formatDate(selected)}</h3>

                <h4>Daily</h4>
                <ul>
                  {activities.daily.map((name) => {
                    const done = !!selectedDaily[name];
                    return (
                      <li key={name} className="detail-row">
                        <span className={done ? "done-text" : ""}>{name}</span>
                        <span
                          className={`status-pill ${
                            done ? "ok" : "miss"
                          }`.trim()}
                        >
                          {done ? "Done" : "Missed"}
                        </span>
                      </li>
                    );
                  })}
                  {activities.daily.length === 0 && (
                    <li className="muted">No daily activities configured.</li>
                  )}
                </ul>

                <h4>Weekly</h4>
                <ul>
                  {activities.weekly.map((w) => {
                    const done = !!selectedWeekly[w.name];
                    return (
                      <li key={w.name} className="detail-row">
                        <span className={done ? "done-text" : ""}>
                          {w.name}
                        </span>
                        <span
                          className={`status-pill ${
                            done ? "ok" : "miss"
                          }`.trim()}
                        >
                          {done ? "Done" : "Missed"}
                        </span>
                      </li>
                    );
                  })}
                  {activities.weekly.length === 0 && (
                    <li className="muted">No weekly activities configured.</li>
                  )}
                </ul>
              </>
            ) : (
              <p className="muted">
                Select a date from the left to see which habits were completed.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
