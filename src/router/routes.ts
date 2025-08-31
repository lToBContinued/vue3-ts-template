import { RouteRecordRaw } from 'vue-router'

const Home = () => import('@/views/home/index.vue')

const constanceRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Home,
  },
]

export default constanceRoutes
