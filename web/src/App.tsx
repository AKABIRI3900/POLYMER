import { useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, Route, Routes, useParams } from "react-router-dom";
import { money, when } from "./format";
import companyDirectory from "./data/companies.json";
import shamsabadCompanies from "./data/shamsabad-injection-companies.json";

type ShamsabadCompany = { id: string; name: string; activity: string; address: string; phone: string; website: string; sourceUrl: string; evidenceUrl: string; productsUrl: string; phoneUrl: string; materials: string; contactState: string; confidence: string };
const shamsabadDirectory = shamsabadCompanies as ShamsabadCompany[];

type Company = { id: string; name: string; industry?: string; city?: string; province?: string; website?: string; phone?: string; siteGrade?: string; websiteSummary?: string; score?: number; priorityFa?: string; activity?: string; productsFa?: string; processesFa?: string; ppInjectionEvidenceFa?: string; ppEvidenceUrl?: string; capacityText?: string; verificationFa?: string; lastVerifiedAt?: string; discoveredAt?: string; sourceUrl: string; sourceLabel?: string; injectionWork?: boolean; breakdownFa?: string; contacts: { kind: string; value: string; sourceUrl: string }[]; products: string[]; processes: string[]; materials: { polymerCode: string; polymerNameFa: string; processFa: string; rationaleFa: string; evidenceFa: string; evidenceKind: number; evidenceUrl?: string; gradeHint?: string; confidence?: number }[] };
const localCompanies = companyDirectory as unknown as Company[];

export function App() {
  return (
    <div className="app">
      <header className="topnav">
        <Link className="brand" to="/">صنایع و واحدهای تولیدی</Link>
        <nav>
          <NavLink to="/" end>صنایع</NavLink>
          <NavLink to="/groups/injection-wikiplast">تزریقی‌های ویکی‌پلاست</NavLink>
          <NavLink to="/groups/injection-web">تزریقی‌های اینترنت</NavLink>
          <NavLink to="/groups/shamsabad-injection">تزریق‌کارهای شمس‌آباد</NavLink>
          <NavLink to="/leads">مشتریان احتمالی</NavLink>
          <NavLink to="/grades/a">تولیدی‌های گرید A</NavLink>
        </nav>
        <Link className="start" to="/customers">واحدهای تولیدی</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<IndustriesPage />} />
          <Route path="/industries/:slug" element={<IndustryPage />} />
          <Route path="/groups/injection-wikiplast" element={<InjectionDirectoryPage source="wikiplast" />} />
          <Route path="/groups/injection-web" element={<InjectionDirectoryPage source="web" />} />
          <Route path="/groups/shamsabad-injection" element={<ShamsabadInjectionPage />} />
          <Route path="/leads" element={<ProspectiveCustomersPage />} />
          <Route path="/grades/a" element={<GradeAPage />} />
          <Route path="/groups/pp-appliance" element={<PpAppliancePage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerPage />} />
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
  const rows = localCompanies;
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
        <div className="grid"><div className="card"><span className="muted">مصرف PP تأییدشده</span><div className="value">{money(confirmed.length)}</div></div><div className="card"><span className="muted">برآورد PP تزریقی</span><div className="value">{money(inferred.length)}</div></div><div className="card"><span className="muted">سازنده مرتبط؛ گرید تأییدنشده</span><div className="value">{money(candidates.length)}</div></div></div>
        <p className="muted">{money(matched.length)} واحد مرتبط. «برآورد» از مصرف تأییدشده جداست.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>تولیدات/فعالیت</th><th>فرایند</th><th>وضعیت PP تزریقی</th><th>تلفن</th><th>منبع</th></tr></thead>
          <tbody>{matched.map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.activity || row.websiteSummary || row.productsFa || "شرح محصول ثبت نشده"}</td><td>{row.processesFa || "تزریق از شرح فعالیت استنباط شده"}</td><td>{row.ppInjectionEvidenceFa || "مشتری بالقوه؛ مصرف PP تأیید نشده"}{row.ppEvidenceUrl && <> · <a href={row.ppEvidenceUrl}>شاهد</a></>}</td><td className="ltr">{row.phone || "—"}</td><td><a href={row.sourceUrl}>{row.sourceLabel || "منبع شرکت"}</a>{row.website ? <> · <a href={row.website}>سایت شرکت</a></> : null}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && <p>در داده‌های فعلی واحدی با شاهد کافی برای این گروه ثبت نشده است.</p>}
        <section className="card"><h2>کاربرد صنعتی PP تزریقی</h2><p>منابع فنی کاربردهایی مانند قطعات ماشین لباسشویی، یخچال، ظرفشویی و لوازم کوچک را ذکر می‌کنند. این اطلاعات برای شناسایی مشتری بالقوه است و مصرف هر شرکت را ثابت نمی‌کند.</p><a href="https://www.scgchemicals.com/en/products-services/scg-solutions/consumer-products/home-appliances" target="_blank" rel="noreferrer">راهکار لوازم خانگی SCGC</a> · <a href="https://www.borealisgroup.com/storage/Datasheets/HB601WG-PDS-REG_WORLD-EN-V11-PDS-WORLD-25018-PDS_HB601WG_11_17012023.pdf" target="_blank" rel="noreferrer">برگه فنی Borealis PP HB601WG</a> · <a href="https://www.sabic.com/en/products/polymers/polypropylene-pp/sabic-ppcompound" target="_blank" rel="noreferrer">کامپاند PP سابیک</a></section>
      </div>
    </div>
  );
}

