"use client";

import { useId, useMemo, useState } from "react";

const COST_PER_GRAM = 0.16;
const DEFAULT_WEIGHT = "500";
const DEFAULT_KRW_RATE = "0.0240"; // 1 KRW -> TWD
const DEFAULT_CNY_RATE = "4.4500"; // 1 CNY -> TWD

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const weightFormatter = new Intl.NumberFormat("zh-TW", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const decimalFormatter = new Intl.NumberFormat("zh-TW", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function Home() {
  const [weight, setWeight] = useState(DEFAULT_WEIGHT);
  const [krwRate, setKrwRate] = useState(DEFAULT_KRW_RATE);
  const [cnyRate, setCnyRate] = useState(DEFAULT_CNY_RATE);

  const weightId = useId();
  const krwId = useId();
  const cnyId = useId();

  const numericWeight = useMemo(() => {
    const numeric = Number(weight);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      return 0;
    }
    return numeric;
  }, [weight]);

  const hasWeight = numericWeight > 0;
  const estimateCost = hasWeight ? numericWeight * COST_PER_GRAM : 0;
  const formattedCost = hasWeight
    ? currencyFormatter.format(estimateCost)
    : "等待輸入";

  const formattedWeight = hasWeight
    ? `${weightFormatter.format(numericWeight)} 克`
    : "—";
  const formattedKilogram = hasWeight
    ? `${decimalFormatter.format(numericWeight / 1000)} 公斤`
    : "—";
  const costPer100Grams = currencyFormatter.format(COST_PER_GRAM * 100);
  const costPerGram = currencyFormatter.format(COST_PER_GRAM);

  const resetForm = () => {
    setWeight(DEFAULT_WEIGHT);
    setKrwRate(DEFAULT_KRW_RATE);
    setCnyRate(DEFAULT_CNY_RATE);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#fefce8,transparent_55%),radial-gradient(circle_at_bottom,#dbeafe,transparent_60%)] px-4 py-10 text-slate-900">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 rounded-[32px] border border-white/40 bg-white/80 p-8 shadow-[0_35px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-12">
        <section className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-600">
            採購即時計算
          </p>
          <h1 className="text-4xl font-semibold text-slate-950 sm:text-5xl">
            簡單成本計算器
          </h1>
          <p className="text-lg leading-relaxed text-slate-600">
            輸入商品重量（克），系統會以每克
            <span className="font-semibold text-slate-900"> {costPerGram}</span>
            即時換算成本，快速協助您在報價與採購時掌握毛利空間。
          </p>
          <div className="flex flex-wrap gap-3 text-sm font-medium text-slate-600">
            <span className="rounded-full bg-emerald-50 px-4 py-2 text-emerald-700">
              100% 瀏覽器運算
            </span>
            <span className="rounded-full bg-sky-50 px-4 py-2 text-sky-700">
              手機 / 桌面皆適用
            </span>
            <span className="rounded-full bg-amber-50 px-4 py-2 text-amber-700">
              匯率欄位可手動紀錄
            </span>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <label
                  className="text-base font-semibold text-slate-900"
                  htmlFor={weightId}
                >
                  商品重量（克）
                </label>
                <span className="text-sm text-slate-500">輸入即可計算</span>
              </div>
              <input
                id={weightId}
                type="number"
                min="0"
                inputMode="decimal"
                step="0.01"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="例如 500"
                className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-3xl font-semibold tracking-tight text-slate-900 shadow-inner focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              />
              <p className="mt-3 text-sm text-slate-500">
                可輸入整數或小數，系統會自動以每克 {costPerGram} 計算。
              </p>
            </div>

            <div className="rounded-3xl border border-slate-900/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-white/70">
                即時計算結果
              </p>
              <p className="mt-4 text-5xl font-semibold">
                {formattedCost}
              </p>
              <p className="mt-3 text-sm text-white/70">
                目前計算僅使用台幣，每 100 克成本為 {costPer100Grams}。
              </p>
              <dl className="mt-6 grid gap-4 text-sm text-white/80 sm:grid-cols-3">
                <div>
                  <dt className="text-white/60">商品重量</dt>
                  <dd className="mt-1 text-lg font-semibold">{formattedWeight}</dd>
                </div>
                <div>
                  <dt className="text-white/60">換算公斤</dt>
                  <dd className="mt-1 text-lg font-semibold">
                    {formattedKilogram}
                  </dd>
                </div>
                <div>
                  <dt className="text-white/60">總成本</dt>
                  <dd className="mt-1 text-lg font-semibold">
                    {hasWeight ? currencyFormatter.format(estimateCost) : "—"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-slate-100 bg-white/95 p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-base font-semibold text-slate-900">匯率備註</p>
                  <p className="text-sm text-slate-500">
                    目前僅作為紀錄，未套入成本計算。
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  預留功能
                </span>
              </div>
              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor={krwId}
                    className="text-sm font-medium text-slate-600"
                  >
                    韓幣匯率（1 KRW = ? TWD）
                  </label>
                  <input
                    id={krwId}
                    type="number"
                    min="0"
                    step="0.0001"
                    inputMode="decimal"
                    value={krwRate}
                    onChange={(event) => setKrwRate(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-base font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor={cnyId}
                    className="text-sm font-medium text-slate-600"
                  >
                    人民幣匯率（1 CNY = ? TWD）
                  </label>
                  <input
                    id={cnyId}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={cnyRate}
                    onChange={(event) => setCnyRate(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-base font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                  />
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                以上欄位提供給未來進行韓幣／人民幣換算時使用，現在可以自由編輯並保留最新匯率資訊。
              </p>
            </div>

            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/80 p-6 text-sm text-slate-600">
              <p className="text-base font-semibold text-slate-900">操作提醒</p>
              <ul className="mt-4 list-disc space-y-2 pl-5">
                <li>輸入欄位會即時計算，無需額外按鈕。</li>
                <li>匯率僅作備註，可依照每日數據更新。</li>
                <li>本工具純前端計算，可直接部署至 Cloud Run 或 Cloud Storage。</li>
              </ul>
              <button
                type="button"
                onClick={resetForm}
                className="mt-5 inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                還原預設數值
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
