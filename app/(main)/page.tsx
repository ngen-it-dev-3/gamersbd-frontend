import CatalougeSection from "../../components/HomePage/CatalougeSection";
import EditorsPicks from "../../components/HomePage/EditorsPicks";
import FeaturedGamesSection from "../../components/HomePage/FeaturedGamesSection";
import FreeResourcesSection from "../../components/HomePage/FreeResourcesSection";
import GamesAchivement from "../../components/HomePage/GamesAchivement";
import GamingCtaBanner from "../../components/HomePage/GamingCtaBanner";
import GiftCardInfoBanner from "../../components/HomePage/GiftCardInfoBanner";
import HeroSection from "../../components/HomePage/HeroSection";
import ProductGridSections from "../../components/HomePage/ProductGridSections";
import ProductSlider from "../../components/HomePage/ProductSlider";
import PromotionalSection from "../../components/HomePage/PromotionalSection";
import PromotionalSectionTwo from "../../components/HomePage/PromotionalSectionTwo";
import RecentUploads from "../../components/HomePage/RecentUploads";
import WhyGamersBDAndHowItWorks from "../../components/HomePage/WhyGamersBDAndHowItWorks";

export default function Home() {
  return (
    <>
      <HeroSection />
      <RecentUploads />
      <GamingCtaBanner />
      <FeaturedGamesSection />
      <FreeResourcesSection />
      <PromotionalSection />
      <ProductSlider />
      <PromotionalSectionTwo />
      <GiftCardInfoBanner />
      <EditorsPicks />
      <GamesAchivement />
      <WhyGamersBDAndHowItWorks />
      <ProductGridSections />
      {/* Call To action Section */}
      <CatalougeSection />
    </>
  );
}
