<template>
  <div class="components-report-analysis-index">
    <!-- 左侧信息 -->
    <div class="components-report-analysis-index-left" ref="scrollWrap">
      <div v-for="(item, index) in activities" :key="index">
        <!-- 基本信息 -->
        <template v-if="item.rid === '0'">
          <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
          <div class="placeholder">
            <BaseInfo :rid="rid"></BaseInfo>
          </div>
        </template>
        <!-- 受检人群分析  -->
        <template v-if="item.rid === '1'">
          <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
          <div class="placeholder1">
            <TestedPopulation :rid="rid" @valueToYxzz="valueToYxzz" :saveSubmitIndex="saveSubmitIndex" @setSubmit="setSubmit"></TestedPopulation>
          </div>
        </template>
        <!-- 套餐选择统计 -->
        <template v-if="item.rid === '2'">
          <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
          <PackageAnalysis :rid="rid" :saveSubmitIndex="saveSubmitIndex" @setSubmit="setSubmit"></PackageAnalysis>
        </template>
        <!-- 阳性指征分布 -->
        <template v-if="item.rid === '3'">
          <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
          <PositiveIndicationDistribution ref="indicationDistribution" :rid="rid" :saveSubmitIndex="saveSubmitIndex" @setSubmit="setSubmit"></PositiveIndicationDistribution>
        </template>
        <!-- 历次检查对比 -->
        <template v-if="item.rid === '4'">
          <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-eadline ms-headline-scroll" style="margin-top: 14px;"></ms-headline>
          <ComparisonofPreviousInspections :rid="rid" :saveSubmitIndex="saveSubmitIndex" @setSubmit="setSubmit"></ComparisonofPreviousInspections>
        </template>
      </div>
    </div>
    <!-- 右侧步骤条 -->
    <div class="components-report-analysis-index-right">
      <div class="components-report-analysis-index-right-content">
        <div class="components-report-analysis-index-right-content-line"></div>
        <div class="components-report-analysis-index-right-content-item" v-for="(item, index) in activities" :key="index">
          <i class="circle" :class="{ 'circle-active': scrollIndex === index }"></i>
          <a :href="`#anchor${item.rid}`" @click.stop="tabScroll(item, index)">
            <span class="components-report-analysis-index-right-content-item-title" :class="{ 'circle-title': scrollIndex === index }">
              {{ item.label }}
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import BaseInfo from './BaseInfo.vue'
import TestedPopulation from './TestedPopulation.vue'
import PackageAnalysis from './PackageAnalysis.vue'
import PositiveIndicationDistribution from './PositiveIndicationDistribution.vue'
import ComparisonofPreviousInspections from './ComparisonofPreviousInspections.vue'
export default {
  name: 'ReportAnalysisIndex',
  props: { rid: {}, saveSubmitIndex: {} },
  components: { BaseInfo, TestedPopulation, PackageAnalysis, PositiveIndicationDistribution, ComparisonofPreviousInspections },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      commonActives: [{ rid: '0', label: '基本信息', checked: true, disabled: true }],
      activities: [],
      scrollIndex: 0
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    saveSubmitIndex: {
      handler() {
        const rids = this.activities.map(item => item.rid)
        this.$emit('setSubmit', { rids, ridsbl: true })
      }
    }
  },
  created() {},
  mounted() {
    // 监听滚动事件
    this.$nextTick(() => {
      this.$refs.scrollWrap.addEventListener('scroll', this.onScroll, true)
    })
  },
  methods: {
    setSubmit(data) {
      this.$emit('setSubmit', data)
    },
    //传值给阳性指征
    valueToYxzz(data) {
      this.$refs.indicationDistribution && this.$refs.indicationDistribution[0].setMsFormData(data)
    },

    // 获取要展示的模块的内容
    setShowReview(reportAnalysisList) {
      const list = reportAnalysisList.filter(e => e.checked)
      this.activities = this.commonActives.concat(list)
    },
    // 滚动监听器
    onScroll() {
      // 获取所有锚点元素
      const navContents = document.querySelectorAll('.ms-headline-scroll')
      // 所有锚点元素的 offsetTop
      const offsetTopArr = []
      navContents.forEach(item => {
        offsetTopArr.push(item.offsetTop - 134)
      })
      // 获取当前文档流的 scrollTop
      const scrollTop = this.$refs.scrollWrap.scrollTop || document.body.scrollTop
      // 定义当前点亮的导航下标
      let navIndex = 0
      for (let n = 0; n < offsetTopArr.length; n++) {
        if (scrollTop >= offsetTopArr[n]) {
          navIndex = n
        }
      }
      this.scrollIndex = navIndex
    },
    // 锚点 平滑滚动
    tabScroll(item, index) {
      this.scrollIndex = index
      // document.getElementById(`anchor${item.rid}`).scrollIntoView({
      //   block: 'start',
      //   behavior: 'instant'
      // })
    },
    // 获取tab数据配置
    getConfigList() {}
  },
  destroy() {
    // 移除监听器
    this.$refs.scrollWrap.removeEventListener('scroll', this.onScroll)
  }
}
</script>

<style lang="less" scoped>
.placeholder {
  width: 100%;
  padding: 16px;
  margin-bottom: 14px;
  background: #fff;
  &:last-of-type {
    // margin-bottom: 0;
  }
}
.placeholder1 {
  width: 100%;
  margin-bottom: 14px;
  background: #fff;
}

/* 设置浏览器滚动条滚动的速度 */
html,
body {
  scroll-behavior: smooth; /* 平滑的/平缓的 */
}
.components-report-analysis-index {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  height: 100%;
  padding: 12px;
  background-color: #f2f7f9;
  &-left {
    flex: 1;
    height: 100%;
    overflow-y: scroll;
    scroll-snap-type: both mandatory;
    scroll-snap-align: center;
  }
  &-right {
    box-sizing: border-box;
    width: 200px;
    height: 100%;
    padding: 30px 16px;
    background: #fff;
    &-content {
      position: relative;
      &-line {
        position: absolute;
        left: 6px;
        z-index: 0;
        width: 1px;
        height: 100%;
        border: 1px solid #dfdfdf;
      }
    }
    &-content-item {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      margin-bottom: 50px;
      .circle {
        display: inline-block;
        width: 14px;
        height: 14px;
        margin-right: 20px;
        background: #fff;
        border: 3px solid #2a50d7;
        border-radius: 50%;
        opacity: 0;
      }
      .circle-active {
        opacity: 1;
      }
      &-title {
        font-size: 16px;
        font-weight: 400;
        line-height: 16px;
        color: #191919;
        cursor: pointer;
      }
      .circle-title {
        font-family: 'PingFang SC', 'PingFang SC-Medium';
        font-size: 16px;
        font-weight: 500;
        line-height: 16px;
        color: #2a50d7;
      }
    }
  }
}
</style>
<style lang="less"></style>
