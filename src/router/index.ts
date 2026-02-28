import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: "/home",
    },
    {
      path: "/home",
      name: "Home",
      component: () => import("@/views/DishHome.vue"),
    },
    {
      path: "/login",
      name: "Login",
      component: () => import("@/views/UserLogin.vue"),
    },
    {
      path: "/dish-management",
      name: "DishManagement",
      component: () => import("@/views/DishManagement.vue"),
    },
    {
      path: "/user-info",
      name: "UserInfo",
      component: () => import("@/views/UserInfo.vue"),
    },
    {
      path: "/analysis",
      name: "DishAnalysis",
      component: () => import("@/views/DishSummary.vue"),
    },
  ],
});

export default router;
