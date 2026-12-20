import "./globals.css";
import { ThemeProvider } from "../providers/theme-provider";

export { metadata, viewport } from "../components/metaData/metadata";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}