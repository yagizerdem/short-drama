import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface VideoGenerationNodeData extends BaseNodeData {
  prompt?: string;
  output?: {
    url: string;
    mimeType: string;
  };
}
