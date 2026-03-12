<template>
  <div class="registration-management-progress-index">
    <el-dialog custom-class="ms-dialog" title="职业转福利" width="500px" :visible.sync="progressVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancel">
      <div class="registration-management-progress-index-content">
        <div :class="imageReviewClass">
          <img :src="imageReview" alt="" />
        </div>
        <div class="registration-management-progress-index-content-info">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
        <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tool from '../js/tool'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
export default {
  name: 'OccToWelfProgressIndex',
  data() {
    return {
      api: this.$store.state.api,
      totalNum: 1,
      progressNum: 0,
      submitList: [],
      isError: false,
      title: '职业转福利',
      layout: '',
      progressIndex: 0,
      progressVisible: false,
      refresh: false,
      failList: []
    }
  },
  watch: {},
  computed: {
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'registration-management-progress-index-content-image1' : 'registration-management-progress-index-content-image2'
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
      return !this.success && !this.isError ? '职业转福利中' : '职业转福利完成'
    }
  },
  beforeCreate() {},
  mounted() {},
  beforeDestroy() {},
  methods: {
    setShow(bhkIdList) {
      this.progressVisible = true
      this.refresh = true
      this.progressNum = 0
      this.progressIndex = 0
      this.submitList = [...bhkIdList]
      this.totalNum = this.submitList.length
      this.failList = []
      // 提交
      this.registerApi()
    },
    // 递归调取接口
    async registerApi() {
      try {
        const rid = this.submitList[this.progressIndex]
        const data = await Tool.requestOccToWel(this, rid)
        this.progressNum += 1
        this.isError = false
        if (data.type === '01') {
          this.failList.push({
            bhkCode: (data.failure && data.failure.bhkCode) || '',
            failureReason: (data.failure && data.failure.failureReason) || '',
            personName: (data.failure && data.failure.personName) || ''
          })
        }
      } catch (err) {
        this.isError = true
        this.$msSystem.message(err, 'error')
      }
      if (this.progressIndex === this.submitList.length - 1) {
        this.progressNum = this.submitList.length
        // 更新失败原因
        if (this.failList.length) {
          this.$emit('reviewFail', this.failList)
        } else {
          this.$msSystem.message('更新成功', 'success')
        }
        this.progressVisible = false
        this.refresh = false
        this.$emit('refresh')
        return
      }
      this.progressIndex += 1
      this.registerApi()
    },
    cancel() {
      this.progressVisible = false
      this.refresh = false
      this.$emit('refresh')
    }
  }
}
</script>

<style lang="less" scoped>
.registration-management-progress-index {
  -webkit-app-region: no-drag !important;
  &-tip {
    position: relative;
    z-index: 10000;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    padding: 0 12px;
    background: #22548c;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 16px 90px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    -webkit-app-region: no-drag !important;
    &-image1 {
      width: 60px;
      height: 60px;
    }
    &-image2 {
      width: 99px;
      height: 100px;
    }
    &-info {
      margin: 12px auto;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px;
      font-weight: 500;
      line-height: 14px;
      color: #374459;
      text-align: left;
    }
    &-success {
      margin: 22px auto;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px;
      font-weight: 500;
      line-height: 14px;
      color: #374459;
      text-align: left;
    }
    .ms-el-progress {
      width: 100% !important;
      margin-top: 12px;
    }
  }
}
</style>
