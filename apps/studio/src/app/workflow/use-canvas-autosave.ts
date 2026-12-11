"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReactFlow, type Viewport } from "@xyflow/react";
import {
  nodeHandles,
  type BaseEdge,
  type BaseEdgeData,
  type BaseNode,
  type BaseNodeData,
} from "@short-drama/nodes-scaffold";
import { showErrorToast } from "@short-drama/shadcnui/lib/show-toast";
import { HttpStatusCode, type ApiResponse } from "@short-drama/utility";
import {
  getErrorMessage,
  getErrorStatus,
  studioServer,
} from "@/lib/axios-wrapper";

type CanvasNode = BaseNode<BaseNodeData>;
type CanvasEdge = BaseEdge<BaseEdgeData>;

type CanvasFile = {
  version: 1;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  viewport: Viewport;
};

export type CanvasSaveStatus =
  | "loading"
  | "saving"
  | "saved"
  | "error"
  | "conflict";

type CanvasAutosaveOptions = {
  path: string;
  setNodes: (nodes: CanvasNode[]) => void;
  setEdges: (edges: CanvasEdge[]) => void;
};

const saveDelay = 500;
// Browsers reject keepalive requests whose body exceeds 64 KB.
const keepaliveLimit = 60_000;

const emptyCanvas: CanvasFile = {
  version: 1,
  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
};

// Whitelisted so runtime state (selected, dragging, measured, ...) never reaches the file.
function toCanvasFile(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
  viewport: Viewport,
): CanvasFile {
  return {
    version: 1,
    nodes: nodes.map(({ id, type, position, width, height, zIndex, data }) => ({
      id,
      type,
      position,
      width,
      height,
      zIndex,
      data,
    })),
    edges: edges.map(
      ({ id, type, source, target, sourceHandle, targetHandle }) => ({
        id,
        type,
        source,
        target,
        sourceHandle,
        targetHandle,
      }),
    ),
    viewport,
  };
}

// Handles come from the node definition so a file saved before a handle change still connects correctly.
function hydrateNode(node: CanvasNode): CanvasNode {
  const handles = nodeHandles[node.data.nodeKind] ?? node.data.handles;
  return { ...node, data: { ...node.data, handles } };
}

async function loadCanvas(path: string, signal: AbortSignal) {
  try {
    const { data } = await studioServer.get<
      ApiResponse<{ content: CanvasFile; revision: string | null }>
    >("/api/files", { params: { path }, signal });
    if (!data.data) throw new Error("Canvas could not be loaded");
    return data.data;
  } catch (error) {
    if (getErrorStatus(error) === HttpStatusCode.NOT_FOUND) {
      return { content: emptyCanvas, revision: null };
    }
    throw error;
  }
}

export function useCanvasAutosave({
  path,
  setNodes,
  setEdges,
}: CanvasAutosaveOptions) {
  const { getNodes, getEdges, getViewport, setViewport } = useReactFlow<
    CanvasNode,
    CanvasEdge
  >();
  const [status, setStatus] = useState<CanvasSaveStatus>("loading");
  const revision = useRef<string | null>(null);
  const savedContent = useRef("");
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saveQueue = useRef(Promise.resolve());
  // Blocks saving until the file is loaded, and after a conflict so the newer file is not overwritten.
  const isBlocked = useRef(true);

  const save = useCallback(
    (keepalive = false) => {
      clearTimeout(saveTimer.current);
      saveTimer.current = undefined;
      // Saves run one after another so a slow request cannot overwrite a newer one.
      saveQueue.current = saveQueue.current.then(async () => {
        if (isBlocked.current) return;
        const content = JSON.stringify(
          toCanvasFile(getNodes(), getEdges(), getViewport()),
        );
        if (content === savedContent.current) return;

        setStatus("saving");
        const body = `{"content":${content},"expectedRevision":${JSON.stringify(revision.current)}}`;
        try {
          const { data } = await studioServer.put<
            ApiResponse<{ revision: string }>
          >("/api/files", body, {
            params: { path },
            headers: { "Content-Type": "application/json" },
            fetchOptions: {
              keepalive: keepalive && body.length < keepaliveLimit,
            },
          });
          if (!data.data) throw new Error("Canvas could not be saved");
          revision.current = data.data.revision;
          savedContent.current = content;
          setStatus("saved");
        } catch (error) {
          if (getErrorStatus(error) === HttpStatusCode.CONFLICT) {
            isBlocked.current = true;
            setStatus("conflict");
            showErrorToast(
              "The canvas was changed elsewhere. Reload the page to continue.",
            );
            return;
          }
          setStatus("error");
          showErrorToast(getErrorMessage(error, "Canvas could not be saved"));
        }
      });
    },
    [path, getNodes, getEdges, getViewport],
  );

  const scheduleSave = useCallback(() => {
    if (isBlocked.current) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(save, saveDelay);
  }, [save]);

  useEffect(() => {
    const controller = new AbortController();
    isBlocked.current = true;

    loadCanvas(path, controller.signal)
      .then(({ content, revision: loadedRevision }) => {
        const nodes = content.nodes.map(hydrateNode);
        setNodes(nodes);
        setEdges(content.edges);
        void setViewport(content.viewport);
        revision.current = loadedRevision;
        // Matches what the next save would write, so opening a canvas does not trigger a save.
        savedContent.current = JSON.stringify(
          toCanvasFile(nodes, content.edges, content.viewport),
        );
        isBlocked.current = false;
        setStatus("saved");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setStatus("error");
        showErrorToast(getErrorMessage(error, "Canvas could not be loaded"));
      });

    return () => controller.abort();
  }, [path, setNodes, setEdges, setViewport]);

  useEffect(() => {
    const flush = () => {
      if (saveTimer.current !== undefined) save(true);
    };
    const flushWhenHidden = () => {
      if (document.visibilityState === "hidden") flush();
    };

    document.addEventListener("visibilitychange", flushWhenHidden);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", flushWhenHidden);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [save]);

  return { status, scheduleSave };
}
