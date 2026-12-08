import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface ImageGenerationNodeData extends BaseNodeData {
  prompt?: string;
  output?: {
    url: string;
    mimeType: string;
  };
}
