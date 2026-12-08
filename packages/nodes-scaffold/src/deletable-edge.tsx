import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { Button } from "@short-drama/shadcnui/components/ui/button";
import { TrashIcon } from "lucide-react";

export function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
  selected,
}: EdgeProps) {
  const { deleteElements } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  function deleteEdge() {
    void deleteElements({ edges: [{ id }] });
  }

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={style}
        {...(markerEnd ? { markerEnd } : {})}
      />
      {selected && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute"
            style={{
              // -100% puts the button's bottom on the point; 12px lifts it clear of the line.
              transform: `translate(-50%, -100%) translate(${labelX}px, ${labelY - 12}px)`,
              pointerEvents: "all",
            }}
          >
            <Button
              size="icon-sm"
              variant="destructive"
              className="cursor-pointer rounded-full z-50"
              aria-label="Delete connection"
              onClick={deleteEdge}
            >
              <TrashIcon />
            </Button>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