function InjectionDirectoryPage({ source }: { source: "wikiplast" | "web" }) {
  const wikiOnly = source === "wikiplast";
  const matched = localCompanies.filter(row => row.injectionWork && (!wikiOnly || row.sourceLabel === "ویکی‌پلاست"));
  const title = wikiOnly ? "تزریق‌کارهای ویکی‌پلاست" : "همه تزریق‌کارهای پیدا‌شده در اینترنت";
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>{title}</h1>
        <p>{wikiOnly ? "واحدهایی که در صفحه‌های ویکی‌پلاست، تزریق پلاستیک یا تولید قطعات تزریقی برایشان ثبت شده است." : "فهرست تجمیعیِ تولیدکنندگان و خدمات‌دهندگان تزریق از ویکی‌پلاست و وب‌سایت‌های رسمی شرکت‌ها؛ منبع هر پرونده کنار همان شرکت مشخص است."}</p>
      </section>
      <div className="page">
        <div className="grid"><div className="card"><span className="muted">واحدهای این فهرست</span><div className="value">{money(matched.length)}</div></div><div className="card"><span className="muted">دارای تلفن عمومی</span><div className="value">{money(matched.filter(row => row.phone || row.contacts.some(contact => /تلفن|موبایل/.test(contact.kind))).length)}</div></div><div className="card"><span className="muted">شاهد تزریق</span><div className="value">ثبت‌شده در منبع</div></div></div>
        <p className="muted">فقط واحدهایی نمایش داده می‌شوند که منبعشان فرایند تزریق یا تولید قطعه تزریقی را ذکر کرده باشد؛ تأمین‌کنندهٔ مواد و سازندهٔ دستگاه به‌تنهایی در این فهرست نیست.</p>
        <table>
          <thead><tr><th>شرکت</th><th>تولیدات و خدمات تزریق</th><th>محصولات</th><th>شهر/استان</th><th>تلفن</th><th>منبع شاهد</th></tr></thead>
          <tbody>{matched.map(row => <tr key={row.id}>
            <td><Link to={`/customers/${row.id}`}>{row.name}</Link>{row.siteGrade === "A" && <div><span className="badge ok">سایت گرید A</span></div>}</td>
            <td>{row.activity || row.websiteSummary || row.processesFa || "تزریق پلاستیک در منبع ذکر شده است."}</td>
            <td>{row.productsFa || row.products.join("، ") || "در منبع شرح داده نشده"}</td>
            <td>{[row.city, row.province].filter(Boolean).join("، ") || "در منبع ذکر نشده"}</td>
            <td className="ltr">{row.phone || row.contacts.find(contact => /تلفن|موبایل/.test(contact.kind))?.value || "در منبع نیست"}</td>
            <td><a href={row.sourceUrl} target="_blank" rel="noreferrer">{row.sourceLabel || "مشاهده منبع"} ↗</a>{row.website && <div><a href={row.website} target="_blank" rel="noreferrer">سایت شرکت ↗</a></div>}</td>
          </tr>)}</tbody>
        </table>
        {matched.length === 0 && <p>در داده‌های فعلی واحد واجد شاهد ثبت نشده است.</p>}
      </div>
    </div>
  );
}

