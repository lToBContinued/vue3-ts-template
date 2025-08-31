import { echarts } from '@/plugins/echarts.ts'
import { computed, watch, onMounted, onUnmounted, WritableComputedRef, Ref, ComputedRef, ref } from 'vue'
import type { EChartsCoreOption, EChartsInitOpts, SetOptionOpts, Color } from 'echarts'
import { useDebounceFn, useResizeObserver, useDark, UseResizeObserverReturn } from '@vueuse/core'
import { isNull } from '@/utils/common/validate.ts'
import { downloadFile } from '@/utils/common/file.ts'

interface ConfigPropsType {
  /**
   * init 基本配置
   * @see https://echarts.apache.org/zh/api.html#echarts.init 的 opts 参数
   */
  echartsInitOpts?: EChartsInitOpts
  /**
   * 是否自动调整大小
   * @default true
   */
  autoResize?: boolean
  /**
   * 是否开启过渡动画
   * @default true
   */
  isAnimation?: boolean
  /**
   * 过渡动画持续时间（单位：ms）
   * @default 300
   */
  animationDuration?: number
  /**
   * 防抖时间（单位：ms）
   * @default 300
   */
  resizeDebounceTime?: number
  /**
   * @description 最大防抖时间
   * @default 500
   */
  maxResizeDebounceTime?: number
  /**
   * 主题样式
   */
  themeMode?: 'dark' | string | null
}

/**
 * @description 图片导出配置项
 * @see https://echarts.apache.org/zh/api.html#echartsInstance.getDataURL
 */
interface DataUrlOptionsType {
  /**
   * 导出格式
   * @default png
   */
  type?: 'jpeg' | 'png' | 'svg'
  /**
   * 导出图片分辨率
   * @default 1
   */
  pixelRatio?: number
  /**
   * 导出图片背景颜色
   * @default #fff
   */
  backgroundColor?: Color
  /**
   * 忽略组件的列表
   */
  excludeComponents?: Array<string>
}

/**
 * @description 图表自动调整大小默认配置项
 */
const DEFAULT_RESIZE_CONFIG: ConfigPropsType = {
  autoResize: true,
  isAnimation: true,
  animationDuration: 300,
  resizeDebounceTime: 300,
  maxResizeDebounceTime: 500,
}

/**
 * @description 导出图片默认配置
 */
const DEFAULT_EXPORT_OPTIONS: DataUrlOptionsType = {
  type: 'png',
  pixelRatio: 1,
  backgroundColor: '#ffffff',
  excludeComponents: [],
}

/**
 * @description 使用Echarts图表
 * @param {Ref<HTMLDivElement | HTMLCanvasElement | null>} dom 图表容器（使用Ref获取的DOM实例）
 * @param  {ConfigPropsType} config 图表配置项
 */
export const useEcharts = (dom: Ref<HTMLDivElement | HTMLCanvasElement | null>, config?: ConfigPropsType) => {
  // 注意 DEFAULT_RESIZE_CONFIG 要在 config 之前
  const {
    echartsInitOpts,
    autoResize,
    isAnimation,
    animationDuration,
    resizeDebounceTime,
    maxResizeDebounceTime,
    themeMode,
  } = {
    ...DEFAULT_RESIZE_CONFIG,
    ...config,
  }
  let chartInstance: NullType<echarts.ECharts> = null // 图表实例
  let resizeObserver: NullType<UseResizeObserverReturn> = null // 尺寸变化监听器
  const chartOptions = ref<NullType<EChartsCoreOption>>(null) // 图表配置项
  const isDark: WritableComputedRef<boolean, boolean> = useDark()

  /** 主题变化---------------------------------------------------------------------- */

  /**
   * @description 当前主题
   */
  const currentTheme: ComputedRef<string | null> = computed(() => {
    // 如果设置了自定义主题，优先使用
    if (themeMode || isNull(themeMode)) {
      return themeMode
    }
    // 否则根据系统主题切换
    return isDark.value ? 'dark' : null
  })

  watch(
    () => currentTheme.value,
    () => {
      if (!chartInstance) return
      destroyChart()
      initChart()

      if (chartOptions.value) {
        chartInstance.setOption(chartOptions.value)
      }
    },
  )

  onMounted(() => {
    initChart() // 初始化图表
    // 添加监听器
    if (autoResize) {
      resizeObserver = useResizeObserver(dom, resizeDebounce)
    }
  })

  onUnmounted(() => {
    destroyChart()
  })

  /** 图表实例---------------------------------------------------------------------- */

  /**
   * @description 图表初始化
   */
  const initChart = () => {
    if (!dom.value || echarts.getInstanceByDom(dom.value)) return
    chartInstance = echarts.init(dom.value, currentTheme.value, echartsInitOpts)
    toggleLoading(true)
  }

  /**
   * @description 获取图表实例
   * @return {echarts.ECharts | null} 图表实例
   */
  const getChartInstance = (): echarts.ECharts | null => chartInstance

  /**
   * @description 销毁图表实例，移除监听器
   */
  const destroyChart = () => {
    if (autoResize && resizeObserver) {
      resizeObserver.stop()
      resizeObserver = null
    }
    chartInstance?.dispose()
    chartInstance = null
  }

  /** 图表渲染---------------------------------------------------------------------- */

  /**
   * @description 渲染图表
   * @param {EChartsCoreOption} options 图表数据集
   * @param {SetOptionOpts} opts 图表配置项
   */
  const renderChart = (options: EChartsCoreOption, opts: SetOptionOpts = { notMerge: true }) => {
    chartInstance?.setOption(options, opts)
    chartOptions.value = options // 额外存一份配置项，改变主题时重新渲染用
    toggleLoading(false)
  }

  /**
   * @description 清除图表
   */
  const clearChart = () => {
    chartInstance?.clear()
  }

  /** 大小自适应---------------------------------------------------------------------- */

  /**
   * @description 图表自适应大小
   */
  const resize = () => {
    chartInstance?.resize({
      animation: {
        duration: isAnimation ? animationDuration : 0,
      },
    })
  }

  /**
   * @description 自适应大小防抖处理
   * @param {Function} resize 图表自适应大小回调
   */
  const resizeDebounce = useDebounceFn(resize, resizeDebounceTime, {
    maxWait: maxResizeDebounceTime,
  })

  /** 切换加载状态---------------------------------------------------------------------- */

  /**
   * @description 切换加载状态
   * @param {boolean} show 是否显示加载状态
   */
  const toggleLoading = (show: boolean) => {
    if (!chartInstance) return
    const loadingOptions = { text: '加载中' }
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    show ? chartInstance.showLoading(loadingOptions) : chartInstance.hideLoading()
  }

  /** 下载图片---------------------------------------------------------------------- */

  /**
   * @description 下载图表图片
   * @param {string} fileName 文件名
   * @param {DataUrlOptionsType} options 导出配置项
   */
  const downloadImage = (fileName: string, options?: DataUrlOptionsType) => {
    if (!chartInstance) return
    const baseOptions: DataUrlOptionsType = {
      ...DEFAULT_EXPORT_OPTIONS,
      ...options,
    }
    const dataUrl = chartInstance.getDataURL(baseOptions)
    const finalFileName = /^[a-z0-9]+$/i.test(fileName.trim()) ? fileName : `${fileName.trim()}.${baseOptions.type}`
    downloadFile(dataUrl, finalFileName)
  }

  return {
    getChartInstance,
    renderChart,
    toggleLoading,
    clearChart,
    downloadImage,
  }
}
