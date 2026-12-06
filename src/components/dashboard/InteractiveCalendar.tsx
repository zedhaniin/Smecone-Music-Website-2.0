"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Plus,
} from "lucide-react";

export interface CalendarEventItem {
  id: string;
  type: "studio" | "instrument";
  title: string;
  start: string;
  end: string;
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function InteractiveCalendar({
  events,
  todayStr,
}: {
  events: CalendarEventItem[];
  todayStr: string;
}) {
  const initialDate = new Date(`${todayStr}T00:00:00`);
  const [year, setYear] = useState(initialDate.getFullYear());
  const [month, setMonth] = useState(initialDate.getMonth());
  const [selectedDay, setSelectedDay] = useState(todayStr);
  const [viewMode, setViewMode] = useState<"month" | "agenda">("month");

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const grid: Array<{ dateStr: string; day: number } | null> = [];

    for (let i = 0; i < firstDay; i++) grid.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const m = String(month + 1).padStart(2, "0");
      const dayPadded = String(d).padStart(2, "0");
      grid.push({ dateStr: `${year}-${m}-${dayPadded}`, day: d });
    }
    return grid;
  }, [year, month]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of events) {
      const start = new Date(ev.start);
      const end = new Date(ev.end);
      const cursor = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate()
      );
      const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());

      // Guard loop up to 60 days
      for (let guard = 0; cursor <= last && guard < 60; guard++) {
        const key = toYmd(cursor);
        const list = map.get(key) ?? [];
        list.push(ev);
        map.set(key, list);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [events]);

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const selectedEvents = eventsByDay.get(selectedDay) ?? [];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Bulan sebelumnya"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-stage-950 bg-white text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-display min-w-[155px] text-center text-base font-extrabold text-stage-950">
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Bulan berikutnya"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-stage-950 bg-white text-stage-950 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-[3px_3px_0px_#090514]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date(`${todayStr}T00:00:00`);
              setYear(d.getFullYear());
              setMonth(d.getMonth());
              setSelectedDay(todayStr);
            }}
            className="ml-1 rounded-full border-2 border-stage-950 bg-brand-50 px-3.5 py-1.5 text-xs font-extrabold text-brand-700 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:shadow-[3px_3px_0px_#090514]"
          >
            Hari Ini
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-full border-2 border-stage-950 bg-white p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("month")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
              viewMode === "month"
                ? "bg-stage-950 text-white"
                : "text-slate-600 hover:text-stage-950"
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            <span>Bulan</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("agenda")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
              viewMode === "agenda"
                ? "bg-stage-950 text-white"
                : "text-slate-600 hover:text-stage-950"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Agenda ({events.length})</span>
          </button>
        </div>
      </div>

      {viewMode === "month" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Month Grid */}
          <div className="lg:col-span-8 overflow-hidden rounded-3xl border-2 border-stage-950 bg-white">
            <div className="grid grid-cols-7 border-b-2 border-stage-950 bg-brand-50">
              {DAY_NAMES.map((dayName) => (
                <div
                  key={dayName}
                  className="py-2.5 text-center font-mono text-[11px] font-extrabold uppercase tracking-wider text-stage-950"
                >
                  {dayName}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
              {cells.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[76px] sm:min-h-[92px] bg-slate-50/70"
                    />
                  );
                }

                const dayEvents = eventsByDay.get(cell.dateStr) ?? [];
                const isToday = cell.dateStr === todayStr;
                const isSelected = cell.dateStr === selectedDay;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDay(cell.dateStr)}
                    className={`flex min-h-[76px] sm:min-h-[92px] flex-col items-start justify-between p-1.5 sm:p-2 text-left transition ${
                      isSelected
                        ? "bg-brand-50 ring-2 ring-inset ring-brand-600"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
                        isToday
                          ? "border-2 border-stage-950 bg-brand-600 text-white"
                          : isSelected
                          ? "bg-stage-950 text-white"
                          : "text-stage-950"
                      }`}
                    >
                      {cell.day}
                    </span>

                    <div className="mt-1 w-full space-y-1">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${
                            ev.type === "studio"
                              ? "bg-brand-600"
                              : "bg-emerald-600"
                          }`}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="block px-1 text-[10px] font-extrabold text-brand-700">
                          +{dayEvents.length - 2} lagi
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-3xl border-2 border-stage-950 bg-white p-5">
            <div>
              <div className="border-b-2 border-slate-100 pb-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-600">
                  Detail Tanggal
                </p>
                <h4 className="font-display mt-0.5 text-base font-extrabold text-stage-950">
                  {new Intl.DateTimeFormat("id-ID", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  }).format(new Date(`${selectedDay}T00:00:00`))}
                </h4>
              </div>

              <div className="mt-4 space-y-2.5">
                {selectedEvents.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                    <p className="text-xs font-extrabold text-stage-950">
                      Studio & alat tersedia sepanjang hari!
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      Belum ada jadwal disetujui pada tanggal ini.
                    </p>
                  </div>
                ) : (
                  selectedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border-2 border-stage-950 bg-white p-3.5 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#6d28d9]"
                    >
                      <span
                        className={`inline-flex rounded-full border border-stage-950 px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          ev.type === "studio"
                            ? "bg-brand-50 text-brand-800"
                            : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {ev.type === "studio" ? "Studio STM" : "Pinjam Alat"}
                      </span>
                      <p className="mt-1.5 text-xs font-extrabold text-stage-950">
                        {ev.title}
                      </p>
                      {ev.type === "studio" && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Clock className="h-3 w-3 text-brand-600" />
                          <span>
                            {new Intl.DateTimeFormat("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            }).format(new Date(ev.start))}{" "}
                            -{" "}
                            {new Intl.DateTimeFormat("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            }).format(new Date(ev.end))}
                          </span>
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <Link
              href={`/dashboard/bookings/new?date=${selectedDay}`}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border-2 border-stage-950 bg-brand-600 px-4 py-3 text-xs font-extrabold text-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514]"
            >
              <Plus className="h-4 w-4" />
              <span>Booking Studio Tanggal Ini</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-10 text-center text-xs font-bold text-slate-500">
              Belum ada jadwal Studio STM atau peminjaman alat yang disetujui.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col gap-2 rounded-2xl border-2 border-stage-950 bg-white p-4 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#090514] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-3 w-3 shrink-0 rounded-full border border-stage-950 ${
                      ev.type === "studio" ? "bg-brand-600" : "bg-emerald-500"
                    }`}
                  />
                  <p className="text-xs sm:text-sm font-extrabold text-stage-950">
                    {ev.title}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-slate-600">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: ev.type === "studio" ? "2-digit" : undefined,
                    minute: ev.type === "studio" ? "2-digit" : undefined,
                  }).format(new Date(ev.start))}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
