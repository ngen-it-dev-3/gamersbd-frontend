import React from "react";
import { useHomePageController } from "./useHomePageController";
import { HomePageControllerProvider } from "./components/HomePageContext";
import HomePageLayout from "./components/HomePageLayout";

const AdminHomePage: React.FC = () => {
  const controller = useHomePageController();

  return (
    <HomePageControllerProvider value={controller}>
      <HomePageLayout />
    </HomePageControllerProvider>
  );
};

export default AdminHomePage;
