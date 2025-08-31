import { defineStore } from 'pinia'
import { STORE_NAMES } from '@/stores/storeNames'
import { ref, type Ref } from 'vue'

const useUserStore = defineStore(
  STORE_NAMES.USER,
  () => {
    const count: Ref<number> = ref(0)

    const addCount = () => {
      count.value++
    }

    return {
      count,
      addCount,
    }
  },
  {
    persist: true,
  },
)

export default useUserStore
