import router from '@/router/index.ts'
import type { NavigationGuardNext, RouteLocationNormalized, RouteLocationNormalizedLoaded } from 'vue-router'

router.beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalizedLoaded, next: NavigationGuardNext) => {
  console.log(`全局导航守卫：从 ${to.path} 跳转到 ${from.path}`)
  next()
})
