import type { DimensionChange, Node } from "@xyflow/react";

const nodeWidth = (node: Node) => node.measured?.width ?? node.width ?? 0;
const nodeHeight = (node: Node) => node.measured?.height ?? node.height ?? 0;

/**
 * When a node is resized wider (or narrower), shifts the nodes to its right that share its
 * vertical band by the same amount, so they keep their distance instead of being overlapped.
 *
 * `previous` is the node list before the changes were applied, `next` the list after.
 */
export function pushNeighbors<NodeType extends Node>(
  changes: DimensionChange[],
  previous: NodeType[],
  next: NodeType[],
): NodeType[] {
  let result = next;

  for (const change of changes) {
    // Only user resizes (NodeResizeControl), not the size React Flow measures on first render.
    if (!change.resizing || !change.dimensions) continue;

    const before = previous.find((node) => node.id === change.id);
    const after = result.find((node) => node.id === change.id);
    if (!before || !after) continue;

    const delta = change.dimensions.width - nodeWidth(before);
    if (delta === 0) continue;

    const oldRight = before.position.x + nodeWidth(before);
    const top = after.position.y;
    const bottom = top + change.dimensions.height;

    result = result.map((node) => {
      if (node.id === change.id || node.parentId) return node;
      const isRight = node.position.x >= oldRight - 1;
      const overlapsBand =
        node.position.y < bottom && node.position.y + nodeHeight(node) > top;
      if (!isRight || !overlapsBand) return node;
      return { ...node, position: { ...node.position, x: node.position.x + delta } };
    });
  }

  return result;
}
