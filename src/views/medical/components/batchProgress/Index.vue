<template>
  <div class="register-progress-index">
    <el-dialog custom-class="ms-dialog" title="信息导入" width="500px" :visible.sync="progressVisible" v-if="refresh" append-to-body :close-on-click-modal="false" @closed="cancel">
      <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: calc(100% - 34px)">
        <div class="register-progress-index-content">
          <div :class="imageReviewClass">
            <img :src="imageReview" alt="" />
          </div>
          <div class="register-progress-index-content-info">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
          <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
        </div>
      </ms-scrollbar-y>
    </el-dialog>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
export default {
  name: 'RegisterBatchProgressIndex',
  data() {
    return {
      totalNum: 1,
      progressNum: 0,
      isError: false,
      title: '信息导入',
      progressIndex: 0,
      progressVisible: false,
      refresh: false,
    }
  },
  computed: {
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'register-progress-index-content-image1' : 'register-progress-index-content-image2'
      return className
    },
    // 显示图片
    imageReview() {
      const pathUrl = this.success || this.isError ? require('@/assets/ico/img_successful.svg') : require('@/assets/ico/img_waiting.svg')
      return pathUrl
    },
    // 进度条
    percent() {
      return Number(
        new BigNumber(this.progressNum || 0)
          .div(new BigNumber(this.totalNum))
          .times(100)
          .toFormat(0) || 0
      )
    },
    // 完成
    success() {
      return this.progressNum === this.totalNum ? true : false
    },
    // 信息提示
    promptInfo() {
      return !this.success && !this.isError ? '当前导入数据较多，请耐心等待' : '信息导入完成'
    },
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    // 打开弹窗
    setShow(totalNum) {
      this.progressVisible = true
      this.refresh = true
      this.progressNum = 0
      this.progressIndex = 0
      this.totalNum = totalNum
    },
    // 设置进度条进度
    setData(progressNum, isError) {
      this.progressNum = progressNum
      this.isError = isError
    },
    cancel() {
      this.progressVisible = false
      this.refresh = false
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.register-progress-index {
  -webkit-app-region: no-drag !important;
  &-tip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    background: #22548c;
    padding: 0 12px;
    box-sizing: border-box;
    position: relative;
    z-index: 10000;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-content {
    width: 100%;
    height: 100%;
    padding: 16px 90px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    -webkit-app-region: no-drag !important;
    font-size: 12px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    &-image1 {
      width: 60px;
      height: 60px;
    }
    &-image2 {
      width: 99px;
      height: 100px;
    }
    &-info {
      font-size: 14px;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      text-align: left;
      color: #374459;
      line-height: 14px;
      margin: 12px auto;
    }
    &-success {
      font-size: 14px;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      text-align: left;
      color: #374459;
      line-height: 14px;
      margin: 22px auto;
    }
    .ms-el-progress {
      width: 100% !important;
      margin-top: 12px;
    }
    .ms-checkbox-group {
      text-align: center;
      margin-bottom: 12px;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
  // 打印预览弹框
}
</style>
