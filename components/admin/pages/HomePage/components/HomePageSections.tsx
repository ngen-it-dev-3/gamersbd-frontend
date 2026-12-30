import React from "react";
import { useHomePageContext } from "./HomePageContext";
import CatalogueSection from "./CatalogueSection";
import FreeResourcesSection from "./FreeResourcesSection";
import HeroOffersSection from "./HeroOffersSection";
import HeroSliderSection from "./HeroSliderSection";
import PartnerLogosSection from "./PartnerLogosSection";
import PromoSectionOne from "./PromoSectionOne";
import PromoSectionTwo from "./PromoSectionTwo";

const HomePageSections: React.FC = () => {
  const { activeSidebarTab } = useHomePageContext();

  return (
    <div key={activeSidebarTab} className="space-y-6 pb-10">
      <HeroSliderSection />
      <HeroOffersSection />
      <PartnerLogosSection />
      <PromoSectionOne />
      <PromoSectionTwo />
      <CatalogueSection />
      <FreeResourcesSection />
    </div>
  );
};

export default HomePageSections;