<template>
  <div class="com-progress-index">
    <el-dialog custom-class="ms-dialog" :title="ifIssueFlag ? '报告发放' : '批量撤销'" width="600px" :visible.sync="progressShow" :close-on-click-modal="false">
      <div class="batch-submit-waiting">
        <div>
          <img v-if="msForm.dialogType === '2'" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="msForm.dialogType === '3'" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="msForm.dialogType === '2'">处理中 ({{ msForm.finishSize }}/{{ msForm.dataSize }}) …</div>
        <div v-if="msForm.dialogType === '3'">{{ ifIssueFlag ? '' : '撤销' }}报告发放处理成功 ({{ msForm.dataSize }}/{{ msForm.dataSize }})</div>
        <div>
          <el-progress v-if="!isError" :percentage="100" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="msForm.dialogType === '3'" class="ms-button ms-button-secondary-28" @click="eventDialogCancel">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ComProgressIndex',
  data() {
    return {
      progressShow: false,
      ifIssueFlag: false,
      isError: false,
      msForm: {
        dialogType: '2',
        dataSize: 1,
        finishSize: 0,
        percentage: 0,
      },
    }
  },
  methods: {
    setShow(type, dataList) {
      this.msForm.dataSize = dataList.length
      this.progressShow = true
      this.ifIssueFlag = type
    },
    // 设置msForm
    setMsForm(index) {
      this.msForm.dialogType = index
    },
    // 发放接口报错
    setError(flag) {
      this.isError = flag
    },
    // 发放弹框取消
    eventDialogCancel() {
      this.progressShow = false
    },
  },
}
</script>

<style lang="less" scoped>
.com-progress-index {
  .batch-submit-waiting {
    height: 205px;
    width: 100%;
    padding: 16px;
    & > div {
      width: 100%;
      text-align: center;
      margin-bottom: 12px;
      font-size: 14px;
      font-weight: bold;
      user-select: none;
    }
    & > div:last-child {
      width: 315px;
      margin: auto;
      margin-top: 23px;
      /deep/ .el-progress-bar__inner {
        background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
      }
      & > button {
        bottom: 16px;
        left: 50%;
        transform: translate(-50%, 0);
        position: absolute;
      }
    }
  }
}
</style>
