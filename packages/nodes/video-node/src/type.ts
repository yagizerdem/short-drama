import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface VideoNodeData extends BaseNodeData {
  video?: {
    url: string;
    mimeType: string;
  };
}
