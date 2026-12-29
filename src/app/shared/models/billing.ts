export interface BulkActionRequest {
  ids: string[];
}

export interface WriteDownRequest {
  ids: string[];
  reason: string;
}
export interface BulkActionResult {
  succeeded: number;

  failed: { id: string; reason?: string }[];
}
