import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, Route, Routes, useParams } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "./api";
import { markets, money, when } from "./format";

type Indicator = { code: string; titleFa: string; value: number; currency: string; unit: string; marketFa: string; sourceUrl: string; collectedAt: string; verificationFa: string; changePercent: number | null };
type Price = { id: string; polymerCode: string; polymerNameFa: string; gradeName: string; manufacturerName?: string; amount: number; currency: string; unit: string; marketFa: string; marketType: number; sourceName: string; sourceUrl: string; collectedAt: string; reliabilityScore: number; verificationFa: string; verificationState: number; reasonFa?: string; changePercent?: number | null; contractType?: string };
type News = { id: string; title: string; url: string; summary?: string; publishedAt: string; sourceName: string };
type Run = { id: string; jobName: string; url?: string; sourceName: string; startedAt: string; status: number; errorFa?: string; itemsExtracted: number };
type Overview = { indicators: Indicator[]; prices: Price[]; dailyMoves: Price[]; news: News[]; alerts: { id: string; messageFa: string; createdAt: string; sourceUrl: string }[]; errors: Run[] };
type Company = { id: string; name: string; industry?: string; city?: string; province?: string; website?: string; phone?: string; siteGrade?: string; websiteSummary?: string; score?: number; priorityFa?: string; activity?: string; productsFa?: string; processesFa?: string; ppInjectionEvidenceFa?: string; ppEvidenceUrl?: string; capacityText?: string; verificationFa?: string; lastVerifiedAt?: string; discoveredAt?: string; sourceUrl: string; breakdownFa?: string; contacts: { kind: string; value: string; sourceUrl: string }[]; products: string[]; processes: string[]; materials: { polymerCode: string; polymerNameFa: string; processFa: string; rationaleFa: string; evidenceFa: string; evidenceKind: number; evidenceUrl?: string; gradeHint?: string; confidence?: number }[] };
type Source = { id: string; name: string; baseUrl: string; kind: number; defaultMarketType: number; marketFa: string; isEnabled: boolean; minIntervalMinutes: number; trustScore: number; rateLimitSeconds: number; lastFetchedAt?: string; notes?: string; lastError?: string };
type Suggestion = { id: string; name: string; baseUrl: string; reasonFa: string; status: number };
type Report = { id: string; periodFa: string; factsFa: string; analysisFa: string; createdAt: string };
type Answer = { answerFa: string; analysisFa?: string; companies: Company[]; prices: Price[]; sources: string[] };

