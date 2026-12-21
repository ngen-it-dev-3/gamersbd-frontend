export type StorefrontRoute =
  | "/gaming"
  | "/sports"
  | "/kids-zone"
  | "/fitness";

export interface StorefrontTheme {
  route: StorefrontRoute | "/";
  label: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  headerSurface: string;
  headerText: string;
  headerBorder: string;
  headerLogo: "light" | "dark";
  topBarSurface: string;
  topBarText: string;
  pageSurface: string;
  pageText: string;
  mutedText: string;
  cardSurface: string;
  panelSurface: string;
  heroStart: string;
  heroEnd: string;
  footerSurface: string;
  footerText: string;
  footerMuted: string;
  footerBorder: string;
}

const defaultTheme: StorefrontTheme = {
  route: "/",
  label: "Store",
  accent: "#e87831",
  accentStrong: "#c75b1d",
  accentSoft: "#fff0e6",
  headerSurface: "#191919",
  headerText: "#f8fafc",
  headerBorder: "#343434",
  headerLogo: "light",
  topBarSurface: "#2a2a2a",
  topBarText: "#f3f4f6",
  pageSurface: "#111827",
  pageText: "#f8fafc",
  mutedText: "#9ca3af",
  cardSurface: "#1f2937",
  panelSurface: "#172033",
  heroStart: "#241a36",
  heroEnd: "#111827",
  footerSurface: "#1f1f1f",
  footerText: "#f8fafc",
  footerMuted: "#9ca3af",
  footerBorder: "#373737",
};

export const storefrontThemes: Record<StorefrontRoute, StorefrontTheme> = {
  "/gaming": {
    route: "/gaming",
    label: "Gaming",
    accent: "#b69cff",
    accentStrong: "#8b5cf6",
    accentSoft: "#2d2450",
    headerSurface: "#100d19",
    headerText: "#f8f6ff",
    headerBorder: "#342a4c",
    headerLogo: "light",
    topBarSurface: "#191425",
    topBarText: "#eee9ff",
    pageSurface: "#0b0a12",
    pageText: "#f8f7ff",
    mutedText: "#aaa5bb",
    cardSurface: "#171420",
    panelSurface: "#191526",
    heroStart: "#3d2671",
    heroEnd: "#10101c",
    footerSurface: "#100d19",
    footerText: "#f8f6ff",
    footerMuted: "#aaa5bb",
    footerBorder: "#342a4c",
  },
  "/sports": {
    route: "/sports",
    label: "Sports",
    accent: "#17854f",
    accentStrong: "#116a3e",
    accentSoft: "#dcefe1",
    headerSurface: "#103b2b",
    headerText: "#f4fff7",
    headerBorder: "#286147",
    headerLogo: "light",
    topBarSurface: "#0c3023",
    topBarText: "#e4f5e9",
    pageSurface: "#f4f8f3",
    pageText: "#18291f",
    mutedText: "#64746a",
    cardSurface: "#ffffff",
    panelSurface: "#eaf2eb",
    heroStart: "#176343",
    heroEnd: "#0b3024",
    footerSurface: "#103b2b",
    footerText: "#f4fff7",
    footerMuted: "#bed7c5",
    footerBorder: "#286147",
  },
  "/kids-zone": {
    route: "/kids-zone",
    label: "Kids Zone",
    accent: "#e36b3f",
    accentStrong: "#be4b29",
    accentSoft: "#ffe8d9",
    headerSurface: "#fff7eb",
    headerText: "#32271f",
    headerBorder: "#f0dfc8",
    headerLogo: "dark",
    topBarSurface: "#f5ead9",
    topBarText: "#493b30",
    pageSurface: "#fffaf2",
    pageText: "#33271f",
    mutedText: "#77695e",
    cardSurface: "#ffffff",
    panelSurface: "#fff0df",
    heroStart: "#ffbd83",
    heroEnd: "#ffe4c8",
    footerSurface: "#f7ead8",
    footerText: "#33271f",
    footerMuted: "#756456",
    footerBorder: "#e7d3b8",
  },
  "/fitness": {
    route: "/fitness",
    label: "Fitness",
    accent: "#c1ec55",
    accentStrong: "#8cb72c",
    accentSoft: "#2c3822",
    headerSurface: "#121811",
    headerText: "#f6f9f2",
    headerBorder: "#34432d",
    headerLogo: "light",
    topBarSurface: "#1b2418",
    topBarText: "#e7f0df",
    pageSurface: "#10150f",
    pageText: "#f5f8f2",
    mutedText: "#a6b09e",
    cardSurface: "#1a2118",
    panelSurface: "#20291d",
    heroStart: "#394d28",
    heroEnd: "#121811",
    footerSurface: "#121811",
    footerText: "#f6f9f2",
    footerMuted: "#a6b09e",
    footerBorder: "#34432d",
  },
};