function GradeAPage() {
  const rows = localCompanies;
  const matched = rows.filter(row => row.siteGrade === "A");
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>تولیدی‌های گرید A</h1>
        <p>سایت باید منو، چند صفحه داخلی و شرح محصول قابل خواندن داشته باشد. متن زیر از خود سایت است.</p>
      </section>
      <div className="page">
        <p className="muted">{money(matched.length)} واحد در این دسته است.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>شرح محصولات از سایت</th><th>وب‌سایت</th></tr></thead>
          <tbody>{matched.map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.websiteSummary || row.activity || "—"}</td><td>{row.website ? <a href={row.website}>{row.website}</a> : "—"}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && <p>در داده‌های فعلی سایتی با این معیار ثبت نشده است.</p>}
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
        <div className="kicker">راهنمای صنایع پلیمری</div>
        <h1>صنایع</h1>
        <p>دوازده صنعت با شرح تولیدات و نوع محصول؛ فهرست شرکت‌ها همراه خود سایت بارگذاری می‌شود.</p>
      </section>
      <p className="lede">فهرست تولیدی‌ها، دسته‌بندی‌ها، راه‌های تماس و شرح محصولات در داده‌های همراه فرانت‌اند قرار دارد و برای نمایش به دریافت اینترنتی نیاز ندارد. اطلاعات مواد اولیهٔ احتمالی از مصرف تأییدشده جدا نشان داده می‌شود.</p>
      <Link className="grade-band" to="/grades/a">
        <span>گرید A</span>
        <div>
          <h2>تولیدی‌های گرید A</h2>
          <p>سایت باز، منو و صفحه محصول دارد و متنش از خود سایت نقل شده است. واحدی که در ویکی‌پلاست نیست، اگر سایتش همین شکل باشد، در همین دسته می‌آید.</p>
        </div>
        <em>مشاهده دسته</em>
      </Link>
      <Link className="grade-band" to="/groups/injection-wikiplast">
        <span>ویکی</span>
        <div><h2>تزریق‌کارهای ویکی‌پلاست</h2><p>فهرست جداگانهٔ واحدهایی که فرایند تزریق یا تولید قطعه تزریقی در صفحه ویکی‌پلاست‌شان ذکر شده است.</p></div>
        <em>مشاهده فهرست</em>
      </Link>
      <Link className="grade-band" to="/groups/injection-web">
        <span>وب</span>
        <div><h2>همه تزریق‌کارهای پیدا‌شده در اینترنت</h2><p>فهرست تجمیعی از ویکی‌پلاست و وب‌سایت رسمی تولیدکننده‌ها؛ برای هر واحد، منبع و اطلاعات تماس عمومی نمایش داده می‌شود.</p></div>
        <em>مشاهده فهرست</em>
      </Link>
      <Link className="grade-band" to="/groups/shamsabad-injection">
        <span>شمس‌آباد</span>
        <div><h2>تزریق‌کارهای شهرک صنعتی شمس‌آباد</h2><p>فهرست واحدهای دارای نشانی و شاهد عمومی از فرایند تزریق؛ منبع و وضعیت هر مورد مشخص است.</p></div>
        <em>مشاهده فهرست</em>
      </Link>
      <Link className="grade-band" to="/leads">
        <span>فروش</span>
        <div><h2>مشتریان احتمالی</h2><p>ری پلاستیک و تولیدکنندگان تزریق‌کار در فهرست سرنخ‌های فروش؛ مواد احتمالی از مصرف قطعی جدا شده‌اند.</p></div>
        <em>مشاهده سرنخ‌ها</em>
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