export function App() {
  return (
    <div className="app">
      <header className="topnav">
        <Link className="brand" to="/">هوش بازار پلیمر</Link>
        <nav>
          <NavLink to="/" end>صنایع</NavLink>
          <NavLink to="/markets">بازارها</NavLink>
          <NavLink to="/prices">محصولات</NavLink>
          <NavLink to="/automation">بستر</NavLink>
          <NavLink to="/research">بینش</NavLink>
        </nav>
        <Link className="start" to="/customers">واحدهای تولیدی</Link>
      </header>
      {import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL && <div className="deployment-note">نسخهٔ رابط کاربری روی GitHub Pages منتشر شده است؛ برای قیمت‌ها و اطلاعات زنده، اتصال API سامانه لازم است.</div>}
      <main>
        <Routes>
          <Route path="/" element={<IndustriesPage />} />
          <Route path="/industries/:slug" element={<IndustryPage />} />
          <Route path="/markets" element={<OverviewPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/grades/a" element={<GradeAPage />} />
          <Route path="/groups/pp-appliance" element={<PpAppliancePage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerPage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/automation" element={<AutomationPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

const industries = [
  { slug: "aerospace", title: "هوافضا و دفاع", keys: ["هوافضا", "دفاع", "کامپوزیت", "پلی‌کربنات", "پلی کربنات"], outputs: "قطعه کامپوزیت، پوشش و قطعه مهندسی", products: "پلی‌کربنات، پلی‌آمید، کامپاند تخصصی" },
  { slug: "feed", title: "خوراک دام و غذای حیوانات", keys: ["خوراک", "دام", "حیوان", "پت"], outputs: "کیسه خوراک، فیلم بسته‌بندی و افزودنی", products: "پلی‌اتیلن، پلی‌پروپیلن، مستربچ" },
  { slug: "automotive", title: "خودرو", keys: ["خودرو", "قطعه خودرو"], outputs: "قطعه تزریقی بدنه، سپر و داخل خودرو", products: "پلی‌پروپیلن، ABS، پلی‌آمید" },
  { slug: "aviation", title: "هوانوردی", keys: ["هوانوردی", "هواپیما", "فرودگاه"], outputs: "قطعه داخلی، پوشش سبک و قطعه کابین", products: "پلی‌کربنات، پلی‌آمید، کامپوزیت" },
  { slug: "electronics", title: "لوازم الکترونیک مصرفی", keys: ["الکترونیک", "الکتریکی", "لوازم التحریر"], outputs: "بدنه دستگاه، قطعه الکتریکی و لوازم تحریر", products: "ABS، پلی‌کربنات، پلی‌استایرن مقاوم" },
  { slug: "construction", title: "ساختمان", keys: ["لوله", "پروفیل", "پنجره", "UPVC", "یو پی وی سی", "ساختمان"], outputs: "لوله، اتصالات، پروفیل و پنجره", products: "پلی‌اتیلن، پی‌وی‌سی، UPVC" },
  { slug: "food", title: "غذا و نوشیدنی", keys: ["غذا", "نوشیدنی", "بطری", "پریفرم", "یکبارمصرف", "لبنی", "پت"], outputs: "بطری، پریفرم، ظرف یکبارمصرف و فیلم غذایی", products: "پت، پلی‌پروپیلن، پلی‌اتیلن" },
  { slug: "household", title: "لوازم خانگی بادوام", keys: ["لوازم خانگی", "خانگی"], outputs: "بدنه و قطعه لوازم خانگی", products: "پلی‌پروپیلن تزریقی، ABS، پلی‌استایرن" },
  { slug: "pharma", title: "دارو", keys: ["دارو", "پزشک", "بهداشت"], outputs: "بسته‌بندی دارو، قطعه پزشکی و لوازم بهداشت", products: "پت، پلی‌پروپیلن، پلی‌اتیلن پزشکی" },
  { slug: "retail", title: "خرده‌فروشی", keys: ["نایلون", "نایلکس", "کیسه", "فروشگاه", "بسته‌بندی"], outputs: "نایلون، نایلکس، کیسه فروشگاهی و فیلم", products: "پلی‌اتیلن سبک و سنگین، پلی‌پروپیلن" },
  { slug: "scrap", title: "ضایعات و بازیافت", keys: ["بازیافت", "ضایعات", "گرانول", "ریسایکل", "مواد اولیه"], outputs: "گرانول بازیافتی، آسیاب و مواد اولیه", products: "گرانول پلی‌اتیلن، پلی‌پروپیلن، پت و پی‌وی‌سی" },
  { slug: "steel", title: "زنجیره تأمین فولاد", keys: ["فولاد", "تسمه", "کلاف", "فلز"], outputs: "تسمه‌کشی، پوشش و بسته‌بندی کلاف", products: "تسمه پت و پلی‌پروپیلن، فیلم محافظ" }
];

function PpAppliancePage() {
  const [rows, setRows] = useState<Company[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Company[]>("/api/companies").then(setRows).catch(exception => setError(exception instanceof Error ? exception.message : "خواندن واحدها ناموفق بود."));
  }, []);
  const applianceTerms = ["لوازم خانگی", "خانگی", "یخچال", "لباسشویی", "ماشین لباسشویی", "جاروبرقی", "کولر", "پنکه", "آبمیوه", "چایساز", "کتری برقی", "پلوپز", "قطعه برقی", "لوازم برقی", "الکتریکی", "electrical appliance", "home appliance", "washing machine", "refrigerator"];
  const rowsWithContext = rows.filter(row => {
    const text = `${row.industry || ""} ${row.activity || ""} ${row.websiteSummary || ""} ${row.productsFa || ""} ${row.processesFa || ""}`.toLowerCase();
    const relevant = applianceTerms.some(term => text.includes(term));
    const injection = /تزریق|قالب(?:گیری)?|injection/i.test(text);
    return relevant && (injection || row.ppInjectionEvidenceFa);
  });
  const confirmed = rowsWithContext.filter(row => row.ppInjectionEvidenceFa?.startsWith("مصرف PP"));
  const inferred = rowsWithContext.filter(row => row.ppInjectionEvidenceFa?.startsWith("برآورد"));
  const candidates = rowsWithContext.filter(row => !row.ppInjectionEvidenceFa);
  const matched = [...confirmed, ...inferred, ...candidates];
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>تزریق لوازم خانگی و الکتریکی</h1>
        <p>سازندگان قطعات تزریقی لوازم خانگی و برقی؛ پیوند PP فقط با شواهد ثبت‌شده در پرونده شرکت مشخص می‌شود.</p>
      </section>
      <div className="page">
        {error && <p className="error">{error}</p>}
        <div className="grid"><div className="card"><span className="muted">مصرف PP تأییدشده</span><div className="value">{money(confirmed.length)}</div></div><div className="card"><span className="muted">برآورد PP تزریقی</span><div className="value">{money(inferred.length)}</div></div><div className="card"><span className="muted">سازنده مرتبط؛ گرید تأییدنشده</span><div className="value">{money(candidates.length)}</div></div></div>
        <p className="muted">{money(matched.length)} واحد مرتبط. «برآورد» از مصرف تأییدشده جداست.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>تولیدات/فعالیت</th><th>فرایند</th><th>وضعیت PP تزریقی</th><th>تلفن</th><th>منبع</th></tr></thead>
          <tbody>{matched.map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.activity || row.websiteSummary || row.productsFa || "شرح محصول ثبت نشده"}</td><td>{row.processesFa || "تزریق از شرح فعالیت استنباط شده"}</td><td>{row.ppInjectionEvidenceFa || "مشتری بالقوه؛ مصرف PP تأیید نشده"}{row.ppEvidenceUrl && <> · <a href={row.ppEvidenceUrl}>شاهد</a></>}</td><td className="ltr">{row.phone || "—"}</td><td><a href={row.sourceUrl}>ویکی‌پلاست</a>{row.website ? <> · <a href={row.website}>سایت شرکت</a></> : null}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && !error && <p>هنوز واحدی با شاهد کافی در پایگاه نیست. با تکمیل پروفایل تولیدی‌ها این فهرست به‌روز می‌شود.</p>}
        <section className="card"><h2>کاربرد صنعتی PP تزریقی</h2><p>منابع فنی کاربردهایی مانند قطعات ماشین لباسشویی، یخچال، ظرفشویی و لوازم کوچک را ذکر می‌کنند. این اطلاعات برای شناسایی مشتری بالقوه است و مصرف هر شرکت را ثابت نمی‌کند.</p><a href="https://www.scgchemicals.com/en/products-services/scg-solutions/consumer-products/home-appliances" target="_blank" rel="noreferrer">راهکار لوازم خانگی SCGC</a> · <a href="https://www.borealisgroup.com/storage/Datasheets/HB601WG-PDS-REG_WORLD-EN-V11-PDS-WORLD-25018-PDS_HB601WG_11_17012023.pdf" target="_blank" rel="noreferrer">برگه فنی Borealis PP HB601WG</a> · <a href="https://www.sabic.com/en/products/polymers/polypropylene-pp/sabic-ppcompound" target="_blank" rel="noreferrer">کامپاند PP سابیک</a></section>
      </div>
    </div>
  );
}

function GradeAPage() {
  const [rows, setRows] = useState<Company[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Company[]>("/api/companies").then(setRows).catch(exception => setError(exception instanceof Error ? exception.message : "خواندن واحدها ناموفق بود."));
  }, []);
  const matched = rows.filter(row => row.siteGrade === "A");
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>تولیدی‌های گرید A</h1>
        <p>سایت باید منو، چند صفحه داخلی و شرح محصول قابل خواندن داشته باشد. متن زیر از خود سایت است.</p>
      </section>
      <div className="page">
        {error && <p className="error">{error}</p>}
        <p className="muted">{money(matched.length)} واحد در این دسته است.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>شرح محصولات از سایت</th><th>وب‌سایت</th></tr></thead>
          <tbody>{matched.map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.websiteSummary || row.activity || "—"}</td><td>{row.website ? <a href={row.website}>{row.website}</a> : "—"}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && !error && <p>هنوز سایتی با این معیار خوانده نشده است.</p>}
      </div>
    </div>
  );
}

