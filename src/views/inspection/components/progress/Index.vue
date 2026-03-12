<template>
  <!-- 主检批量合格进度条弹出框 -->
  <div class="batch-progress-popup-index">
    <el-dialog custom-class="ms-dialog" title="批量操作" :before-close="handleClose" append-to-body :width="showError ? '650px' : '500px'" :destroy-on-close="true" :visible.sync="batchProgressPopupForm.visible" :show-close="batchProgressPopupForm.dialogType === '2'" :close-on-click-modal="false" :close-on-press-escape="false" v-el-drag>
      <div class="batch-submit-waiting" v-if="!showError">
        <div>
          <img v-if="batchProgressPopupForm.dialogType === '1'" src="../../../../assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="batchProgressPopupForm.dialogType === '2'" src="../../../../assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="batchProgressPopupForm.dialogType === '1'">处理中 ({{ batchProgressPopupForm.finishSize }}/{{ batchProgressPopupForm.dataSize }}) …</div>
        <div v-if="batchProgressPopupForm.dialogType === '2'">批量处理成功 ({{ batchProgressPopupForm.successSize }}/{{ batchProgressPopupForm.dataSize }})</div>
        <div>
          <el-progress v-if="batchProgressPopupForm.dialogType === '1'" :percentage="batchProgressPopupForm.percentage" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="batchProgressPopupForm.dialogType === '2'" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
        </div>
      </div>
      <div class="layout-batch-failure-index-box" v-if="showError">
        <div class="layout-batch-failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F"></i>
          <span>共批量操作&nbsp;{{ batchProgressPopupForm.dataSize }}&nbsp;人，其中&nbsp;{{ batchProgressPopupForm.failList.length }}&nbsp;人批量操作失败</span>
        </div>
        <el-table class="ms-table ms-table-error" ref="msTable" style="width: 100%" height="300px" row-key="bhkitmcombiCode" :data="batchProgressPopupForm.failList" border stripe>
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column prop="bhkCode" label="体检编号" width="150" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          <el-table-column prop="personName" label="人员姓名" width="90" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          <el-table-column prop="failureReason" label="失败原因" min-width="200" align="left">
            <template slot-scope="scope">
              <div style="white-space:pre-wrap">
                {{ scope.row.failureReason }}
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div slot="footer" class="dialog-footer" v-if="showError">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="closeBatchSubmitDialog">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'batchProgressPopupIndex',
  components: {},
  props: {
    progresspopup: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      showError: false,
      batchProgressPopupForm: {
        visible: false,
        dialogType: '1',
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      }
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    progresspopup: {
      handler(newV) {
        this.batchProgressPopupForm.visible = newV.visible
        this.batchProgressPopupForm.percentage = newV.percentage
        this.batchProgressPopupForm.finishSize = newV.finishSize
        this.batchProgressPopupForm.successSize = newV.successSize
        this.batchProgressPopupForm.dataSize = newV.dataSize
        this.batchProgressPopupForm.failList = newV.failList
        if (this.batchProgressPopupForm.finishSize >= this.batchProgressPopupForm.dataSize) {
          this.batchProgressPopupForm.dialogType = '2'
          if (this.batchProgressPopupForm.successSize !== this.batchProgressPopupForm.dataSize && this.batchProgressPopupForm.failList) {
            this.showError = true
          }
        } else {
          this.batchProgressPopupForm.dialogType = '1'
          this.showError = false
        }
        this.batchProgressPopupForm.percentage = parseInt((this.batchProgressPopupForm.finishSize / this.batchProgressPopupForm.dataSize) * 100 + '')
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleClose() {
      this.batchProgressPopupForm.visible = false
      this.$emit('close1')
    },
    // 关闭回调事件
    closeBatchSubmitDialog() {
      this.batchProgressPopupForm.visible = false
      this.$emit('close')
    }
  },
  beforeDestroy() {
    // 清空数组
    this.batchProgressPopupForm.failList && this.batchProgressPopupForm.failList.splice(0, this.batchProgressPopupForm.failList.length)
  }
}
</script>

<style lang="less" scoped>
.batch-submit-waiting {
  width: 100%;
  height: 205px;
  padding: 16px;
  > div {
    width: 100%;
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: bold;
    text-align: center;
    user-select: none;
  }
  .error-mess {
    color: #ff404f;
  }
  > div:last-child {
    width: 315px;
    margin: auto;
    margin-top: 23px;
    text-align: center;
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
  }
}
.layout-batch-failure-index {
  &-box {
    &-title {
      padding: 8px 12px;
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #ff404f;
      background: #fff4f4;
      > i {
        position: relative;
        top: 1px;
        margin-right: 5px;
      }
    }
  }
}
</style>
