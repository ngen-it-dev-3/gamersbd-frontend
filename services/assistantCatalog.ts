import {
  mapAssistantProduct,
  type AssistantProduct,
  type AssistantProductSource,
} from "@/data/assistantKnowledge";
import { API_ROOT_URL } from "@/services/apiBase";

const CACHE_TTL_MS = 5 * 60 * 1000;

interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  subcategories?: CategoryNode[];
}

interface CategoryMapping {
  rootName: string;
  rootSlug: string;
  subCategory?: string;
}

interface ApiPayload {
  success?: boolean;
  message?: string;
  data?: unknown;
}

let memoryCache:
  | { cachedAt: number; products: readonly AssistantProduct[] }
  | undefined;
let inFlightRequest: Promise<readonly AssistantProduct[]> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isApiProduct(value: unknown): value is AssistantProductSource {
  if (!isRecord(value)) return false;
  if (
    typeof value._id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.price !== "number" ||
    !Number.isFinite(value.price)
  ) {
    return false;
  }

  const optionalStrings = [
    "slug",
    "sku",
    "availability",
    "description",
    "shortDescription",
    "categoryName",
    "categorySlug",
    "subCategory",
    "subCategorySlug",
  ];
  if (
    optionalStrings.some(
      (key) => value[key] !== undefined && typeof value[key] !== "string",
    )
  ) {
    return false;
  }
  const optionalStringArrays = [
    "features",
    "tags",
    "platform",
    "genre",
    "metaKeywords",
  ];
  if (
    optionalStringArrays.some(
      (key) =>
        value[key] !== undefined &&
        (!Array.isArray(value[key]) ||
          !value[key].every((item) => typeof item === "string")),
    )
  ) {
    return false;
  }
  const optionalNumbers = [
    "discountPrice",
    "finalPrice",
    "discountPercentage",
    "stock",
  ];
  if (
    optionalNumbers.some(
      (key) => {
        const number = value[key];
        return (
          number !== undefined &&
          (typeof number !== "number" || !Number.isFinite(number))
        );
      },
    )
  ) {
    return false;
  }

  if (value.category !== undefined && value.category !== null) {
    if (typeof value.category === "object") {
      const category = value.category;
      if (
        ("_id" in category && typeof category._id !== "string") ||
        ("name" in category && typeof category.name !== "string") ||
        ("slug" in category && typeof category.slug !== "string") ||
        ("parent" in category &&
          category.parent !== undefined &&
          typeof category.parent !== "string" &&
          (typeof category.parent !== "object" ||
            category.parent === null ||
            ("name" in category.parent &&
              typeof category.parent.name !== "string") ||
            ("slug" in category.parent &&
              typeof category.parent.slug !== "string")))
      ) {
        return false;
      }
    } else if (typeof value.category !== "string") {
      return false;
    }
  }
  return true;
}

function getCategoryMappings(nodes: readonly CategoryNode[]): Map<string, CategoryMapping> {
  const mappings = new Map<string, CategoryMapping>();
  const visit = (
    node: CategoryNode,
    root: Pick<CategoryMapping, "rootName" | "rootSlug">,
    isRoot: boolean,
  ) => {
    mappings.set(node._id, {
      ...root,
      subCategory: isRoot ? undefined : node.name,
    });
    node.subcategories?.forEach((child) => visit(child, root, false));
  };

  nodes.forEach((node) =>
    visit(node, { rootName: node.name, rootSlug: node.slug }, true),
  );
  return mappings;
}

function parseCategoryNodes(value: unknown): CategoryNode[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const parseNode = (item: unknown): CategoryNode | undefined => {
    if (
      !isRecord(item) ||
      typeof item._id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.slug !== "string"
    ) {
      return undefined;
    }
    const subcategories = Array.isArray(item.subcategories)
      ? item.subcategories
          .map(parseNode)
          .filter((node): node is CategoryNode => node !== undefined)
      : [];
    return { _id: item._id, name: item.name, slug: item.slug, subcategories };
  };
  return value
    .map(parseNode)
    .filter((node): node is CategoryNode => node !== undefined);
}

async function readApiPayload(response: Response, resourceName: string): Promise<ApiPayload> {
  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error(`The store returned an invalid ${resourceName} response.`);
  }
  const result = payload as ApiPayload;
  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.message === "string"
        ? result.message
        : `Could not load ${resourceName} from the store.`,
    );
  }
  return result;
}

async function fetchAssistantProducts(): Promise<readonly AssistantProduct[]> {
  const [productResponse, categoryResponse] = await Promise.all([
    fetch(`${API_ROOT_URL}/products`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    }),
    fetch(`${API_ROOT_URL}/categories/tree`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    }),
  ]);
  const [productPayload, categoryPayload] = await Promise.all([
    readApiPayload(productResponse, "product catalog"),
    readApiPayload(categoryResponse, "product categories"),
  ]);

  if (!Array.isArray(productPayload.data)) {
    throw new Error("The store returned an invalid product catalog.");
  }
  const categoryNodes = parseCategoryNodes(categoryPayload.data);
  if (!categoryNodes) {
    throw new Error("The store returned invalid product categories.");
  }
  const categoryMappings = getCategoryMappings(categoryNodes);

  return productPayload.data.flatMap((item) => {
    if (!isApiProduct(item)) return [];
    const source = item.category;
    const categoryId =
      typeof source === "object" && source !== null
        ? source._id
        : typeof source === "string"
          ? source
          : undefined;
    const categoryMapping = categoryId
      ? categoryMappings.get(categoryId)
      : undefined;
    const mappedProduct = mapAssistantProduct({
      ...item,
      categoryName: categoryMapping?.rootName || item.categoryName,
      categorySlug: categoryMapping?.rootSlug || item.categorySlug,
      subCategory: categoryMapping?.subCategory || item.subCategory,
    });
    return mappedProduct ? [mappedProduct] : [];
  });
}

export async function getAssistantCatalog(
  forceRefresh = false,
): Promise<readonly AssistantProduct[]> {
  if (!forceRefresh) {
    if (memoryCache && Date.now() - memoryCache.cachedAt <= CACHE_TTL_MS) {
      return memoryCache.products;
    }

    if (inFlightRequest) return inFlightRequest;
  }

  const request = fetchAssistantProducts()
    .then((products) => {
      const cache = {
        cachedAt: Date.now(),
        products: Object.freeze([...products]),
      };
      memoryCache = cache;
      return cache.products;
    })
    .finally(() => {
      if (inFlightRequest === request) inFlightRequest = undefined;
    });
  inFlightRequest = request;
  return request;
}
