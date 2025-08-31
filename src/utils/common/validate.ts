/**
 * @description 检查是否为 null
 * @param {*} value 待检查的值
 * @return {boolean} 是否为 null
 */
export function isNull(value: unknown): value is null {
  return value === null
}
