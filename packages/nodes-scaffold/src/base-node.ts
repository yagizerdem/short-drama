import type { Edge, Node } from "@xyflow/react";
import type { NodeHandle } from "./connection";
import {
  AudioLinesIcon,
  AudioWaveformIcon,
  BoxIcon,
  ClapperboardIcon,
  FilmIcon,
  ImageIcon,
  ImagePlusIcon,
  TypeIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";

export type NodeKind =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "image-generation"
  | "video-generation"
  | "audio-generation"
  | "frame-analysis"
  | "previs";

export const nodeKindIcons: Record<NodeKind, LucideIcon> = {
  text: TypeIcon,
  image: ImageIcon,
  video: VideoIcon,
  audio: AudioLinesIcon,
  "image-generation": ImagePlusIcon,
  "video-generation": ClapperboardIcon,
  "audio-generation": AudioWaveformIcon,
  "frame-analysis": FilmIcon,
  previs: BoxIcon,
};

export type BaseNodeData = {
  [key: string]: unknown;
  nodeKind: NodeKind;
  title: string;
  handles: NodeHandle[];
  icon?: LucideIcon;
};

export type BaseEdgeData = {
  [key: string]: unknown;
};

export type BaseNode<
  TData extends BaseNodeData,
  TKind extends NodeKind = NodeKind,
> = Node<TData, TKind>;

export type BaseEdge<TData extends BaseEdgeData> = Edge<TData>;
