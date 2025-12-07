// src/MonthView.jsx
import React, { useState, useMemo } from "react";
import { getDailyMeta, getWeeklyMeta } from "./activityConfig";
import CategoryPill from "./CategoryPill";

export default function MonthView({ activities, history, customMeta }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const allActivities = useMemo(() => {
    return [
      ...activities.daily.map((name) => ({ type: "daily", name })),
      ...activities.weekly.map((w) => ({ type: "weekly", name: w.name })),
    ];
  }, [activities]);

  const daysInMonth = useMemo(() => {
    if (!month) return [];

    const [year, monthNum] = month.split("-").map(Number);
    const totalDays = new Date(year, monthNum, 0).getDate();

    const arr = [];
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(monthNum).padStart(
        2,
        "0"
      )}-${String(d).padStart(2, "0")}`;

      arr.push({
        key: dateStr,
        label: String(d).padStart(2, "0"),
      });
    }

    return arr;
  }, [month]);

  const getValue = (date, activity) => {
    const entry = history[date];
    if (!entry) return null;

    if (activity.type === "daily") {
      return entry.daily?.[activity.name] ? 1 : 0;
    }

    if (activity.type === "weekly") {
      return entry.weekly?.[activity.name] ? 1 : 0;
    }

    return null;
  };

  return (
    <div className="card">
      <h2>Month View</h2>

      <div className="month-picker">
        <label>Select Month:</label>
        <input
          type="month"
          className="input"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>

      <div className="month-grid-wrapper">
        <table className="month-grid">
          <thead>
            <tr>
              <th className="sticky-col">Activity</th>
              {daysInMonth.map((d) => (
                <th key={d.key}>{d.label}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {allActivities.map((act) => {
              const meta =
                act.type === "daily"
                  ? getDailyMeta(act.name, customMeta)
                  : getWeeklyMeta(act.name);

              return (
                <tr key={act.name}>
                  <td className="sticky-col">
                    {/* Left side uses the same activity-row layout (no status) */}
                    <div className="activity-row">
                      <div className="activity-left">
                        <span>{act.name}</span>
                      </div>

                      <div className="activity-center">
                        <CategoryPill category={meta.category} />
                      </div>

                      <div className="activity-right">
                        {meta.timeLabel && (
                          <span className="time-pill tiny">
                            {meta.timeLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {daysInMonth.map((d) => {
                    const v = getValue(d.key, act);

                    return (
                      <td key={d.key}>
                        <div
                          className={
                            v === 1
                              ? "cell-box cell-done"
                              : v === 0
                              ? "cell-box cell-miss"
                              : "cell-box cell-empty"
                          }
                        ></div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {allActivities.length === 0 && (
              <tr>
                <td colSpan={daysInMonth.length + 1} className="muted">
                  No activities configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
