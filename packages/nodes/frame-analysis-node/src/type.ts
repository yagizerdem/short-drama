import type { BaseNodeData } from "@short-drama/nodes-scaffold";

export interface FrameAnalysisNodeData extends BaseNodeData {
  aiAnalysis?: boolean;
  focus?: string;
}