function blendHexColors(first: string, second: string, amount: number): string {
  const firstValue = first.slice(1);
  const secondValue = second.slice(1);
  const channels = [0, 2, 4].map((offset) => {
    const firstChannel = Number.parseInt(firstValue.slice(offset, offset + 2), 16);
    const secondChannel = Number.parseInt(secondValue.slice(offset, offset + 2), 16);
    return Math.round(firstChannel + (secondChannel - firstChannel) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

export function getStorefrontModePalette(
  theme: StorefrontTheme,
  isDark: boolean,
) {
  const accent = theme.accent;
  const headerSurface = isDark
    ? blendHexColors("#111318", accent, 0.32)
    : blendHexColors("#ffffff", accent, 0.1);
  const topBarSurface = isDark
    ? blendHexColors("#09090b", accent, 0.4)
    : blendHexColors("#ffffff", accent, 0.22);
  const footerSurface = isDark
    ? blendHexColors("#111318", accent, 0.3)
    : blendHexColors("#ffffff", accent, 0.18);
  const luminance = (color: string) => {
    const channels = [1, 3, 5].map((offset) => {
      const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return (
      channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
    );
  };
  const contrastRatio = (first: string, second: string) => {
    const [lighter, darker] = [luminance(first), luminance(second)].sort(
      (a, b) => b - a,
    );
    return (lighter + 0.05) / (darker + 0.05);
  };
  const textColor = (background: string) =>
    luminance(background) > 0.179 ? "#111827" : "#f9fafb";
  const surfaces = [headerSurface, topBarSurface, footerSurface];
  const accentText = Array.from({ length: 21 }, (_, step) =>
    blendHexColors(accent, isDark ? "#ffffff" : "#111827", step / 20),
  ).find((candidate) =>
    surfaces.every((surface) => contrastRatio(candidate, surface) >= 4.5),
  ) || (isDark ? "#ffffff" : "#111827");

  return {
    headerSurface,
    headerText: textColor(headerSurface),
    accentText,
    headerBorder: blendHexColors(headerSurface, accent, 0.45),
    topBarSurface,
    topBarText: textColor(topBarSurface),
    footerSurface,
    footerText: textColor(footerSurface),
    footerMuted: isDark ? "#d1d5db" : "#374151",
    footerBorder: blendHexColors(footerSurface, accent, 0.45),
  };
}

export function getCategoryLandingTheme(
  route: StorefrontRoute,
  baseColor?: string,
  isDark?: boolean,
): StorefrontTheme {
  const configuredTheme = storefrontThemes[route];
  const theme =
    baseColor && /^#[0-9a-f]{6}$/i.test(baseColor)
      ? {
          ...configuredTheme,
          accent: baseColor,
          accentStrong: blendHexColors(baseColor, "#000000", 0.18),
          accentSoft: blendHexColors(configuredTheme.accentSoft, baseColor, 0.3),
          cardSurface: blendHexColors(configuredTheme.cardSurface, baseColor, 0.06),
          panelSurface: blendHexColors(configuredTheme.panelSurface, baseColor, 0.12),
          pageSurface: blendHexColors(configuredTheme.pageSurface, baseColor, 0.04),
          heroStart: baseColor,
          heroEnd: blendHexColors(configuredTheme.heroEnd, baseColor, 0.45),
        }
      : configuredTheme;

  if (isDark === undefined) return theme;

  const modePalette = getStorefrontModePalette(theme, isDark);
  const accentStrong = isDark
    ? theme.accentStrong
    : blendHexColors(modePalette.accentText, "#000000", 0.12);
  const heroStart = blendHexColors(accentStrong, "#000000", 0.32);

  return {
    ...theme,
    accentStrong,
    accentSoft: isDark
      ? blendHexColors("#111827", theme.accent, 0.18)
      : blendHexColors("#ffffff", theme.accent, 0.1),
    pageSurface: isDark
      ? blendHexColors("#0b0f14", theme.accent, 0.025)
      : blendHexColors("#f8fafc", theme.accent, 0.02),
    pageText: isDark ? "#f9fafb" : "#111827",
    mutedText: isDark ? "#cbd5e1" : "#475569",
    cardSurface: isDark
      ? blendHexColors("#151922", theme.accent, 0.05)
      : "#ffffff",
    panelSurface: isDark
      ? blendHexColors("#10151d", theme.accent, 0.08)
      : blendHexColors("#ffffff", theme.accent, 0.05),
    heroStart,
    heroEnd: blendHexColors(heroStart, "#111827", 0.55),
  };
}

export function getStorefrontTheme(pathname: string): StorefrontTheme {
  const theme = Object.values(storefrontThemes).find(
    ({ route }) => pathname === route || pathname.startsWith(`${route}/`),
  );
  return theme || defaultTheme;
}