function matchesIndustry(company: Company, keys: string[]) {
  const haystack = `${company.industry || ""} ${company.activity || ""} ${company.productsFa || ""} ${(company.products || []).join(" ")}`;
  return keys.some(key => haystack.includes(key));
}

function IndustriesPage() {
  return (
    <div>
      <section className="hero">
        <div className="kicker">هوش بازار پلیمر</div>
        <h1>صنایع</h1>
        <p>دوازده صنعت. روی هر کارت تولیدات و نوع محصول همان زنجیره نوشته شده است.</p>
      </section>
      <p className="lede">ادامه بررسی، واحدهایی را می‌آورد که گروه محصول یا شرح تولیدات‌شان در ویکی‌پلاست با همین صنعت خوانده شود. تولیدی‌های گرید A آن‌هایی هستند که سایت خودشان بخش‌بندی شده و شرح محصولش از متن همان سایت آمده است.</p>
      <Link className="grade-band" to="/grades/a">
        <span>گرید A</span>
        <div>
          <h2>تولیدی‌های گرید A</h2>
          <p>سایت باز، منو و صفحه محصول دارد و متنش از خود سایت نقل شده است. واحدی که در ویکی‌پلاست نیست، اگر سایتش همین شکل باشد، در همین دسته می‌آید.</p>
        </div>
        <em>مشاهده دسته</em>
      </Link>
      <Link className="grade-band" to="/groups/pp-appliance">
        <span>PP</span>
        <div>
          <h2>تزریق لوازم خانگی و الکتریکی</h2>
          <p>واحدهایی که ویکی‌پلاست یا سایت خودشان، قطعه تزریقی برای لوازم خانگی یا لوازم الکتریکی را نوشته‌اند. پلی‌پروپیلن فقط وقتی در جدول می‌آید که همان صفحه نامش را آورده باشد.</p>
        </div>
        <em>مشاهده دسته</em>
      </Link>
      <div className="industry-grid">
        {industries.map((item, index) => (
          <Link className="industry-card" to={`/industries/${item.slug}`} key={item.slug}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h2>{item.title}</h2>
            <p><b>تولیدات</b> {item.outputs}</p>
            <p><b>نوع محصول</b> {item.products}</p>
            <em>ادامه بررسی</em>
          </Link>
        ))}
      </div>
    </div>
  );
}

function IndustryPage() {
  const { slug } = useParams();
  const industry = industries.find(item => item.slug === slug);
  const [rows, setRows] = useState<Company[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!industry) return;
    api<Company[]>("/api/companies").then(setRows).catch(exception => setError(exception instanceof Error ? exception.message : "خواندن واحدها ناموفق بود."));
  }, [industry]);
  if (!industry) return <p className="error">این صنعت در دسته‌بندی نیست.</p>;
  const matched = rows.filter(row => matchesIndustry(row, industry.keys));
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>{industry.title}</h1>
        <p>تولیدات: {industry.outputs}</p>
        <p>نوع محصول: {industry.products}</p>
      </section>
      <div className="page">
        {error && <p className="error">{error}</p>}
        <p className="muted">{money(matched.length)} واحد با این صنعت در پایگاه هم‌خوان است. شماره فقط از صفحه عمومی ویکی‌پلاست همان واحد آمده است.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>تولیدات</th><th>نوع محصول</th><th>تلفن</th><th>استان</th></tr></thead>
          <tbody>{matched.slice(0, 200).map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.activity || "هنوز از صفحه واحد خوانده نشده"}</td><td>{row.productsFa || row.industry || "—"}</td><td className="ltr">{row.phone || "در منبع نیست"}</td><td>{row.province || "—"}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && !error && <p>برای این صنعت هنوز واحدی که منبع، کارش را صریح نوشته باشد پیدا نشده است.</p>}
      </div>
    </div>
  );
}

type Series =
  | { kind: "indicator"; code: string; title: string; marketFa: string }
  | { kind: "grade"; grade: string; market: number; title: string; marketFa: string };

type Point = { collectedAt: string; amount: number };

function byDay(points: Point[]) {
  const last = new Map<string, Point>();
  for (const point of points) last.set(point.collectedAt.slice(0, 10), point);
  return [...last.values()];
}

