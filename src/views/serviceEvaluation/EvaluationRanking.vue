<template>
  <div class="evaluation-ranking">
    <div class="header">
      <h1>本月评分前十</h1>
    </div>

    <div class="ranking-list">
      <div v-for="(item, index) in rankingList" :key="index" class="ranking-item">
        <div class="ranking-item-rank">
          <img v-if="index === 0" src="@/assets/images/service_evaluation/gold.png" />
          <img v-if="index === 1" src="@/assets/images/service_evaluation/silver.png" />
          <img v-if="index === 2" src="@/assets/images/service_evaluation/copper.png" />
          <span v-else-if="index > 2" class="rank">{{ index + 1 }}</span>
        </div>
        <div class="item-content">
          <div class="item-rating">
            <div class="rating-container">
              <!-- 评分背景条 -->
              <div class="rating-background"></div>
              <!-- 评分小方块 -->
              <div class="rating-blocks">
                <div v-for="n in getBlockCount(item.score)" :key="n" class="rating-block" :style="getBlockStyle(n)"></div>
              </div>
            </div>
            <div class="rating-value">{{ item.score }}分</div>
          </div>
          <div class="item-title">{{ item.name }}</div>
        </div>
      </div>
    </div>
    <empty-index v-if="rankingList.length === 0" style="margin-bottom:20px" :type="2"></empty-index>
  </div>
</template>

<script>
export default {
  name: 'EvaluationRanking',
  props: {
    graphObj: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      rankingList: [],
      totalBlocks: 40, // 总共40个小方块
      blockWidth: 3, // 每个方块宽度3px
      blockGap: 2 // 方块间距2px
    }
  },
  watch: {
    graphObj: {
      handler(newVal) {
        if (newVal && newVal.serviceEvaList && newVal.serviceEvaList.length > 0) {
          this.rankingList = newVal.serviceEvaList.map(item => ({
            name: item.deptName || item.doctor || '-',
            score: item.score ? Number(item.score) : 0
          }))
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 根据评分计算需要显示的小方块数量
    getBlockCount(score) {
      // 每个小方块代表 5.0 / 40 = 0.125分
      return Math.ceil(score / (5.0 / 40))
    },
    // 获取小方块的样式
    getBlockStyle(blockIndex) {
      const baseColor = { r: 255, g: 166, b: 123 } // 最浅的橘色
      const maxColor = { r: 255, g: 83, b: 0 } // 最深的橘色

      // 计算当前方块的颜色（越靠右颜色越深）
      const progress = (blockIndex - 1) / (this.totalBlocks - 1) // 0到1的进度
      const color = {
        r: Math.round(baseColor.r + (maxColor.r - baseColor.r) * progress),
        g: Math.round(baseColor.g + (maxColor.g - baseColor.g) * progress),
        b: Math.round(baseColor.b + (maxColor.b - baseColor.b) * progress)
      }

      return {
        backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})`,
        left: `${(blockIndex - 1) * (this.blockWidth + this.blockGap)}px` // 每个方块位置 = (宽度3px + 间距2px) * 索引
      }
    }
  }
}
</script>

<style lang="less" scoped>
.evaluation-ranking {
  padding: 15px 8px;
  margin-bottom: 5px;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  .header {
    padding-bottom: 5px;
    h1 {
      height: 14px;
      font-family: 'PingFang SC', 'PingFang SC-Semibold';
      font-size: 14px;
      font-weight: semibold;
      line-height: 14px;
      color: #14285d;
      &::before {
        display: inline-block;
        width: 2px;
        height: 10px;
        margin-right: 4px;
        content: ' ';
        background: #009dff;
      }
    }
  }
  .ranking-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 10px 0;
    background: #fcfcfc;
    border-radius: 2px;
  }
  .ranking-item {
    display: flex;
    align-items: center;
    padding: 0 10px;
  }
  .ranking-item-rank {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 10px;
    font-family: Helvetica, Helvetica-Bold;
    font-size: 18px;
    font-weight: bold;
    color: #7092af;
    img {
      width: 21px;
      height: 23px;
    }
    span {
      display: block;
      width: 21px;
      height: 23px;
      text-align: center;
    }
  }
  .item-content {
    display: flex;
    flex: 1;
    flex-direction: column;
  }
  .item-title {
    height: 14px;
    margin-top: 6px;
    font-family: 'PingFang SC', 'PingFang SC-Regular';
    font-size: 14px;
    font-weight: regular;
    line-height: 14px;
    color: #202937;
    text-align: left;
  }
  .item-rating {
    display: flex;
    gap: 12px;
    align-items: center;
  }
  .rating-container {
    position: relative;
    width: 200px; // 40 * (3px + 2px) = 200px
    height: 12px;
  }
  .rating-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #ffe8dd; // 浅橘色背景
    border-radius: 6px;
  }
  .rating-blocks {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
  }
  .rating-block {
    position: absolute;
    width: 3px; // 方块宽度3px
    height: 8px;
    border-radius: 1px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
  }
  .rating-value {
    width: 40px;
    height: 14px;
    font-family: 'PingFang SC', 'PingFang SC-Regular';
    font-size: 14px;
    font-weight: regular;
    line-height: 14px;
    color: #fa6400;
    text-align: left;
  }
}
</style>
