import { createContext, useContext } from "react";
import type { HomePageController } from "../useHomePageController";

const HomePageContext = createContext<HomePageController | null>(null);

export const HomePageControllerProvider = HomePageContext.Provider;

export const useHomePageContext = (): HomePageController => {
  const context = useContext(HomePageContext);
  if (!context) {
    throw new Error("Homepage components must be rendered inside their controller provider");
  }
  return context;
};
