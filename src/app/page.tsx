"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Moon,
  Wallet,
  Briefcase,
  Target,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  MapPin,
  Flame,
  CalendarClock,
  ArrowLeftRight,
} from "lucide-react";

type TabId = "dashboard" | "prayers" | "finance" | "life" | "goals";

interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface Transaction {
  id: string;
  title: string;
  amount: number;
  currency: "SAR" | "EGP";
  type: "income" | "expense";
  category: string;
  date: string;
}

interface Habit {
  id: string;
  name: string;
  streak: number;
  doneToday: boolean;
}

interface Goal {
  id: string;
  title: string;
  category: "مالي" | "مهني" | "شخصي";
  progress: number;
}

interface DocReminder {
  id: string;
  title: string;
  expiryDate: string;
}

type ShiftType = "صباحي" | "مسائي" | "دبل" | "أوف";

const SAUDI_CITIES = [
  { id: "Riyadh", label: "الرياض" },
  { id: "Jeddah", label: "جدة" },
  { id: "Dammam", label: "الدمام" },
  { id: "Makkah", label: "مكة المكرمة" },
  { id: "Madinah", label: "المدينة المنورة" },
  { id: "Khobar", label: "الخبر" },
];

const PRAYER_LIST: { key: keyof PrayerTimes; label: string }[] = [
  { key: "Fajr", label: "الفجر" },
  { key: "Dhuhr", label: "الظهر" },
  { key: "Asr", label: "العصر" },
  { key: "Maghrib", label: "المغرب" },
  { key: "Isha", label: "العشاء" },
];

