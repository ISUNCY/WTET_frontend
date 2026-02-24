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
  ],
});

export default router;
