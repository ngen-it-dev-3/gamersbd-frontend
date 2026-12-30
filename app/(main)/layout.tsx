import { Geist, Inter, Lato } from "next/font/google";
import Header from "../../components/shared/Header";
import { BackToTopButton } from "../../components/Extension/BackToTopButton";
import { AIChatBot } from "../../components/Extension/AIChatBot";
// import { ProductNotificationToast } from "../../components/Extension/ProductNotificationToast";
import Footer from "../../components/shared/footer/Footer";
import { UserAuthProvider } from "../contexts/UserAuthContext";
import { CartProvider } from "../contexts/CartContext";
import { WishlistProvider } from "../contexts/WishlistContext";
import { OrderProvider } from "../contexts/OrderContext";
import { CurrencyProvider } from "../contact/CurrencyContext";
import { LanguageProvider } from "../contexts/languageProvider";
import { Toaster } from "react-hot-toast";
import TrackingConsentManager from "../../components/shared/TrackingConsentManager";
import MaintenanceModeGate from "../../components/shared/MaintenanceModeGate";
import { PublicSiteSettingsProvider } from "../contexts/PublicSiteSettingsProvider";
import GoogleTranslator from "@/components/ui/GoogleTranslator";
import MarketingAutomationDrawer from "@/components/shared/MarketingAutomationDrawer";
import HomeRecommendationToast from "@/components/HomePage/HomeRecommendationToast";
import TrackingPageView from "@/components/shared/TrackingPageView";
import { GoogleIdentitySignIn } from "@/components/shared/GoogleIdentitySignIn";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const lato = Lato({
  weight: ["100", "300", "400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-lato",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      id="storefront-root"
      className={`${geist.variable} ${lato.variable} ${inter.variable} min-h-screen`}
    >
      <UserAuthProvider>
        <CartProvider>
          <WishlistProvider>
            <OrderProvider>
              <CurrencyProvider>
                <LanguageProvider>
                  <PublicSiteSettingsProvider>
                    <MaintenanceModeGate>
                      <Header />
                      <GoogleIdentitySignIn />
                      <TrackingPageView />
                      <MarketingAutomationDrawer />
                      {children}
                      <BackToTopButton />
                      <HomeRecommendationToast />
                      <AIChatBot
                        position="bottom-right"
                        welcomeMessage="Hello! I'm your gaming assistant. Ask me anything about our products, deals, or gaming recommendations!"
                        suggestions={[
                          "What are the best gaming mice?",
                          "Show me mechanical keyboards",
                          "Any ongoing discounts?",
                          "Compare gaming monitors",
                          "What's your return policy?",
                          "Recommend a budget gaming headset",
                        ]}
                      />
                      <GoogleTranslator />
                      <Footer />
                      {/* <ProductNotificationToast /> */}
                      <TrackingConsentManager />
                      <Toaster
                        position="bottom-right"
                        toastOptions={{
                          style: {
                            background: "#2A2A2A",
                            color: "#fff",
                            border: "1px solid #3f3f46",
                            borderRadius: "12px",
                          },
                          success: {
                            duration: 3000,
                            iconTheme: {
                              primary: "#10b981",
                              secondary: "#fff",
                            },
                          },
                          error: {
                            duration: 4000,
                            iconTheme: {
                              primary: "#ef4444",
                              secondary: "#fff",
                            },
                          },
                        }}
                      />
                    </MaintenanceModeGate>
                  </PublicSiteSettingsProvider>
                </LanguageProvider>
              </CurrencyProvider>
            </OrderProvider>
          </WishlistProvider>
        </CartProvider>
      </UserAuthProvider>
    </div>
  );
}
