import request from "@/utils/request";
import type { ApiResponse } from "@/types/api";
import {
  type DishAddPayload,
  type DishGetListPayload,
  type Label,
} from "../DishManagement/DishManagement";

export interface AITag {
  id: string; //标签id
  reason: string; //推荐原因
}

//获取AI推荐的标签列表
export function getTagsAPI() {
  return request.get<ApiResponse<AITag[]>>("/ai/tags", { timeout: 15000 });
}

export interface AIDish {
  id: string; //菜品id
  reason: string; //推荐原因
}

//获取AI推荐的单个菜品
export function getDishAPI(payload: DishGetListPayload) {
  return request.post<ApiResponse<AIDish>>("/ai/dish", payload, { timeout: 15000 });
}

//为添加中的菜品生成标签，每次使用后需要重新获取所有标签列表
export function generateLabel(payload: DishAddPayload) {
  return request.post<ApiResponse<Label[]>>("/ai/generateTags", payload, { timeout: 15000 });
}

//为已有的菜品生成标签，每次使用后需要重新获取所有标签列表，并重新获取此菜品信息
export function updateLabel(payload: string) {
  return request.get<ApiResponse<void>>("/ai/updateTags", {
    params: { dishId: payload },
    timeout: 15000,
  });
}

//获取AI生成的饮食分析以及建议，用于饮食分析页面展示
export function getSummary() {
  return request.get<ApiResponse<string>>("/ai/summary", { timeout: 30000 });
}
