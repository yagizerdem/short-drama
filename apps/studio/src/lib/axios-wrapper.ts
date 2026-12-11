import axios from "axios";
import type { ApiResponse } from "@short-drama/utility";

// The fetch adapter is required so requests sent while the page closes can use fetchOptions.keepalive.
export const studioServer = axios.create({
  baseURL: process.env.NEXT_PUBLIC_STUDIO_SERVER_URL ?? "http://localhost:4000",
  adapter: "fetch",
});

export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiResponse<never>>(error)) {
    return error.response?.data?.error ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
