import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Flame,
  Info,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  CONTRIBUTION_LEVEL_META,
  GITHUB_PROFILE_URL,
  formatAbsoluteDate,
  formatRelativeTime,
} from "../../utils/developerActivity";

const RANGE_OPTIONS = [
  { id: "last12m", label: "Last 12 Months" },
  { id: "currentYear", label: "Current Year" },
  { id: "previousYear", label: "Previous Year" },
];

const WEEKDAY_LABELS = [
  { row: 1, text: "Mon" },
  { row: 3, text: "Wed" },
  { row: 5, text: "Fri" },
];

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function computeMonthHeaders(weeks) {
  const labels = [];
  let lastMonth = -1;
  weeks.forEach((week, idx) => {
    const firstDate = week?.days?.[0]?.date || week?.firstDay;
    if (!firstDate) return;
    const month = new Date(`${firstDate}T00:00:00Z`).getUTCMonth();
    if (month !== lastMonth) {
      labels.push({ index: idx, label: MONTH_NAMES[month] || "" });
      lastMonth = month;
    }
  });
  return labels;
}

export default function ContributionHeatmap({
  data,
  range,
  onRangeChange,
  isLoading,
  isError,
  error,
  onRetry,
  apiConfigured,
  isOnline,
}) {
  const [selectedDay, setSelectedDay] = useState(null);

  const weeks = useMemo(() => data?.weeks || [], [data?.weeks]);
  const monthHeaders = useMemo(() => computeMonthHeaders(weeks), [weeks]);

  return (
    <section
      aria-labelledby="github-contributions-heading"
      className="studio-panel p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-[#E8470A] uppercase">
            <Calendar className="h-3.5 w-3.5" />
            Contribution Calendar
          </p>
          <h2
            id="github-contributions-heading"
            className="font-display mt-1 text-3xl font-black text-[#EAE4D5]"
          >
            COMMIT &amp; CONTRIBUTION GRAPH
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Contribution time range"
          className="flex flex-wrap gap-1.5"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedDay(null);
                  onRangeChange(opt.id);
                }}
                className={`font-mono-code min-h-[40px] border px-3 py-1.5 text-[10px] font-semibold tracking-wider uppercase transition sm:min-h-0 ${
                  active
                    ? "border-[#E8470A] bg-[#c83a06] text-white"
                    : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/35 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {!apiConfigured ? (
        <div className="mt-5 flex flex-col justify-between gap-3 border border-white/10 bg-black/40 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs text-[#EAE4D5]/75">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E8470A]" />
            <p>
              The official GitHub contribution graph requires the backend API
              with a read-only server-side{" "}
              <code className="font-mono-code text-[#EAE4D5]">
                GITHUB_TOKEN
              </code>
              . No placeholder or estimated contribution counts are shown.
            </p>
          </div>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-code inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            View on GitHub{" "}
            <ArrowUpRight className="h-3.5 w-3.5 text-[#E8470A]" />
          </a>
        </div>
      ) : isLoading && !data ? (
        <div
          aria-busy="true"
          aria-label="Loading contribution calendar"
          className="mt-5 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded bg-white/10" />
            ))}
          </div>
          <div className="h-32 w-full animate-pulse rounded bg-white/10" />
        </div>
      ) : isError && !data ? (
        <div
          role="alert"
          className="mt-5 flex flex-col justify-between gap-3 border border-rose-500/35 bg-rose-500/[0.06] p-4 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-rose-200">
            {!isOnline
              ? "Offline — contribution calendar requires an internet connection or cached snapshot."
              : error?.response?.data?.message ||
                error?.message ||
                "Failed to load contribution calendar."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="font-mono-code inline-flex min-h-[40px] shrink-0 items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[11px] text-[#EAE4D5] uppercase hover:border-[#E8470A]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : data && !data.available ? (
        <div className="mt-5 border border-amber-500/35 bg-amber-500/[0.06] p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div className="space-y-1.5">
                <p className="font-mono-code text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  Official Contribution Graph Pending Server Token
                </p>
                <p className="max-w-2xl text-xs leading-relaxed text-[#EAE4D5]/80">
                  {data.message}
                </p>
                <p className="font-mono-code text-[11px] text-[#EAE4D5]/60">
                  Period: {data.label} ({formatAbsoluteDate(data.from)} –{" "}
                  {formatAbsoluteDate(data.to)}) • Source: Unavailable (zero
                  estimated or fabricated numbers displayed).
                </p>
              </div>
            </div>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code inline-flex min-h-[44px] shrink-0 items-center gap-1.5 bg-[#c83a06] px-4 py-2 text-[11px] font-semibold text-white uppercase hover:bg-[#a83004]"
            >
              GitHub Graph <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-white/10 bg-black/40 p-3">
              <p className="font-mono-code text-[10px] tracking-wider text-[#EAE4D5]/60 uppercase">
                Total Contributions
              </p>
              <p className="font-display mt-1 text-2xl font-black text-[#EAE4D5]">
                {data.totalContributions}
              </p>
            </div>
            <div className="border border-white/10 bg-black/40 p-3">
              <p className="font-mono-code flex items-center gap-1 text-[10px] tracking-wider text-[#EAE4D5]/60 uppercase">
                <Flame className="h-3 w-3 text-[#E8470A]" /> Current Streak
              </p>
              <p className="font-display mt-1 text-2xl font-black text-[#EAE4D5]">
                {data.currentStreak} day{data.currentStreak === 1 ? "" : "s"}
              </p>
            </div>
            <div className="border border-white/10 bg-black/40 p-3">
              <p className="font-mono-code text-[10px] tracking-wider text-[#EAE4D5]/60 uppercase">
                Longest Streak
              </p>
              <p className="font-display mt-1 text-2xl font-black text-[#EAE4D5]">
                {data.longestStreak} day{data.longestStreak === 1 ? "" : "s"}
              </p>
            </div>
            <div className="border border-white/10 bg-black/40 p-3">
              <p className="font-mono-code text-[10px] tracking-wider text-[#EAE4D5]/60 uppercase">
                Active Days
              </p>
              <p className="font-display mt-1 text-2xl font-black text-[#EAE4D5]">
                {data.activeDays}
              </p>
            </div>
          </div>

          <div
            className="overflow-x-auto pb-2"
            tabIndex={0}
            aria-label="Scrollable contribution calendar grid"
          >
            <div className="inline-block min-w-max">
              {/* Month labels */}
              <div className="mb-1 flex pl-8 font-mono-code text-[10px] text-[#EAE4D5]/55">
                {weeks.map((week, idx) => {
                  const found = monthHeaders.find((m) => m.index === idx);
                  return (
                    <div
                      key={week.firstDay || idx}
                      className="mr-[3px] w-[13px] shrink-0 overflow-visible whitespace-nowrap"
                    >
                      {found ? found.label : ""}
                    </div>
                  );
                })}
              </div>

              {/* Weekday labels + grid columns */}
              <div className="flex">
                <div className="mr-2 grid w-6 grid-rows-7 gap-[3px] font-mono-code text-[9px] text-[#EAE4D5]/50">
                  {Array.from({ length: 7 }).map((_, row) => {
                    const hit = WEEKDAY_LABELS.find((l) => l.row === row);
                    return (
                      <span
                        key={row}
                        className="flex h-[13px] items-center justify-end"
                      >
                        {hit ? hit.text : ""}
                      </span>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label={`GitHub contributions for ${data.label}`}
                  className="flex gap-[3px]"
                >
                  {weeks.map((week, wIdx) => (
                    <div
                      key={week.firstDay || wIdx}
                      className="grid grid-rows-7 gap-[3px]"
                    >
                      {Array.from({ length: 7 }).map((_, dayIdx) => {
                        const day = week.days?.find(
                          (d) => d.weekday === dayIdx
                        );
                        if (!day) {
                          return (
                            <span
                              key={dayIdx}
                              aria-hidden="true"
                              className="h-[13px] w-[13px]"
                            />
                          );
                        }
                        const meta =
                          CONTRIBUTION_LEVEL_META[day.level] ||
                          CONTRIBUTION_LEVEL_META[0];
                        const isSelected = selectedDay?.date === day.date;
                        const ariaText = `${day.count} contribution${day.count === 1 ? "" : "s"} on ${formatAbsoluteDate(day.date)} (intensity level ${day.level}: ${meta.label})`;

                        return (
                          <button
                            key={day.date}
                            type="button"
                            aria-label={ariaText}
                            title={ariaText}
                            onMouseEnter={() => setSelectedDay(day)}
                            onFocus={() => setSelectedDay(day)}
                            onClick={() => setSelectedDay(day)}
                            style={{
                              backgroundColor: meta.bg,
                              borderColor: isSelected ? "#EAE4D5" : meta.border,
                            }}
                            className="h-[13px] w-[13px] rounded-[2px] border transition-transform hover:scale-125 focus-visible:scale-125 focus-visible:outline-none"
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Detail readout + Legend (includes numeric level so color is never sole indicator) */}
          <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-3 font-mono-code text-[11px] sm:flex-row sm:items-center">
            <div aria-live="polite" className="text-[#EAE4D5]/80">
              {selectedDay ? (
                <span>
                  <strong className="text-[#E8470A]">
                    {selectedDay.count} contribution
                    {selectedDay.count === 1 ? "" : "s"}
                  </strong>{" "}
                  on {formatAbsoluteDate(selectedDay.date)} — Level{" "}
                  {selectedDay.level} (
                  {CONTRIBUTION_LEVEL_META[selectedDay.level]?.label || "None"})
                </span>
              ) : (
                <span>
                  Range: {formatAbsoluteDate(data.from)} –{" "}
                  {formatAbsoluteDate(data.to)} • Hover, tap, or focus a day for
                  exact count.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#EAE4D5]/65">
              <span>Less</span>
              {CONTRIBUTION_LEVEL_META.map((lvl) => (
                <span
                  key={lvl.level}
                  title={`Level ${lvl.level}: ${lvl.label}`}
                  className="inline-flex items-center gap-0.5"
                >
                  <span
                    style={{
                      backgroundColor: lvl.bg,
                      borderColor: lvl.border,
                    }}
                    className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border text-[8px] font-semibold text-[#EAE4D5]/85"
                  >
                    {lvl.symbol}
                  </span>
                </span>
              ))}
              <span>More</span>
            </div>
          </div>

          <p className="font-mono-code text-[10px] text-[#EAE4D5]/55">
            Source: Official GitHub GraphQL API
            {data.isStale ? " (Cached / Stale)" : ""} • Last updated{" "}
            {formatRelativeTime(data.fetchedAt)} (
            {formatAbsoluteDate(data.fetchedAt, true)})
          </p>
        </div>
      )}
    </section>
  );
}
