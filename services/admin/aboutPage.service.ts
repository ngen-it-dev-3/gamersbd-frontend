import { API_ROOT_URL } from "@/services/apiBase";

export type AboutSectionLayout = "hero" | "split" | "center" | "cta";

export interface AboutSection {
  id: string;
  layout: AboutSectionLayout;
  enabled: boolean;
  order: number;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  buttonText: string;
  buttonUrl: string;
}

export interface AboutPage {
  title: string;
  status: "draft" | "published";
  sections: AboutSection[];
  metaTitle: string;
  metaDescription: string;
  updatedAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function readResponse<T>(response: Response): Promise<T> {
  const result = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | null;
  if (!response.ok || !result?.success || result.data === undefined) {
    throw new Error(result?.message || "About Us could not be loaded.");
  }
  return result.data;
}

const API_URL = `${API_ROOT_URL}/about-page`;

export const aboutPageService = {
  async get(token?: string): Promise<AboutPage> {
    const response = await fetch(token ? `${API_URL}/admin` : API_URL, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
    });
    return readResponse<AboutPage>(response);
  },

  async save(token: string, page: AboutPage): Promise<AboutPage> {
    const response = await fetch(API_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(page),
    });
    return readResponse<AboutPage>(response);
  },
};
