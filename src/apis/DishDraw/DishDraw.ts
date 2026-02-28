import request from "@/utils/request";
import type { ApiResponse } from "@/types/api";
import type { DishGetListPayload, DishGetSingleResponse } from "../DishManagement/DishManagement";

export function randomDishApi(payload: DishGetListPayload) {
  return request.post<ApiResponse<DishGetSingleResponse>>("/draw/random", payload);
}

export function selectDishApi(payload: string[]) {
  return request.post<ApiResponse<string>>("/draw/select", payload);
}

export function cancelSelectApi(payload: string) {
  return request.get<ApiResponse<string>>(`/draw/cancel`, { params: { dishId: payload } });
}