function ShamsabadInjectionPage() {
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>تزریق‌کارهای شهرک صنعتی شمس‌آباد</h1>
        <p>{money(shamsabadDirectory.length)} واحدی که منابع عمومی برایشان هم محل کارخانه در شمس‌آباد و هم محصول یا فرایند مرتبط با تزریق را ثبت کرده‌اند.</p>
      </section>
      <div className="page">
        <p className="muted">این فهرست از صفحات رسمی شرکت‌ها و فهرست‌های عمومی کسب‌وکار تهیه شده است. درج نام به معنی تأیید فعالیت روز یا خرید مواد نیست؛ نشانی و شماره‌ها پیش از مراجعه یا تماس فروش دوباره بررسی شوند.</p>
        <div className="table-wrap"><table>
          <thead><tr><th>واحد تولیدی</th><th>محصولات و فعالیت</th><th>نشانی کارخانه</th><th>تلفن عمومی</th><th>مواد برای ارزیابی</th><th>شواهد</th></tr></thead>
          <tbody>{shamsabadDirectory.map(row => <tr key={row.id}>
            <td><strong>{row.name}</strong>{row.id === "rey-plastic-shamsabad" && <div><span className="badge ok">تماس انجام‌شده</span></div>}</td>
            <td>{row.activity}</td><td>{row.address}</td>
            <td className="ltr">{row.phoneUrl ? <a href={row.phoneUrl} target="_blank" rel="noreferrer">{row.phone}</a> : row.phone}</td>
            <td>{row.materials}</td>
            <td><a href={row.sourceUrl} target="_blank" rel="noreferrer">پرونده و نشانی ↗</a><div><a href={row.evidenceUrl} target="_blank" rel="noreferrer">شاهد تزریق ↗</a></div>{row.website && <div><a href={row.website} target="_blank" rel="noreferrer">وب‌سایت ↗</a></div>}<small className="muted">{row.confidence}</small></td>
          </tr>)}</tbody>
        </table></div>
      </div>
    </div>
  );
}

function ProspectiveCustomersPage() {
  return (
    <div>
      <section className="hero compact">
        <div className="kicker"><Link to="/">صنایع</Link></div>
        <h1>فهرست مشتریان احتمالی</h1>
        <p>سرنخ‌های فروش مواد پلیمری در میان واحدهای تزریق‌کار شمس‌آباد؛ تماس ثبت‌شده برای ری پلاستیک مشخص است.</p>
      </section>
      <div className="page">
        <div className="card"><h2>ری پلاستیک</h2><p>طبق اطلاعات کاربر، تماس تلفنی انجام شده است. نتیجهٔ مکالمه، شخص مخاطب، گرید مصرفی و حجم خرید هنوز ثبت نشده‌اند.</p><Link to="/groups/shamsabad-injection">مشاهدهٔ پرونده در فهرست شمس‌آباد ←</Link></div>
        <p className="muted">ماده‌های پیشنهادی صرفاً فرضیهٔ اولیه براساس نوع محصول‌اند و به‌عنوان مصرف تأییدشده نمایش داده نمی‌شوند.</p>
        <div className="table-wrap"><table>
          <thead><tr><th>شرکت</th><th>محصول/فرایند مستند</th><th>مواد احتمالی برای گفت‌وگوی فروش</th><th>تماس</th><th>منبع</th></tr></thead>
          <tbody>{shamsabadDirectory.map(row => <tr key={row.id}><td><strong>{row.name}</strong><div className="muted">{row.contactState}</div></td><td>{row.activity}</td><td>{row.materials}</td><td className="ltr">{row.phoneUrl ? <a href={row.phoneUrl} target="_blank" rel="noreferrer">{row.phone}</a> : row.phone}</td><td><a href={row.sourceUrl} target="_blank" rel="noreferrer">منبع شرکت ↗</a></td></tr>)}</tbody>
        </table></div>
      </div>
    </div>
  );
}

function IndustryPage() {
  const { slug } = useParams();
  const industry = industries.find(item => item.slug === slug);
  const rows = localCompanies;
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
        <p className="muted">{money(matched.length)} واحد با این صنعت هم‌خوان است؛ منبع هر شرکت در صفحهٔ پروندهٔ آن مشخص شده است.</p>
        <table>
          <thead><tr><th>واحد تولیدی</th><th>تولیدات</th><th>نوع محصول</th><th>تلفن</th><th>استان</th></tr></thead>
          <tbody>{matched.slice(0, 200).map(row => <tr key={row.id}><td><Link to={`/customers/${row.id}`}>{row.name}</Link></td><td>{row.activity || "هنوز از صفحه واحد خوانده نشده"}</td><td>{row.productsFa || row.industry || "—"}</td><td className="ltr">{row.phone || "در منبع نیست"}</td><td>{row.province || "—"}</td></tr>)}</tbody>
        </table>
        {matched.length === 0 && <p>برای این صنعت هنوز واحدی که منبع، کارش را صریح نوشته باشد ثبت نشده است.</p>}
      </div>
    </div>
  );
}