function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [series, setSeries] = useState<Series | null>(null);
  const [history, setHistory] = useState<Point[]>([]);
  const [span, setSpan] = useState<"all" | "day">("all");
  useEffect(() => {
    api<Overview>("/api/market/overview").then(overview => {
      setData(overview);
      const first = overview.indicators[0];
      if (first) setSeries({ kind: "indicator", code: first.code, title: first.titleFa, marketFa: first.marketFa });
    }).catch(exception => setError(exception.message));
  }, []);
  useEffect(() => {
    if (!series) return;
    const path = series.kind === "indicator"
      ? `/api/market/indicators/history?code=${encodeURIComponent(series.code)}`
      : `/api/market/history?grade=${encodeURIComponent(series.grade)}&market=${series.market}`;
    api<Point[]>(path).then(setHistory).catch(() => setHistory([]));
  }, [series]);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>در حال خواندن بازار…</p>;
  const shown = span === "day" ? byDay(history) : history;
  const chart = shown.map(item => ({ ...item, time: when(item.collectedAt) }));
  return (
    <div className="tv">
      <aside className="watch">
        <div className="watch-title">آخرین گریدها</div>
        {data.prices.map(row => {
          const on = series?.kind === "grade" && series.grade === row.gradeName && series.market === row.marketType;
          return (
            <button key={row.id} className={on ? "quote on" : "quote"} onClick={() => setSeries({ kind: "grade", grade: row.gradeName, market: row.marketType, title: row.gradeName, marketFa: row.marketFa })}>
              <span>{row.gradeName}<small>{row.marketFa}</small></span>
              <span>{money(row.amount)}</span>
              <span className={row.changePercent == null ? "flat" : row.changePercent > 0 ? "up" : "down"}>{row.changePercent == null ? "—" : `${money(row.changePercent)}٪`}</span>
            </button>
          );
        })}
        {data.prices.length === 0 && <p className="muted">قیمت پلیمری در پایگاه نیست.</p>}
      </aside>
      <div className="tv-main">
        <h1>بازارها</h1>
        <div className="indices">
          {data.indicators.map((item, index) => {
            const on = series?.kind === "indicator" && series.code === item.code;
            return (
              <button key={item.code} className={on ? "pill on" : "pill"} onClick={() => setSeries({ kind: "indicator", code: item.code, title: item.titleFa, marketFa: item.marketFa })}>
                <i className={`dot d${index % 6}`} />
                <span>{item.titleFa}</span>
                <strong>{money(item.value)}</strong>
                <em className={item.changePercent == null ? "flat" : item.changePercent > 0 ? "up" : "down"}>{item.changePercent == null ? "مشاهده قبلی نیست" : `${money(item.changePercent)}٪`}</em>
              </button>
            );
          })}
          {data.indicators.length === 0 && <p className="muted">هنوز نرخ ارز یا نفتی جمع نشده است.</p>}
        </div>
        <div className="chart-head">
          <div>
            <h2>{series?.title || "سری انتخاب نشده"}</h2>
            <p className="muted">{series?.marketFa} · بازارها روی یک خط میانگین نمی‌روند</p>
          </div>
          <div className="spans">
            <button className={span === "day" ? "on" : ""} onClick={() => setSpan("day")}>روزانه</button>
            <button className={span === "all" ? "on" : ""} onClick={() => setSpan("all")}>همه</button>
          </div>
        </div>
        <div className="chart">
          {chart.length === 0 ? <p className="muted">برای این سری بیش از یک مشاهده در پایگاه نیست.</p> : (
            <ResponsiveContainer width="100%" height={360}>
              <AreaChart data={chart}>
                <XAxis dataKey="time" hide />
                <YAxis domain={["dataMin", "dataMax"]} stroke="#787b86" width={72} />
                <Tooltip contentStyle={{ background: "#131722", border: "1px solid #2a2e39", color: "#d1d4dc" }} />
                <Area dataKey="amount" stroke="#26a69a" fill="#26a69a" fillOpacity={0.12} strokeWidth={1.6} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        {data.alerts.length > 0 && <p className="muted">{data.alerts[0].messageFa}</p>}
      </div>
    </div>
  );
}

function PriceTable({ rows }: { rows: Price[] }) {
  if (rows.length === 0) return <p className="muted">ردیفی برای نمایش نیست.</p>;
  return (
    <table>
      <thead><tr><th>گرید</th><th>تولیدکننده</th><th>قیمت</th><th>بازار</th><th>تغییر</th><th>وضعیت</th><th>زمان</th></tr></thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.id}>
            <td>{row.polymerNameFa}<br />{row.gradeName}</td>
            <td>{row.manufacturerName || "نامشخص"}</td>
            <td>{money(row.amount)} {row.currency || "ارز نامشخص"} / {row.unit || "واحد نامشخص"}</td>
            <td>{row.marketFa}</td>
            <td className={row.changePercent && row.changePercent > 0 ? "up" : "down"}>{row.changePercent === null || row.changePercent === undefined ? "—" : `${money(row.changePercent)}٪`}</td>
            <td><span className={row.verificationState === 2 ? "badge review" : "badge ok"}>{row.verificationFa}</span><br /><span className="muted">{row.reasonFa}</span></td>
            <td><a href={row.sourceUrl} target="_blank" rel="noreferrer">{when(row.collectedAt)}</a></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PricesPage() {
  const [rows, setRows] = useState<Price[]>([]);
  const [grade, setGrade] = useState("");
  const [polymer, setPolymer] = useState("");
  const [market, setMarket] = useState("2");
  const [history, setHistory] = useState<{ collectedAt: string; amount: number; manufacturerName?: string }[]>([]);
  const [compare, setCompare] = useState<{ manufacturerName: string; amount: number; currency: string; unit: string; sourceUrl: string }[]>([]);
  const [movers, setMovers] = useState<Price[]>([]);
  async function load(event?: FormEvent) {
    event?.preventDefault();
    const query = new URLSearchParams({ polymer, grade, marketType: market, includeNeedsReview: "true" });
    setRows(await api<Price[]>(`/api/market/prices?${query}`));
    if (grade) {
      setHistory(await api(`/api/market/history?grade=${encodeURIComponent(grade)}&market=${market}`));
      setCompare(await api(`/api/market/compare?grade=${encodeURIComponent(grade)}&market=${market}`));
    }
    setMovers(await api(`/api/market/movers?window=week`));
  }
  useEffect(() => { load().catch(() => undefined); }, []);
  return (
    <div className="page">
      <div className="top"><div><h1>محصولات</h1><p className="muted">گریدها فقط داخل همان نوع بازار با هم مقایسه می‌شوند.</p></div></div>
      <form className="row" onSubmit={load}>
        <input value={polymer} onChange={e => setPolymer(e.target.value)} placeholder="پلیمر، مثل PP" />
        <input value={grade} onChange={e => setGrade(e.target.value)} placeholder="گرید، مثل 2420H" />
        <select value={market} onChange={e => setMarket(e.target.value)}>{markets.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        <button className="primary">جستجو</button>
      </form>
      <PriceTable rows={rows} />
      {grade && <div className="card chart"><h2>روند {grade} در همین بازار</h2>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={history.map(item => ({ ...item, time: when(item.collectedAt) }))}>
            <CartesianGrid stroke="#2a2e39" />
            <XAxis dataKey="time" hide />
            <YAxis domain={["dataMin", "dataMax"]} stroke="#787b86" />
            <Tooltip contentStyle={{ background: "#131722", border: "1px solid #2a2e39" }} />
            <Line dataKey="amount" stroke="#26a69a" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>}
      {compare.length > 0 && <div className="card"><h2>مقایسه تولیدکنندگان، فقط همین بازار</h2><table><tbody>{compare.map(item => <tr key={item.manufacturerName}><td>{item.manufacturerName}</td><td>{money(item.amount)} {item.currency} / {item.unit || "واحد نامشخص"}</td><td><a href={item.sourceUrl}>منبع</a></td></tr>)}</tbody></table></div>}
      <div className="card"><h2>بیشترین تغییر هفتگی</h2><PriceTable rows={movers} /></div>
    </div>
  );
}

function WorkProgress() {
  const [rows, setRows] = useState<Company[]>([]);
  const [updated, setUpdated] = useState<Date | null>(null);
  useEffect(() => {
    let stop = false;
    async function tick() {
      try {
        const data = await api<Company[]>("/api/companies");
        if (stop) return;
        setRows(data);
        setUpdated(new Date());
      } catch {
        /* نما هنگام قطع کوتاهِ خواندن، آخرین عدد را نگه می‌دارد */
      }
    }
    tick();
    const timer = window.setInterval(tick, 8000);
    return () => { stop = true; window.clearInterval(timer); };
  }, []);
  const withActivity = rows.filter(row => row.activity).length;
  const groups = new Map<string, number>();
  for (const row of rows) {
    const name = row.industry || "بدون گروه";
    groups.set(name, (groups.get(name) || 0) + 1);
  }
  const ranked = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const ratio = rows.length === 0 ? 0 : Math.round((withActivity / rows.length) * 100);
  const stage = rows.length === 0
    ? "هنوز واحدی ذخیره نشده است."
    : withActivity === 0
      ? "مرحله فهرست: گروه‌های محصول ویکی‌پلاست در حال خوانده شدن است. شرح تولیدات هر واحد بعد از تمام شدن فهرست، از صفحه همان واحد می‌آید."
      : withActivity < rows.length
        ? "مرحله پرونده: فهرست گروه‌ها آمده و شرح تولیدات، دسته‌به‌دسته از صفحه هر واحد خوانده می‌شود."
        : "فهرست و شرح تولیدات واحدهای خوانده‌شده کامل شده است.";
  return (
    <div className="card">
      <h2>نمایه کار</h2>
      <p>{stage}</p>
      <div className="grid">
        <div><div className="muted">واحد ذخیره‌شده</div><div className="value">{money(rows.length)}</div></div>
        <div><div className="muted">دارای گروه محصول</div><div className="value">{money(rows.filter(row => row.industry).length)}</div></div>
        <div><div className="muted">دارای شرح تولیدات</div><div className="value">{money(withActivity)}</div></div>
        <div><div className="muted">گروه‌های دیده‌شده</div><div className="value">{money(groups.size)}</div></div>
      </div>
      <div className="bar" style={{ marginTop: 12 }}><span style={{ width: `${ratio}%` }} /></div>
      <p className="muted">{updated ? `آخرین خواندن نما: ${when(updated.toISOString())}` : "در حال خواندن نما…"}</p>
      {ranked.length > 0 && <table><thead><tr><th>گروه محصول</th><th>تعداد</th></tr></thead><tbody>{ranked.map(([name, count]) => <tr key={name}><td>{name}</td><td>{money(count)}</td></tr>)}</tbody></table>}
    </div>
  );
}

function CustomersPage() {
  const [rows, setRows] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [province, setProvince] = useState("");
  const [polymer, setPolymer] = useState("");
  async function load(event?: FormEvent) {
    event?.preventDefault();
    const query = new URLSearchParams({ search, province, polymer });
    setRows(await api(`/api/companies?${query}`));
  }
  useEffect(() => { load().catch(() => undefined); }, []);
  async function download() {
    const blob = await api<Blob>(`/api/companies/export?search=${encodeURIComponent(search)}&province=${encodeURIComponent(province)}&polymer=${encodeURIComponent(polymer)}`);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moshtarian.xlsx";
    link.click();
  }
  return (
    <div className="page">
      <div className="top"><div><h1>واحدهای تولیدی</h1><p className="muted">گروه محصول و شرح تولیدات از صفحات عمومی ویکی‌پلاست خوانده می‌شود. برآورد مصرف جدا از مصرف تأییدشده است.</p></div><button className="ghost" onClick={download}>خروجی اکسل</button></div>
      <WorkProgress />
      <form className="row" onSubmit={load}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="نام، گروه محصول یا تولیدات" />
        <input value={province} onChange={e => setProvince(e.target.value)} placeholder="استان" />
        <input value={polymer} onChange={e => setPolymer(e.target.value)} placeholder="کد ماده، مثل PP" />
        <button className="primary">صافی</button>
      </form>
      <table>
        <thead><tr><th>واحد تولیدی</th><th>گروه محصول</th><th>تولیدات</th><th>محصولات</th><th>استان</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.industry || "—"}</td><td>{row.activity || "—"}</td><td>{row.productsFa || row.products?.join("، ") || "—"}</td><td>{row.province || "—"}</td></tr>)}</tbody>
      </table>
      {rows.length === 0 && <p className="muted">واحدی در پایگاه نیست. از مرکز اتوماسیون «کشف شرکت» را اجرا کنید.</p>}
    </div>
  );
}

