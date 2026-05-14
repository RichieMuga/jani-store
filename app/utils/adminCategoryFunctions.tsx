import {
  FlatCategory,
  ApiTreeCategory,
} from "@/app/types/category-admin-types";

/** Recursively flatten the tree into a depth-first ordered array. */
export function flattenTree(
  nodes: ApiTreeCategory[],
  breadcrumb: string[] = [],
  ancestors: string[] = [],
  depth = 0,
): FlatCategory[] {
  const result: FlatCategory[] = [];

  for (const node of nodes) {
    result.push({
      id: node.id,
      name: node.name,
      description: node.description ?? "",
      slug: node.slug,
      parentCategoryId: node.parentCategoryId,
      itemCount: node._count?.products ?? 0,
      childCount: countDescendants(node),
      depth,
      breadcrumb,
      ancestors,
      status: "Active",
    });

    if (node.children?.length) {
      result.push(
        ...flattenTree(
          node.children,
          [...breadcrumb, node.name],
          [...ancestors, node.id],
          depth + 1,
        ),
      );
    }
  }

  return result;
}

function countDescendants(node: ApiTreeCategory): number {
  if (!node.children?.length) return 0;
  return node.children.reduce(
    (sum, child) => sum + 1 + countDescendants(child),
    0,
  );
}

/** Build indented option list for <select> dropdowns.
 *  Pass excludeId to omit a node and all its descendants (e.g. when editing). */
export function buildSelectOptions(
  nodes: ApiTreeCategory[],
  excludeId?: string,
  depth = 0,
): { id: string; label: string }[] {
  const options: { id: string; label: string }[] = [];

  for (const node of nodes) {
    if (node.id === excludeId) continue;

    options.push({
      id: node.id,
      label: `${"— ".repeat(depth)}${node.name}`,
    });

    if (node.children?.length) {
      options.push(...buildSelectOptions(node.children, excludeId, depth + 1));
    }
  }

  return options;
}
