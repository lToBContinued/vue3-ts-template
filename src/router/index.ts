import { createRouter, createWebHashHistory, type Router, type RouteRecordRaw } from 'vue-router'
import constanceRoutes from './routes.ts'

const router: Router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: constanceRoutes,
})

export default router