type SalesIdea = { polymer: string; process: string; reason: string };

function salesIdeas(company: Company): SalesIdea[] {
  const text = [company.activity, company.websiteSummary, ...company.products, ...company.processes].filter(Boolean).join(" ").toLowerCase();
  const ideas: SalesIdea[] = [];
  const add = (polymer: string, process: string, reason: string) => ideas.push({ polymer, process, reason });
  if (/شیلنگ|شلنگ|لوله خرطومی/.test(text)) {
    const namedPolymers = [/پلی.?پروپیلن|\bpp\b/i.test(text) && "PP", /پلی.?اتیلن|\bpe\b/i.test(text) && "PE", /پلی.?آمید|\bpa\b/i.test(text) && "PA", /پلی.?یورتان|\bpu\b/i.test(text) && "PU"].filter(Boolean).join(" / ");
    add(namedPolymers || "PP / PE", "اکستروژن شیلنگ", "در شرح تولیدات، شیلنگ و مواد پلیمری نام برده شده است؛ گرید اکستروژن متناسب با ساختار تک‌لایه یا چندلایه را برای ارزیابی فنی پیشنهاد کنید. مصرف خرید و گرید فعلی باید با شرکت تأیید شود.");
  } else if (/لوازم خانگی|لوازم آشپزخانه|ظروف پلاستیکی|سطل زباله|سبد پلاستیکی|چهارپایه|مصنوعات خانگی|لوازم پلاسکو/.test(text)) {
    add("پلی‌پروپیلن (PP)", "تزریق", "شرح تولیدات به لوازم خانگی یا قطعات پلاستیکی مشابه اشاره می‌کند؛ گرید تزریقی PP می‌تواند برای بررسی اولیه پیشنهاد شود. مصرف این شرکت تأیید نشده است.");
  }
  if (/قطعات.{0,12}(برقی|الکتریکی)|لوازم برقی|الکتریکی|خودرو|قطعه خودرو/.test(text)) {
    add("PP یا ABS", "تزریق", "کاربرد قطعات برقی یا خودرویی در پروفایل دیده می‌شود؛ انتخاب بین PP، ABS و مواد مهندسی باید با نقشه قطعه و شرایط کاربری مشتری بررسی شود.");
  }
  if (/لوله|اتصالات|آبرسانی/.test(text)) {
    add("HDPE یا PVC", "اکستروژن / تزریق اتصالات", "محصول ثبت‌شده در گروه لوله یا اتصالات است؛ پیشنهاد گرید باید بر اساس نوع محصول و استاندارد موردنیاز انجام شود.");
  }
  if (/فیلم|نایلون|نایلکس|کیسه|شرینک|بسته.?بندی انعطاف/.test(text)) {
    add("LDPE / LLDPE / HDPE", "فیلم و دمشی", "در شرح فعالیت به فیلم یا کیسه اشاره شده است؛ نوع پلی‌اتیلن به ضخامت، شفافیت و خواص مکانیکی محصول وابسته است.");
  }
  if (/الیاف|نخ|منسوج|پارچه/.test(text)) {
    add("PP یا PET", "ریسندگی الیاف", "فعالیت ثبت‌شده به نخ یا الیاف مربوط است؛ گرید مناسب به فرایند ریسندگی و مشخصات محصول بستگی دارد.");
  }
  return ideas;
}

