import * as echarts from 'echarts'

declare global {
  /** 空类型 */
  type NullType<T> = T | null
  type UndefinedType<T> = T | undefined

  /** Echarts配置项 */
  type EchartsOptions = echarts.EChartsOption
}
