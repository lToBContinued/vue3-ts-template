<template>
  <div class="main-page"></div>
</template>

<script setup lang="ts">
import request from '@/utils/request.ts'

const test = async () => {
  const res = await request({
    url: '/articles',
    method: 'get',
    params: {
      page: 1,
      size: 10,
    },
  })
  console.log('>>>>> file: index.vue ~ method: test <<<<<\n', res) // TODO: 删除
}
test()
</script>

<style scoped lang="scss"></style>
