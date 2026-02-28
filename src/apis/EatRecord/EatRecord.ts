import request from "@/utils/request";
import type { ApiResponse } from "@/types/api";

export interface EatRecord {
  dishName: string;
  eatDateTime: string;
}

export function fetchEatRecords() {
  return request.get<ApiResponse<EatRecord[]>>("/dish/eatRecord");
}
