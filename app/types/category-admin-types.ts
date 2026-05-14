export interface ApiTreeCategory {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  slug: string;
  parentCategoryId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
  children: ApiTreeCategory[];
}

/** A flattened row derived from the tree — carries depth + breadcrumb info */
export interface FlatCategory {
  id: string;
  name: string;
  description: string;
  slug: string;
  parentCategoryId: string | null;
  itemCount: number;
  childCount: number;
  depth: number; // 0 = root
  breadcrumb: string[]; // ancestor names, root-first, excluding self
  ancestors: string[]; // ancestor IDs, root-first, excluding self
  status: "Active";
}
