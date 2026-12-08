import CountryMap from "./CountryMap";

interface CountryStat {
  code: string;
  name: string;
  flagUrl?: string;
  customers: number;
}

const COUNTRY_DATA: CountryStat[] = [
  { code: "US", name: "United States", flagUrl: "/images/country/country-01.svg", customers: 2379 },
  { code: "BD", name: "Bangladesh",     flagUrl: "/images/country/country-02.svg", customers: 1876 },
  { code: "FR", name: "France",         flagUrl: "/images/country/country-03.svg", customers: 589 },
  { code: "GB", name: "United Kingdom", flagUrl: "/images/country/country-04.svg", customers: 312 },
  { code: "IN", name: "India",          flagUrl: "/images/country/country-05.svg", customers: 201 },
];

const total = COUNTRY_DATA.reduce((s, c) => s + c.customers, 0);
const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0);

const barColor = (index: number) =>
  index === 0
    ? "bg-orange-500"
    : index === 1
    ? "bg-violet-500"
    : index === 2
    ? "bg-blue-500"
    : "bg-slate-400 dark:bg-slate-500";

const flagEmoji = (code: string) =>
  code
    .toUpperCase()
    .replace(/./g, (c) =>
      String.fromCodePoint(127397 + c.charCodeAt(0))
    );

const CountryRow: React.FC<{
  stat: CountryStat;
  index: number;
}> = ({ stat, index }) => {
  const percent = pct(stat.customers);
  const color = barColor(index);

  return (
    <li className="flex items-center gap-3">
      <div className="flex h-9 w-9 flex-none items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        {stat.flagUrl ? (
          <img
            src={stat.flagUrl}
            alt={stat.name}
            className="h-5 w-5 object-cover"
            onError={(e) => {
              const img = e.currentTarget;
              img.style.display = "none";
              const sibling = img.nextElementSibling as HTMLElement | null;
              if (sibling) sibling.style.display = "inline";
            }}
          />
        ) : null}
        <span style={{ display: stat.flagUrl ? "none" : "inline" }} aria-hidden="true">
          {flagEmoji(stat.code)}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
            {stat.name}
          </p>
          <p className="flex-none text-xs font-semibold text-slate-700 dark:text-slate-200">
            {percent.toFixed(1)}%
          </p>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {stat.customers.toLocaleString()} customers
        </p>
      </div>

      <div className="hidden w-20 flex-none sm:block">
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full ${color} transition-all duration-500`}
            style={{ width: `${Math.max(percent, 2)}%` }}
          />
        </div>
      </div>
    </li>
  );
};

export default function DemographicCard() {
  const top = COUNTRY_DATA[0];
  const topPercent = pct(top.customers);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Customers by Country
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Based on shipping addresses
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-700 ring-1 ring-inset ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30">
          {total.toLocaleString()} total
        </span>
      </div>

      {/* Top country hero */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-gradient-to-br from-orange-50 to-rose-50 p-4 dark:border-slate-800 dark:from-orange-500/5 dark:to-rose-500/5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 flex-none items-center justify-center overflow-hidden rounded-full bg-white text-2xl shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            {top.flagUrl ? (
              <img
                src={top.flagUrl}
                alt={top.name}
                className="h-6 w-6 object-cover"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.style.display = "none";
                  const sibling = img.nextElementSibling as HTMLElement | null;
                  if (sibling) sibling.style.display = "inline";
                }}
              />
            ) : null}
            <span style={{ display: top.flagUrl ? "none" : "inline" }} aria-hidden="true">
              {flagEmoji(top.code)}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top market
            </p>
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {top.name}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-tight text-orange-600 dark:text-orange-400">
            {topPercent.toFixed(1)}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {top.customers.toLocaleString()} customers
          </p>
        </div>
      </div>

      {/* 
        THE FIX: 
        Ager original width/height absolute pixel value gulo ekhane abar back kora holo,
        jate kore map ta thik ager moto perfectly fit hoy.
      */}
      <div className="flex items-center justify-center overflow-hidden border border-slate-200 rounded-2xl dark:border-slate-800 my-6 px-4 py-6 sm:px-6">
        <div
          id="mapOne"
          className="mapOne map-btn -mx-4 -my-6 h-[212px] w-[252px] 2xsm:w-[307px] xsm:w-[358px] sm:-mx-6 md:w-[668px] lg:w-[634px] xl:w-[393px] 2xl:w-[554px]"
        >
          <CountryMap />
        </div>
      </div>

      {/* Country list */}
      <ul className="space-y-3">
        {COUNTRY_DATA.map((stat, i) => (
          <CountryRow key={stat.code} stat={stat} index={i} />
        ))}
      </ul>
    </div>
  );
}