export interface HierarchyCategory {
  _id: string;
  name: string;
  level: number;
  parent: { _id: string; name: string } | null;
}

export function sortCategoriesByHierarchy<T extends HierarchyCategory>(
  categories: T[],
): T[] {
  const byId = new Map(categories.map((category) => [category._id, category]));
  const childrenByParent = new Map<string, T[]>();
  const roots: T[] = [];

  for (const category of categories) {
    const parentId = category.parent?._id;
    if (parentId && byId.has(parentId)) {
      const children = childrenByParent.get(parentId) || [];
      children.push(category);
      childrenByParent.set(parentId, children);
    } else {
      roots.push(category);
    }
  }

  const compareByName = (a: T, b: T) => a.name.localeCompare(b.name);
  roots.sort((a, b) => {
    const parentNameA = a.parent?.name || a.name;
    const parentNameB = b.parent?.name || b.name;
    return parentNameA.localeCompare(parentNameB) || compareByName(a, b);
  });
  for (const children of childrenByParent.values()) children.sort(compareByName);

  const result: T[] = [];
  const visited = new Set<string>();
  const appendBranch = (category: T) => {
    if (visited.has(category._id)) return;
    visited.add(category._id);
    result.push(category);
    for (const child of childrenByParent.get(category._id) || []) {
      appendBranch(child);
    }
  };

  roots.forEach(appendBranch);
  categories
    .filter((category) => !visited.has(category._id))
    .sort(compareByName)
    .forEach(appendBranch);

  return result;
}

export function matchesCategoryLevel(
  category: Pick<HierarchyCategory, "level" | "parent">,
  levelFilter: string,
): boolean {
  if (levelFilter === "all") return true;

  const expectedLevel = Number(levelFilter);
  const actualLevel = Number(category.level);
  if (Number.isFinite(actualLevel)) return actualLevel === expectedLevel;

  return (category.parent ? 1 : 0) === expectedLevel;
}
