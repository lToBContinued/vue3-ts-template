import { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'

const articles = Mock.mock({
  'list|50': [
    {
      id: '@id',
      title: '@ctitle(10, 20)',
      content: '@cparagraph(5, 10)',
      author: '@cname',
      publishTime: '@datetime',
      cover: '@image("300x200")',
      readCount: '@integer(100, 9999)',
    },
  ],
}).list

// 把 50 条假数据注册成 3 个接口
const mockApis: MockMethod[] = [
  // 列表
  {
    url: '/api/articles',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const { page = 1, size = 10 } = query
      const start = (page - 1) * size
      return {
        status: 200,
        data: articles.slice(start, start + size),
        total: articles.length,
      }
    },
  },

  // 详情
  {
    url: '/api/article/:id',
    method: 'get',
    response: ({ query }: { query: any }) => {
      const item = articles.find((a: any) => a.id === query.id)
      return { status: 200, data: item }
    },
  },

  // 随机推荐
  {
    url: '/api/articles/recommend',
    method: 'get',
    response: () => ({
      status: 200,
      data: Mock.mock({ 'list|5': [{ id: '@id', title: '@ctitle' }] }).list,
    }),
  },
]

export default mockApis
