import { API_ROOT_URL } from "@/services/apiBase";

export interface ContentPage {
  _id: string;
  title: string;
  slug: string;
  content: string;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
  isSystem: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPageInput {
  title: string;
  slug: string;
  content: string;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
}

export interface PublicContentPage {
  title: string;
  slug: string;
  content: string;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
}

export const fixedContentPages = [
  {
    slug: "privacy",
    apiKey: "privacy-policy",
    title: "Privacy Policy",
    href: "/info/privacy",
  },
  {
    slug: "returns",
    apiKey: "return-refund-policy",
    title: "Return & Refund Policy",
    href: "/info/returns",
  },
  {
    slug: "shipping",
    apiKey: "shipping-information",
    title: "Shipping Information",
    href: "/info/shipping",
  },
  {
    slug: "support",
    apiKey: "support",
    title: "Support",
    href: "/info/support",
  },
  {
    slug: "terms",
    apiKey: "terms-conditions",
    title: "Terms & Conditions",
    href: "/info/terms",
  },
  {
    slug: "contact",
    apiKey: "contact-information",
    title: "Contact Information",
    href: "/info/contact",
  },
  {
    slug: "buying-guides",
    apiKey: "buying-guides",
    title: "Buying Guides",
    href: "/info/buying-guides",
  },
] as const;

export type FixedContentPageSlug = (typeof fixedContentPages)[number]["slug"];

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
    throw new Error(result?.message || "The page request could not be completed.");
  }
  return result.data;
}

function headers(token?: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const API_URL = `${API_ROOT_URL}/content-pages`;
const pageDefinition = (slug: string) =>
  fixedContentPages.find((page) => page.slug === slug);

export const contentPageService = {
  async list(token: string): Promise<ContentPage[]> {
    const response = await fetch(`${API_URL}/admin`, {
      headers: headers(token),
      cache: "no-store",
    });
    return readResponse<ContentPage[]>(response);
  },

  async getAdminPage(
    token: string,
    slug: FixedContentPageSlug,
  ): Promise<ContentPage> {
    const definition = pageDefinition(slug);
    if (!definition) throw new Error("Unsupported website page.");
    const response = await fetch(`${API_URL}/admin/${definition.apiKey}`, {
      headers: headers(token),
      cache: "no-store",
    });
    return readResponse<ContentPage>(response);
  },

  async getPublished(slug: string): Promise<PublicContentPage> {
    const definition = pageDefinition(slug);
    const path = definition
      ? definition.apiKey
      : encodeURIComponent(slug);
    const response = await fetch(`${API_URL}/${path}`, {
      cache: "no-store",
    });
    return readResponse<PublicContentPage>(response);
  },

  async updateFixed(
    token: string,
    slug: FixedContentPageSlug,
    input: ContentPageInput,
  ): Promise<ContentPage> {
    const definition = pageDefinition(slug);
    if (!definition) throw new Error("Unsupported website page.");
    const response = await fetch(`${API_URL}/${definition.apiKey}`, {
      method: "PUT",
      headers: headers(token),
      body: JSON.stringify(input),
    });
    return readResponse<ContentPage>(response);
  },
};
