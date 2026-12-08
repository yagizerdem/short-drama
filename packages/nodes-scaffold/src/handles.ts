import type { NodeKind } from "./base-node";
import type { NodeHandle } from "./connection";

export const textNodeHandles: NodeHandle[] = [
  { id: "in", type: "target", dataType: "STRING", label: "Text" },
  { id: "out", type: "source", dataType: "STRING", label: "Text" },
];

export const imageNodeHandles: NodeHandle[] = [
  { id: "in", type: "target", dataType: "IMAGE", label: "Image" },
  { id: "out", type: "source", dataType: "IMAGE", label: "Image" },
];

export const videoNodeHandles: NodeHandle[] = [
  { id: "out", type: "source", dataType: "VIDEO", label: "Video" },
];

export const audioNodeHandles: NodeHandle[] = [
  { id: "out", type: "source", dataType: "AUDIO", label: "Audio" },
];

export const imageGenerationNodeHandles: NodeHandle[] = [
  {
    id: "in",
    type: "target",
    dataType: ["STRING", "IMAGE"],
    label: "Reference",
  },
  { id: "out", type: "source", dataType: "IMAGE", label: "Image" },
];

export const videoGenerationNodeHandles: NodeHandle[] = [
  {
    id: "in",
    type: "target",
    dataType: ["STRING", "IMAGE", "VIDEO", "AUDIO"],
    label: "Reference",
  },
  { id: "out", type: "source", dataType: "VIDEO", label: "Video" },
];

export const audioGenerationNodeHandles: NodeHandle[] = [
  {
    id: "in",
    type: "target",
    dataType: ["STRING", "IMAGE", "AUDIO"],
    label: "Reference",
  },
  { id: "out", type: "source", dataType: "AUDIO", label: "Audio" },
];

export const frameAnalysisNodeHandles: NodeHandle[] = [
  { id: "in", type: "target", dataType: "VIDEO", label: "Video" },
];

export const previsNodeHandles: NodeHandle[] = [
  { id: "in", type: "target", dataType: "STRING", label: "Script" },
  { id: "out", type: "source", dataType: "IMAGE", label: "Storyboard" },
];

export const nodeHandles: Record<NodeKind, NodeHandle[]> = {
  text: textNodeHandles,
  image: imageNodeHandles,
  video: videoNodeHandles,
  audio: audioNodeHandles,
  "image-generation": imageGenerationNodeHandles,
  "video-generation": videoGenerationNodeHandles,
  "audio-generation": audioGenerationNodeHandles,
  "frame-analysis": frameAnalysisNodeHandles,
  previs: previsNodeHandles,
};
