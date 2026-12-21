import "./globals.css";
import { ThemeProvider } from "../providers/theme-provider";
import { StorefrontThemeProvider } from "@/components/shared/StorefrontThemeProvider";

export { metadata, viewport } from "../components/metaData/metadata";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <StorefrontThemeProvider>{children}</StorefrontThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}