function CustomerPage() {
  const { id } = useParams();
  const [company, setCompany] = useState<Company | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { setCompany(null); setError(""); api<Company>(`/api/companies/${id}`).then(setCompany).catch(exception => setError(exception instanceof Error ? exception.message : "خواندن پرونده ناموفق بود.")); }, [id]);
  if (error) return <div className="page"><p className="error">{error}</p><Link to="/customers">بازگشت به واحدهای تولیدی</Link></div>;
  if (!company) return <div className="page"><p className="muted">در حال خواندن پروندهٔ تولیدی…</p></div>;
  const location = [company.city, company.province].filter(Boolean).join("، ");
  const mapUrl = location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${company.name} ${location}`)}` : "";
  const persistedIdeas = company.materials.map(item => ({ polymer: `${item.polymerNameFa}${item.gradeHint ? ` · ${item.gradeHint}` : ""}`, process: item.processFa, reason: item.rationaleFa, evidence: item.evidenceFa, url: item.evidenceUrl || company.sourceUrl }));
  const inferredIdeas = persistedIdeas.length ? [] : salesIdeas(company).map(item => ({ ...item, evidence: "پیشنهاد اولیه بر اساس شرح محصول", url: company.sourceUrl }));
  const contacts = company.contacts.filter(item => item.kind !== "مدیر");
  const phones = contacts.filter(item => /تلفن|موبایل|واتس|تماس/i.test(item.kind) || /^\+?[\d۰-۹٠-٩()\s-]{8,}$/.test(item.value));
  const otherContacts = contacts.filter(item => !phones.includes(item));
  const productTags = [...new Set(company.products)].filter(Boolean);
  const profileText = company.websiteSummary || company.activity || "شرح تولیدات در منبع ثبت نشده است.";
  return (
    <div className="page company-page">
      <div className="profile-crumb"><Link to="/customers">واحدهای تولیدی</Link><span>/</span><span>{company.name}</span></div>
      <header className="profile-hero">
        <div className="profile-mark">{company.name.slice(0, 1)}</div>
        <div className="profile-title"><div className="profile-eyebrow">پروندهٔ واحد تولیدی</div><h1>{company.name}</h1><div className="profile-subtitle">{company.industry || "گروه صنعتی ثبت‌نشده"}{location && <> <span>·</span> {location}</>}</div><div className="profile-badges">{company.siteGrade === "A" && <span className="badge ok">وب‌سایت گرید A</span>}{company.priorityFa && <span className="badge">اولویت {company.priorityFa}</span>}<span className="badge review">{company.verificationFa || "نیازمند بازبینی"}</span></div></div>
        <div className="profile-actions">{company.website && <a className="profile-action primary-action" href={company.website} target="_blank" rel="noreferrer">وب‌سایت رسمی ↗</a>}<a className="profile-action" href={company.sourceUrl} target="_blank" rel="noreferrer">مشاهده در ویکی‌پلاست ↗</a></div>
      </header>
      <div className="profile-stats">
        <div className="profile-stat"><span>امتیاز سرنخ</span><strong>{company.score ?? "—"}<small>{company.score != null ? " از ۱۰۰" : " هنوز محاسبه نشده"}</small></strong>{company.priorityFa && <em>{company.priorityFa}</em>}</div>
        <div className="profile-stat"><span>محصولات ثبت‌شده</span><strong>{money(productTags.length)}<small> گروه محصول</small></strong></div>
        <div className="profile-stat"><span>راه تماس عمومی</span><strong>{money(phones.length)}<small> شماره تماس</small></strong></div>
        <div className="profile-stat"><span>ظرفیت تولید</span><strong className="stat-text">{company.capacityText || "ثبت نشده"}</strong></div>
      </div>
      <div className="profile-layout">
        <div className="profile-main">
          <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">دربارهٔ شرکت</span><h2>تولیدات و فعالیت</h2></div><span className="source-chip">بر پایهٔ منبع عمومی</span></div><p className="profile-description">{profileText}</p>{productTags.length > 0 && <div className="product-tags">{productTags.map(item => <span className="product-tag" key={item}>{item}</span>)}</div>}{company.processes.length > 0 && <div className="profile-process"><strong>فرایندهای ثبت‌شده</strong>{company.processes.map(item => <span className="badge" key={item}>{item}</span>)}</div>}
          </section>
          <section className="card profile-section sales-section"><div className="section-heading"><div><span className="section-kicker">پیشنهاد برای تیم فروش</span><h2>فرصت‌های فروش مواد اولیه</h2></div><span className="badge review">نیازمند تأیید با مشتری</span></div>
            {persistedIdeas.length + inferredIdeas.length > 0 ? <div className="opportunity-list">{[...persistedIdeas, ...inferredIdeas].map((item, index) => <article className="opportunity" key={`${item.polymer}-${item.process}-${index}`}><div className="opportunity-icon">{index + 1}</div><div className="opportunity-content"><div className="opportunity-title"><strong>{item.polymer}</strong><span className="badge">{item.process}</span><span className={item.evidence.includes("برآورد") || item.evidence.includes("پیشنهاد") ? "badge review" : "badge ok"}>{item.evidence}</span></div><p>{item.reason}</p><a href={item.url} target="_blank" rel="noreferrer">مبنای پیشنهاد و منبع ↗</a></div></article>)}</div> : <div className="empty-opportunity"><strong>پیشنهاد مشخصی از شرح فعلی قابل استخراج نیست.</strong><p>برای پیشنهاد گرید دقیق، نوع دستگاه، محصول نهایی و خواص فنی موردنیاز را از شرکت بپرسید.</p></div>}
            <div className="sales-next"><strong>پیشنهاد گام بعدی</strong><p>در تماس فروش، نوع محصول نهایی، فرایند تولید، ظرفیت ماهانه، گرید فعلی و برگهٔ مشخصات فنی موردنیاز را تأیید کنید.</p></div>
          </section>
          {company.breakdownFa && <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">ارزیابی سرنخ</span><h2>دلایل امتیاز</h2></div></div><p>{company.breakdownFa}</p></section>}
        </div>
        <aside className="profile-side">
          <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">اطلاعات عمومی</span><h2>راه‌های ارتباطی</h2></div></div>
            {phones.length ? <div className="contact-list">{phones.map(item => { const digits = item.value.replace(/[^\d+]/g, "").replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))); const href = /واتس/i.test(item.kind) && item.value.startsWith("http") ? item.value : `tel:${digits}`; return <a className="contact-item" href={href} key={`${item.kind}-${item.value}`}><span className="contact-icon">☎</span><span><small>{item.kind}</small><strong className="ltr">{item.value}</strong></span><em>↗</em></a>; })}</div> : <p className="muted empty-note">شمارهٔ تماس عمومی در صفحهٔ منبع ثبت نشده است.</p>}
            {otherContacts.length > 0 && <div className="other-contacts">{otherContacts.map(item => { const href = /ایمیل/i.test(item.kind) ? `mailto:${item.value}` : item.value.startsWith("http") ? item.value : undefined; return <div className="contact-row" key={`${item.kind}-${item.value}`}><span>{item.kind}</span>{href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{item.value}</a> : <strong>{item.value}</strong>}</div>; })}</div>}
          </section>
          <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">نشانی</span><h2>موقعیت واحد</h2></div></div><p className="location-text">{location || "شهر و استان در منبع ثبت نشده است."}</p>{mapUrl && <a className="map-link" href={mapUrl} target="_blank" rel="noreferrer">جست‌وجوی شرکت در نقشه ↗</a>}</section>
          <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">پیگیری اطلاعات</span><h2>منابع و راستی‌آزمایی</h2></div></div><a className="source-row" href={company.sourceUrl} target="_blank" rel="noreferrer"><span>صفحهٔ ویکی‌پلاست</span><strong>مشاهده ↗</strong></a>{company.lastVerifiedAt && <div className="contact-row"><span>آخرین بررسی</span><strong>{when(company.lastVerifiedAt)}</strong></div>}<div className="contact-row"><span>ثبت در سامانه</span><strong>{when(company.discoveredAt)}</strong></div><p className="verification-note">اطلاعات تماس و تولیدات از منبع عمومی شرکت نقل شده‌اند. موارد مربوط به مواد اولیه، هرجا قطعی نباشند، به‌عنوان پیشنهاد احتمالی نمایش داده می‌شوند.</p></section>
        </aside>
      </div>
    </div>
  );
}

