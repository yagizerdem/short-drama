import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface AudioNodeData extends BaseNodeData {
  audio?: {
    url: string;
    mimeType: string;
  };
}
