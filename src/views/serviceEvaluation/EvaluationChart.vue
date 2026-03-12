<template>
  <div class="evaluation-chart">
    <div class="header">
      <h2>有效评价率统计分析</h2>
    </div>
    <div class="charts-container">
      <!-- 本月评价率 -->
      <div class="chart-card">
        <div class="chart-wrapper">
          <svg class="progress-ring" :width="chartSize" :height="chartSize" :viewBox="`0 0 ${chartSize} ${chartSize}`">
            <!-- 定义渐变 -->
            <defs>
              <linearGradient :id="monthGradientId" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" :stop-color="monthGradient.from" />
                <stop offset="100%" :stop-color="monthGradient.to" />
              </linearGradient>
              <linearGradient :id="yearGradientId" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" :stop-color="yearGradient.from" />
                <stop offset="100%" :stop-color="yearGradient.to" />
              </linearGradient>
            </defs>

            <!-- 背景圆环 -->
            <circle class="progress-ring-bg" :cx="center" :cy="center" :r="radius" :stroke-width="strokeWidth" />
            <!-- 进度圆环 - 从7点钟方向开始 -->
            <circle class="progress-ring-circle" :cx="center" :cy="center" :r="radius" :stroke-width="strokeWidth" :stroke-dasharray="circumference" :stroke-dashoffset="getOffset(monthRate)" :style="{ stroke: `url(#${monthGradientId})` }" transform="rotate(130 60 60)" />
            <!-- 终点小圆圈 -->
            <circle class="end-circle" :cx="getEndPoint(monthRate).x" :cy="getEndPoint(monthRate).y" r="3" fill="white" stroke="#ccc" stroke-width="1" />
          </svg>
          <div class="percentage-display">
            <span class="percentage-value">{{ monthRate }}%</span>
            <span class="percentage-label">本月评价率</span>
          </div>
        </div>
      </div>
      <!-- 本年累计评分率 -->
      <div class="chart-card">
        <div class="chart-wrapper">
          <svg class="progress-ring" :width="chartSize" :height="chartSize" :viewBox="`0 0 ${chartSize} ${chartSize}`">
            <!-- 背景圆环 -->
            <circle class="progress-ring-bg" :cx="center" :cy="center" :r="radius" :stroke-width="strokeWidth" />
            <!-- 进度圆环 - 从7点钟方向开始 -->
            <circle class="progress-ring-circle" :cx="center" :cy="center" :r="radius" :stroke-width="strokeWidth" :stroke-dasharray="circumference" :stroke-dashoffset="getOffset(yearRate)" :style="{ stroke: `url(#${yearGradientId})` }" transform="rotate(130 60 60)" />
            <!-- 终点小圆圈 -->
            <circle class="end-circle" :cx="getEndPoint(yearRate).x" :cy="getEndPoint(yearRate).y" r="3" fill="white" stroke="#ccc" stroke-width="1" />
          </svg>
          <div class="percentage-display">
            <span class="percentage-value">{{ yearRate }}%</span>
            <span class="percentage-label">本年度评价率</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EvaluationChart',
  props: {
    graphObj: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      // 图表配置
      chartSize: 120,
      radius: 50,
      strokeWidth: 10,

      // 数据
      monthRate: 0, // 本月评价率
      yearRate: 0, // 本年累计评分率

      // 渐变配置
      monthGradient: {
        from: '#2ce170',
        to: '#d5f5dd'
      },
      yearGradient: {
        from: '#1d6fc1',
        to: '#caeafe'
      }
    }
  },
  computed: {
    // 计算中心点坐标
    center() {
      return this.chartSize / 2
    },
    // 计算圆周长
    circumference() {
      return 2 * Math.PI * this.radius
    },
    // 渐变ID（确保唯一性）
    monthGradientId() {
      return `month-gradient-${this.$msSystem.uuid()}`
    },
    yearGradientId() {
      return `year-gradient-${this.$msSystem.uuid()}`
    }
  },
  watch: {
    graphObj: {
      handler(newVal) {
        if (newVal && newVal.evaRatioByMonth) {
          this.monthRate = Number(newVal.evaRatioByMonth) || 0
        }
        if (newVal && newVal.evaRatioByYear) {
          this.yearRate = Number(newVal.evaRatioByYear) || 0
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 计算进度条偏移量
    getOffset(rate) {
      return this.circumference - (rate / 100) * this.circumference
    },
    // 计算终点坐标
    getEndPoint(rate) {
      const startAngle = 130
      // 计算进度对应的角度（顺时针为正方向）
      const progressAngle = (rate / 100) * 360
      // 总角度 = 起始角度 + 进度角度
      const totalAngle = startAngle + progressAngle
      // 转换为弧度
      const angleInRadians = (totalAngle * Math.PI) / 180
      // 计算终点坐标（SVG坐标系，x轴向右，y轴向下）
      const x = this.center + this.radius * Math.cos(angleInRadians)
      const y = this.center + this.radius * Math.sin(angleInRadians)
      return { x, y }
    }
  },
  mounted() {}
}
</script>

<style lang="less" scoped>
.evaluation-chart {
  position: relative;
  padding: 10px 4px 5px;
  margin-bottom: 5px;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  .header {
    margin-bottom: 10px;
    text-align: center;
    h2 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: #2c3e50;
      background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }
  .charts-container {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 10px 0;
    background: #fcfcfc;
    border-radius: 2px;
  }
  .chart-wrapper {
    position: relative;
    width: 120px;
    height: 120px;
  }
  .progress-ring {
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));

    /* 移除之前的旋转，现在在circle元素上单独设置 */
    &-bg {
      fill: none;
      stroke: #ecf0f1;
    }
    &-circle {
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
      fill: none;
      stroke-linecap: round;
      transition: all 1.5s ease-in-out;
    }
  }
  .end-circle {
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2));
    transition: all 1.5s ease-in-out;
  }
  .percentage-display {
    position: absolute;
    top: 50%;
    left: 50%;
    text-align: center;
    transform: translate(-50%, -50%);
    .percentage-value {
      display: block;
      margin-bottom: 4px;
      font-size: 22px;
      font-weight: bold;
      color: #2c3e50;
      background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .percentage-label {
      font-size: 10px;
      font-weight: 500;
      color: #7f8c8d;
    }
  }
}
</style>