const WEEK_DAYS = [
  "السبت",
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [city, setCity] = useState<string>("Riyadh");
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>({
    Fajr: "04:55",
    Dhuhr: "11:52",
    Asr: "14:58",
    Maghrib: "17:20",
    Isha: "18:50",
  });

  const [prayersDone, setPrayersDone] = useState<Record<string, boolean>>({});
  const [sunnahDone, setSunnahDone] = useState<boolean>(false);
  const [adhkarDone, setAdhkarDone] = useState<boolean>(false);

  const [exchangeRate, setExchangeRate] = useState<number>(13.2);
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "1",
      title: "الراتب الشهري",
      amount: 8000,
      currency: "SAR",
      type: "income",
      category: "راتب",
      date: getTodayKey(),
    },
    {
      id: "2",
      title: "تحويل لمصر",
      amount: 3000,
      currency: "SAR",
      type: "expense",
      category: "تحويل لمصر",
      date: getTodayKey(),
    },
  ]);

  const [txTitle, setTxTitle] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txCurrency, setTxCurrency] = useState<"SAR" | "EGP">("SAR");
  const [txType, setTxType] = useState<"income" | "expense">("expense");
  const [txCategory, setTxCategory] = useState("معيشة");

  const [habits, setHabits] = useState<Habit[]>([
    { id: "h1", name: "ورد القرآن اليومي", streak: 5, doneToday: false },
    { id: "h2", name: "تطوير مهني / فارماكولوجي 30 د", streak: 3, doneToday: false },
    { id: "h3", name: "مشي أو تمرين 30 دقيقة", streak: 2, doneToday: false },
  ]);
  const [newHabit, setNewHabit] = useState("");

  const [goals, setGoals] = useState<Goal[]>([
    { id: "g1", title: "تجميع مبلغ الطوارئ (30,000 ريال)", category: "مالي", progress: 40 },
    { id: "g2", title: "تحديث ساعات التعليم الطبي المستمر SCFHS", category: "مهني", progress: 65 },
  ]);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalCategory, setNewGoalCategory] = useState<"مالي" | "مهني" | "شخصي">("مهني");

  const [docs, setDocs] = useState<DocReminder[]>([
    { id: "d1", title: "تصنيف هيئة التخصصات الصحية (SCFHS)", expiryDate: "2027-06-01" },
    { id: "d2", title: "الإقامة السعودية", expiryDate: "2027-11-15" },
  ]);
  const [newDocTitle, setNewDocTitle] = useState("");
  const [newDocDate, setNewDocDate] = useState("");

  const [shifts, setShifts] = useState<Record<string, ShiftType>>({
    السبت: "صباحي",
    الأحد: "صباحي",
    الاثنين: "مسائي",
    الثلاثاء: "مسائي",
    الأربعاء: "صباحي",
    الخميس: "صباحي",
    الجمعة: "أوف",
  });

  // Load saved state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("life_os_ksa_state_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.city) setCity(parsed.city);
        if (parsed.exchangeRate) setExchangeRate(parsed.exchangeRate);
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.goals) setGoals(parsed.goals);
        if (parsed.docs) setDocs(parsed.docs);
        if (parsed.shifts) setShifts(parsed.shifts);
        const today = getTodayKey();
        if (parsed.prayerDay === today) {
          setPrayersDone(parsed.prayersDone || {});
          setSunnahDone(Boolean(parsed.sunnahDone));
          setAdhkarDone(Boolean(parsed.adhkarDone));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Save state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        "life_os_ksa_state_v1",
        JSON.stringify({
          city,
          exchangeRate,
          transactions,
          habits,
          goals,
          docs,
          shifts,
          prayerDay: getTodayKey(),
          prayersDone,
          sunnahDone,
          adhkarDone,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [city, exchangeRate, transactions, habits, goals, docs, shifts, prayersDone, sunnahDone, adhkarDone]);

  // Fetch prayer times for selected Saudi city via Aladhan API (Umm Al-Qura method = 4)
  useEffect(() => {
    let active = true;
    fetch(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Saudi%20Arabia&method=4`
    )
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.data?.timings) {
          const t = data.data.timings;
          setPrayerTimes({
            Fajr: t.Fajr,
            Dhuhr: t.Dhuhr,
            Asr: t.Asr,
            Maghrib: t.Maghrib,
            Isha: t.Isha,
          });
        }
      })
      .catch(() => {
        // fallback to default times if offline
      });
    return () => {
      active = false;
    };
  }, [city]);

  const prayersCompletedCount = useMemo(
    () => PRAYER_LIST.filter((p) => prayersDone[p.key]).length,
    [prayersDone]
  );

  const financeSummary = useMemo(() => {
    let sarNet = 0;
    let egpNet = 0;
    for (const t of transactions) {
      const sign = t.type === "income" ? 1 : -1;
      if (t.currency === "SAR") sarNet += sign * t.amount;
      else egpNet += sign * t.amount;
    }
    const totalInEgp = sarNet * exchangeRate + egpNet;
    const totalInSar = sarNet + (exchangeRate > 0 ? egpNet / exchangeRate : 0);
    return { sarNet, egpNet, totalInEgp, totalInSar };
  }, [transactions, exchangeRate]);

  const togglePrayer = (key: string) => {
    setPrayersDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(txAmount);
    if (!txTitle.trim() || isNaN(num) || num <= 0) return;
    setTransactions((prev) => [
      {
        id: Date.now().toString(),
        title: txTitle.trim(),
        amount: num,
        currency: txCurrency,
        type: txType,
        category: txCategory,
        date: getTodayKey(),
      },
      ...prev,
    ]);
    setTxTitle("");
    setTxAmount("");
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              doneToday: !h.doneToday,
              streak: !h.doneToday ? h.streak + 1 : Math.max(0, h.streak - 1),
            }
          : h
      )
    );
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    setHabits((prev) => [
      ...prev,
      { id: Date.now().toString(), name: newHabit.trim(), streak: 0, doneToday: false },
    ]);
    setNewHabit("");
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    setGoals((prev) => [
      ...prev,
      { id: Date.now().toString(), title: newGoalTitle.trim(), category: newGoalCategory, progress: 0 },
    ]);
    setNewGoalTitle("");
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, progress } : g)));
  };

  const addDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim() || !newDocDate) return;
    setDocs((prev) => [
      ...prev,
      { id: Date.now().toString(), title: newDocTitle.trim(), expiryDate: newDocDate },
    ]);
    setNewDocTitle("");
    setNewDocDate("");
  };

  const daysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - new Date().setHours(0, 0, 0, 0);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const cycleShift = (day: string) => {
    const order: ShiftType[] = ["صباحي", "مسائي", "دبل", "أوف"];
    const current = shifts[day] || "صباحي";
    const next = order[(order.indexOf(current) + 1) % order.length];
    setShifts((prev) => ({ ...prev, [day]: next }));
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur">
        <div>
          <h1 className="text-lg font-bold text-emerald-400">حياتي في السعودية</h1>
          <p className="text-xs text-slate-400">مساعد الصيدلي الشخصي • PWA</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-transparent text-slate-200 outline-none"
          >
            {SAUDI_CITIES.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="space-y-4 p-4">
        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <span className="text-xs text-slate-400">صلوات اليوم</span>
                <p className="mt-1 text-2xl font-bold text-emerald-400">
                  {prayersCompletedCount} / 5
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <span className="text-xs text-slate-400">صافي الرصيد (ريال)</span>
                <p className="mt-1 text-2xl font-bold text-sky-400">
                  {financeSummary.sarNet.toLocaleString()} SAR
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-slate-100">مواقيت الصلاة اليوم</h2>
                <span className="text-xs text-emerald-400">توقيت أم القرى</span>
              </div>
              <div className="grid grid-cols-5 gap-2 text-center">
                {PRAYER_LIST.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => togglePrayer(p.key)}
                    className={`rounded-xl border p-2 transition ${
                      prayersDone[p.key]
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-950 text-slate-300"
                    }`}
                  >
                    <div className="text-xs font-medium">{p.label}</div>
                    <div className="mt-1 text-[11px] opacity-80">{prayerTimes[p.key]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-3 font-semibold text-slate-100">عادات اليوم</h2>
              <div className="space-y-2">
                {habits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => toggleHabit(h.id)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-right"
                  >
                    <div className="flex items-center gap-2.5">
                      {h.doneToday ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-500" />
                      )}
                      <span className={h.doneToday ? "text-slate-400 line-through" : "text-slate-200"}>
                        {h.name}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-amber-400">
                      <Flame className="h-3.5 w-3.5" /> {h.streak}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRAYERS */}
        {activeTab === "prayers" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-3 font-semibold text-emerald-400">الصلوات المفروضة</h2>
              <div className="space-y-2">
                {PRAYER_LIST.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => togglePrayer(p.key)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      {prayersDone[p.key] ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-500" />
                      )}
                      <span className="font-medium">{p.label}</span>
                    </div>
                    <span className="text-sm text-slate-400">{prayerTimes[p.key]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
              <h2 className="mb-2 font-semibold text-slate-200">السنن والأذكار</h2>
              <button
                onClick={() => setSunnahDone(!sunnahDone)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
              >
                <span>السنن الرواتب والوتر</span>
                {sunnahDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-500" />
                )}
              </button>
              <button
                onClick={() => setAdhkarDone(!adhkarDone)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
              >
                <span>أذكار الصباح والمساء</span>
                {adhkarDone ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-500" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: FINANCE */}
        {activeTab === "finance" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">الإجمالي التقريبي بالمصري</div>
                  <div className="text-2xl font-bold text-emerald-400">
                    {Math.round(financeSummary.totalInEgp).toLocaleString()} EGP
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    ({Math.round(financeSummary.totalInSar).toLocaleString()} ريال)
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs">
                  <div className="mb-1 flex items-center gap-1 text-slate-400">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-sky-400" />
                    <span>سعر الريال</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
                    className="w-16 rounded bg-slate-900 px-1.5 py-0.5 text-center text-slate-100 outline-none"
                  />
                </div>
              </div>
            </div>

            <form
              onSubmit={addTransaction}
              className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <h2 className="font-semibold text-slate-200">إضافة معاملة مالية</h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="الوصف (مثلاً: إيجار، تحويل)"
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
                <input
                  type="number"
                  placeholder="المبلغ"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as "income" | "expense")}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-2 py-2 outline-none"
                >
                  <option value="expense">مصروف</option>
                  <option value="income">دخل</option>
                </select>
                <select
                  value={txCurrency}
                  onChange={(e) => setTxCurrency(e.target.value as "SAR" | "EGP")}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-2 py-2 outline-none"
                >
                  <option value="SAR">ريال (SAR)</option>
                  <option value="EGP">جنيه (EGP)</option>
                </select>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-2 py-2 outline-none"
                >
                  <option value="معيشة">معيشة</option>
                  <option value="سكن">سكن</option>
                  <option value="تحويل لمصر">تحويل لمصر</option>
                  <option value="ادخار">ادخار</option>
                  <option value="راتب">راتب</option>
                </select>
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950"
              >
                <Plus className="h-4 w-4" /> حفظ المعاملة
              </button>
            </form>

            <div className="space-y-2">
              {transactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium">{t.title}</div>
                    <div className="text-xs text-slate-400">
                      {t.category} • {t.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-bold ${
                        t.type === "income" ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {t.type === "income" ? "+" : "-"}
                      {t.amount.toLocaleString()} {t.currency}
                    </span>
                    <button
                      onClick={() =>
                        setTransactions((prev) => prev.filter((item) => item.id !== t.id))
                      }
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: LIFE & SHIFTS */}
        {activeTab === "life" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-1 font-semibold text-slate-100">جدول شيفتات الصيدلية</h2>
              <p className="mb-3 text-xs text-slate-400">اضغط على اليوم لتغيير نوع الشيفت</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {WEEK_DAYS.map((day) => {
                  const s = shifts[day] || "صباحي";
                  return (
                    <button
                      key={day}
                      onClick={() => cycleShift(day)}
                      className={`rounded-xl border p-2.5 text-center transition ${
                        s === "أوف"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : s === "دبل"
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                          : "border-slate-800 bg-slate-950 text-slate-200"
                      }`}
                    >
                      <div className="text-xs text-slate-400">{day}</div>
                      <div className="mt-1 text-sm font-semibold">{s}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h2 className="font-semibold text-slate-100">تنبيهات الوثائق الرسمية</h2>
              <form onSubmit={addDoc} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="اسم الوثيقة (إقامة، جواز...)"
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
                <input
                  type="date"
                  value={newDocDate}
                  onChange={(e) => setNewDocDate(e.target.value)}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 py-2 text-sm font-semibold text-slate-950"
                >
                  إضافة تنبيه
                </button>
              </form>

              <div className="space-y-2">
                {docs.map((d) => {
                  const left = daysUntil(d.expiryDate);
                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <CalendarClock className="h-4 w-4 text-sky-400" />
                        <div>
                          <div className="text-sm font-medium">{d.title}</div>
                          <div className="text-xs text-slate-400">ينتهي: {d.expiryDate}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                            left <= 30
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {left > 0 ? `باقي ${left} يوم` : "منتهي"}
                        </span>
                        <button
                          onClick={() => setDocs((prev) => prev.filter((item) => item.id !== d.id))}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: GOALS & HABITS */}
        {activeTab === "goals" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h2 className="font-semibold text-slate-100">الأهداف</h2>
              <form onSubmit={addGoal} className="flex gap-2">
                <input
                  type="text"
                  placeholder="هدف جديد..."
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
                <select
                  value={newGoalCategory}
                  onChange={(e) => setNewGoalCategory(e.target.value as "مالي" | "مهني" | "شخصي")}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-2 py-2 text-sm outline-none"
                >
                  <option value="مهني">مهني</option>
                  <option value="مالي">مالي</option>
                  <option value="شخصي">شخصي</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950"
                >
                  إضافة
                </button>
              </form>

              <div className="space-y-3">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          {g.category}
                        </span>
                        <span className="text-sm font-medium">{g.title}</span>
                      </div>
                      <button
                        onClick={() => setGoals((prev) => prev.filter((item) => item.id !== g.id))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={g.progress}
                        onChange={(e) => updateGoalProgress(g.id, Number(e.target.value))}
                        className="flex-1 accent-emerald-500"
                      />
                      <span className="w-10 text-left text-xs font-semibold text-emerald-400">
                        {g.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h2 className="font-semibold text-slate-100">إدارة العادات</h2>
              <form onSubmit={addHabit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="عادة يومية جديدة..."
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950"
                >
                  إضافة
                </button>
              </form>
              <div className="space-y-2">
                {habits.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5"
                  >
                    <button
                      onClick={() => toggleHabit(h.id)}
                      className="flex items-center gap-2.5 text-right"
                    >
                      {h.doneToday ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-500" />
                      )}
                      <span className="text-sm">{h.name}</span>
                    </button>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-xs text-amber-400">
                        <Flame className="h-3.5 w-3.5" /> {h.streak}
                      </span>
                      <button
                        onClick={() => setHabits((prev) => prev.filter((item) => item.id !== h.id))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation (App-like) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {[
            { id: "dashboard", label: "الرئيسية", icon: LayoutDashboard },
            { id: "prayers", label: "الصلاة", icon: Moon },
            { id: "finance", label: "الفلوس", icon: Wallet },
            { id: "life", label: "الشيفتات", icon: Briefcase },
            { id: "goals", label: "الأهداف", icon: Target },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabId)}
                className={`flex flex-col items-center py-2.5 text-[11px] transition ${
                  active ? "text-emerald-400 font-semibold" : "text-slate-400"
                }`}
              >
                <Icon className="mb-1 h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
