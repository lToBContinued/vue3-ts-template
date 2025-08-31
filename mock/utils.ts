/**
 * @description 获取body参数
 * @param {string} paramsStr - 请求体参数字符串
 */
export const getBody = (paramsStr: string): Record<string, any> => {
  // 创建 URLSearchParams 对象解析参数，自动处理 URL 编码
  const params = new URLSearchParams(paramsStr)
  const result: Record<string, any> = {}
  for (const [key, value] of params) {
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      if (Array.isArray(result[key])) {
        result[key].push(value)
      } else {
        result[key] = [result[key], value]
      }
    } else {
      result[key] = value
    }
  }
  return result
}

/**
 * @description 获取query参数
 * @param {string} url - 请求url
 * @param {string} name - 参数名
 */
export const getQuery = (url: string, name: string) => {
  const index = url.indexOf('?')
  if (index !== -1) {
    const queryStrArr = url.slice(index + 1).split('&')
    for (let i = 0; i < queryStrArr.length; i++) {
      const itemArr = queryStrArr[i].split('=')
      if (itemArr[0] === name) {
        return itemArr[1]
      }
    }
  }
  return null
}
