import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface ImageNodeData extends BaseNodeData {
  image?: {
    url: string;
    mimeType: string;
    width?: number;
    height?: number;
  };
}