function WorkProgress() {
  const rows = localCompanies;
  const withActivity = rows.filter(row => row.activity).length;
  const groups = new Map<string, number>();
  for (const row of rows) {
    const name = row.industry || "بدون گروه";
    groups.set(name, (groups.get(name) || 0) + 1);
  }
  const ranked = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const ratio = rows.length === 0 ? 0 : Math.round((withActivity / rows.length) * 100);
  const stage = "فهرست شرکت‌ها، محصولات و راه‌های تماس از داده‌های همراه سایت نمایش داده می‌شود؛ این صفحه برای نمایش به API نیاز ندارد.";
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
      <p className="muted">نمایش محلی · {money(rows.length)} پرونده همراه فرانت‌اند</p>
      {ranked.length > 0 && <table><thead><tr><th>گروه محصول</th><th>تعداد</th></tr></thead><tbody>{ranked.map(([name, count]) => <tr key={name}><td>{name}</td><td>{money(count)}</td></tr>)}</tbody></table>}
    </div>
  );
}

function CustomersPage() {
  const [search, setSearch] = useState("");
  const [province, setProvince] = useState("");
  const [polymer, setPolymer] = useState("");
  const rows = localCompanies.filter(row => {
    const text = `${row.name} ${row.industry || ""} ${row.activity || ""} ${row.productsFa || ""} ${row.processesFa || ""}`.toLocaleLowerCase("fa");
    return (!search || text.includes(search.trim().toLocaleLowerCase("fa")))
      && (!province || (row.province || "").includes(province.trim()))
      && (!polymer || row.materials.some(item => item.polymerCode.toLocaleLowerCase() === polymer.trim().toLocaleLowerCase()) || text.includes(polymer.trim().toLocaleLowerCase("fa")));
  });
  function load(event?: FormEvent) { event?.preventDefault(); }
  function download() {
    const fields = ["name", "industry", "activity", "productsFa", "processesFa", "city", "province", "website", "phone", "sourceUrl"] as const;
    const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [fields.map(quote).join(","), ...rows.map(row => fields.map(field => quote(row[field] || (field === "productsFa" ? row.products.join("، ") : field === "processesFa" ? row.processes.join("، ") : ""))).join(","))].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "واحدهای-تولیدی.csv";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="page">
      <div className="top"><div><h1>واحدهای تولیدی</h1><p className="muted">{money(localCompanies.length)} پروندهٔ ثبت‌شده در داده‌های همراه سایت. برآورد مصرف از مصرف تأییدشده جداست.</p></div><button className="ghost" onClick={download}>خروجی CSV</button></div>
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
  const company = localCompanies.find(row => row.id === id) || null;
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
        <div className="profile-actions">{company.website && <a className="profile-action primary-action" href={company.website} target="_blank" rel="noreferrer">وب‌سایت رسمی ↗</a>}<a className="profile-action" href={company.sourceUrl} target="_blank" rel="noreferrer">مشاهده منبع ↗</a></div>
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
          <section className="card profile-section"><div className="section-heading"><div><span className="section-kicker">پیگیری اطلاعات</span><h2>منابع و راستی‌آزمایی</h2></div></div><a className="source-row" href={company.sourceUrl} target="_blank" rel="noreferrer"><span>{company.sourceLabel || "ویکی‌پلاست"}</span><strong>مشاهده ↗</strong></a>{company.lastVerifiedAt && <div className="contact-row"><span>آخرین بررسی</span><strong>{when(company.lastVerifiedAt)}</strong></div>}{company.discoveredAt && <div className="contact-row"><span>ثبت در سامانه</span><strong>{when(company.discoveredAt)}</strong></div>}<p className="verification-note">شرح تولیدات و راه تماس از منبع عمومی پیوندشده خوانده شده‌اند. پیشنهادهای مواد اولیه تا زمان تأیید شرکت، قطعی محسوب نمی‌شوند.</p></section>
        </aside>
      </div>
    </div>
  );
}

