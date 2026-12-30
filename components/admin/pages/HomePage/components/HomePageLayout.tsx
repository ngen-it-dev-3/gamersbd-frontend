import React from "react";
import { useHomePageContext } from "./HomePageContext";
import HomePageModals from "./HomePageModals";
import HomePageSaveBar from "./HomePageSaveBar";
import HomePageSections from "./HomePageSections";
import HomePageSidebar from "./HomePageSidebar";

const HomePageLayout: React.FC = () => {
  const { isDarkMode, loading, theme } = useHomePageContext();

  if (loading) {
    return (
      <div className={`flex justify-center items-center h-screen ${isDarkMode ? "bg-admin-gray-900" : "bg-admin-gray-50"}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <div className={`text-lg ${isDarkMode ? "text-admin-gray-300" : "text-admin-gray-600"}`}>
            Loading dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors duration-300`}>
      <div className="flex h-screen overflow-hidden">
        <HomePageSidebar />
        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          <div className="px-6 py-4">
            <HomePageSaveBar />
            <HomePageSections />
          </div>
        </main>
      </div>
      <HomePageModals />
    </div>
  );
};

export default HomePageLayout;
