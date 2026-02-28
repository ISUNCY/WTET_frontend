import request from "@/utils/request";
import type { ApiResponse } from "@/types/api";

export interface DishAddPayload {
  dishName: string;
  description: string;
  price: number;
  labelsId: string[];
}

export function addDish(payload: DishAddPayload) {
  return request.post<ApiResponse<string>>("/dish/add", payload);
}

export interface DishDeletePayload {
  dishId: string;
}

export function deleteDish(payload: string) {
  return request.get<ApiResponse<string>>("/dish/del", { params: { dishId: payload } });
}

export interface Label {
  id: string;
  labelName: string;
}
export interface DishGetSingleResponse {
  id: string;
  dishName: string;
  description: string;
  price: number;
  favourite: number;
  eatTimes: number;
  labels: Label[];
}

export function getSingleDish(payload: string) {
  return request.get<ApiResponse<DishGetSingleResponse>>("/dish/get/single", {
    params: { dishId: payload },
  });
}

export interface DishGetListPayload {
  id: string;
  dishName: string;
  price_low: number;
  price_high: number;
  labelId: string[];
}
export function getDishList(payload: DishGetListPayload) {
  return request.post<ApiResponse<DishGetSingleResponse[]>>("/dish/get/list", payload);
}

export interface DishUpdatePayload {
  id: string;
  dishName: string;
  description: string;
  price: number;
  favourite: number;
  eatTimes: number;
  labelsId: string[];
}

export function updateDish(payload: DishUpdatePayload) {
  return request.post<ApiResponse<string>>("/dish/update", payload);
}

export function addLabel(payload: string) {
  return request.get<ApiResponse<string>>("/dish/label/add", { params: { labelName: payload } });
}

export function getLabelList() {
  return request.get<ApiResponse<Label[]>>("/dish/label/getlist");
}

export function deleteLabelApi(payload: string) {
  return request.get<ApiResponse<string>>("/dish/label/del", { params: { labelId: payload } });
}

export interface LabelUpdatePayload {
  labelId: string;
  labelName: string;
}

export function updateLabel(payload: LabelUpdatePayload) {
  return request.post<ApiResponse<string>>("/dish/label/update", payload);
}

//导入默认菜品数据
export function importDefaultData() {
  return request.get<ApiResponse<string>>("/user/dataImport", { timeout: 30000 });
}