function ResearchPage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [question, setQuestion] = useState("کدام گریدها این هفته بیشترین تغییر قیمت را داشته‌اند؟");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  async function refresh() {
    setRuns(await api("/api/sources/runs"));
    setReports(await api("/api/reports"));
    setSuggestions(await api("/api/sources/suggestions"));
  }
  useEffect(() => { refresh().catch(() => undefined); }, []);
  async function ask(event: FormEvent) {
    event.preventDefault();
    setAnswer(await api("/api/assistant", { method: "POST", body: JSON.stringify({ question }) }));
  }
  return (
    <div className="page">
      <h1>بینش</h1>
      <p className="muted">پاسخ دستیار فقط از عدد و شرکتی می‌آید که در پایگاه ذخیره شده است.</p>
      <form className="card stack" onSubmit={ask}>
        <textarea value={question} onChange={e => setQuestion(e.target.value)} rows={3} />
        <button className="primary">پرسش از داده‌های ذخیره‌شده</button>
        {answer && <div><p>{answer.answerFa}</p><p className="muted">{answer.analysisFa}</p>{answer.companies.map(item => <p key={item.id}><Link to={`/customers/${item.id}`}>{item.name}</Link></p>)}</div>}
      </form>
      <div className="card"><h2>گزارش‌ها</h2>{reports.map(item => <article key={item.id}><h3>{item.periodFa} · {when(item.createdAt)}</h3><pre>{item.factsFa}</pre><p className="muted">{item.analysisFa}</p></article>)}{reports.length === 0 && <p className="muted">هنوز گزارشی ساخته نشده است.</p>}</div>
      <div className="card"><h2>تاریخچه جمع‌آوری</h2><table><tbody>{runs.map(item => <tr key={item.id}><td>{item.jobName}</td><td>{item.sourceName}</td><td>{item.itemsExtracted}</td><td>{item.errorFa || "بدون خطا"}</td><td>{when(item.startedAt)}</td></tr>)}</tbody></table></div>
      <div className="card"><h2>منابع پیشنهادی</h2>{suggestions.filter(item => item.status === 1).map(item => <p key={item.id}>{item.name} — {item.reasonFa}</p>)}{suggestions.length === 0 && <p className="muted">پیشنهاد تازه‌ای ثبت نشده است.</p>}</div>
    </div>
  );
}

function AutomationPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [message, setMessage] = useState("");
  const [rules, setRules] = useState<{ id: string; polymerCode?: string; gradeCode?: string; marketFa: string; percentThreshold: number }[]>([]);
  const [pending, setPending] = useState<Price[]>([]);
  async function refresh() {
    setSources(await api<Source[]>("/api/sources"));
    setRules(await api<{ id: string; polymerCode?: string; gradeCode?: string; marketFa: string; percentThreshold: number }[]>("/api/alerts/rules"));
    setPending(await api<Price[]>("/api/review/prices").catch(() => [] as Price[]));
  }
  useEffect(() => { refresh().catch(error => setMessage(error.message)); }, []);
  async function run(name: string) {
    setMessage("در حال اجرا…");
    const result = await api<{ message: string }>(`/api/jobs/${name}`, { method: "POST" });
    setMessage(result.message);
    await refresh();
  }
  async function addRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await api("/api/alerts/rules", { method: "POST", body: JSON.stringify({ polymerCode: data.get("polymer"), gradeCode: data.get("grade"), marketType: Number(data.get("market")), percentThreshold: Number(data.get("threshold")), isEnabled: true }) });
    await refresh();
  }
  async function review(id: string, action: "accept" | "reject") {
    await api(`/api/review/prices/${id}/${action}`, { method: "POST" });
    await refresh();
  }
  return (
    <div className="page">
      <h1>بستر</h1>
      <p className="muted">جمع‌آوری، بازبینی و هشدار. منبع تازه تا وقتی خودتان روشن نکنید خاموش می‌ماند.</p>
      <WorkProgress />
      {message && <p>{message}</p>}
      <div className="row">
        <button className="primary" onClick={() => run("indicators")}>نرخ ارز و نفت</button>
        <button className="primary" onClick={() => run("prices")}>قیمت پلیمر</button>
        <button className="ghost" onClick={() => run("news")}>اخبار</button>
        <button className="ghost" onClick={() => run("companies")}>کشف شرکت</button>
        <button className="ghost" onClick={() => run("qualify")}>امتیاز سرنخ</button>
        <button className="ghost" onClick={() => run("verify")}>بازبینی پرونده‌ها</button>
        <button className="ghost" onClick={() => run("report-daily")}>گزارش روزانه</button>
        <button className="ghost" onClick={() => run("report-weekly")}>گزارش هفتگی</button>
      </div>
      <div className="card"><h2>منابع</h2><table><tbody>{sources.map(item => <tr key={item.id}><td>{item.name}</td><td>{item.marketFa}</td><td>{item.isEnabled ? "فعال" : "غیرفعال"}</td><td>هر {item.minIntervalMinutes} دقیقه، فاصله درخواست {item.rateLimitSeconds} ثانیه</td><td className="error">{item.lastError}</td></tr>)}</tbody></table><p className="muted">دامنه تازه‌پیشنهادشده تا فعال‌سازی شما جمع‌آوری نمی‌شود. تابلوی زمان‌بندی فقط برای مدیر، از مسیر /hangfire، در دسترس است.</p></div>
      <form className="card row" onSubmit={addRule}>
        <h2>هشدار قیمت</h2>
        <input name="polymer" placeholder="کد پلیمر" />
        <input name="grade" placeholder="گرید" />
        <select name="market">{markets.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        <input name="threshold" type="number" min="1" defaultValue="5" />
        <button className="primary">ثبت آستانه</button>
        <div>{rules.map(rule => <span className="badge" key={rule.id}>{rule.polymerCode || rule.gradeCode || "همه"} · {rule.marketFa} · {rule.percentThreshold}٪</span>)}</div>
      </form>
      <div className="card"><h2>بازبینی قیمت‌های نامطمئن</h2>{pending.map(row => <p key={row.id}>{row.gradeName} {money(row.amount)} — {row.reasonFa} <button className="ghost" onClick={() => review(row.id, "accept")}>تأیید</button> <button className="warn" onClick={() => review(row.id, "reject")}>رد</button></p>)}{pending.length === 0 && <p className="muted">ردیفی در صف بازبینی نیست.</p>}</div>
    </div>
  );
}

