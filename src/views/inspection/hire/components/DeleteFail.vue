<template>
  <div class="layout-batch-failure-index">
    <!-- 批量撤销弹窗 -->
    <el-dialog class="dialog" custom-class="ms-dialog" title="批量撤销" width="530px" :visible.sync="combVisible" :close-on-click-modal="false" @close="closeBatchSubmitDialog" :show-close="false" @open="openBatchSubmitDialog" v-el-drag>
      <div class="batch-submit-waiting">
        <div>
          <img v-if="progressType == 0" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="progressType == 1" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="progressType == 0">撤销中 ({{ progressIndex }}/{{ sourceRidList.length }}) …</div>
        <div v-if="progressType == 1">批量撤销成功 ({{ progressSuccessNum }}/{{ sourceRidList.length }})</div>
        <div>
          <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="progressType == 1" class="ms-button ms-button-secondary-28" @click="combVisible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>

    <el-dialog custom-class="ms-dialog" title="撤销失败" width="50%" height="400px" :visible.sync="itemVisible" :close-on-click-modal="false" @close="itemVisibleClose" v-el-drag>
      <div class="layout-batch-failure-index-box">
        <div class="layout-batch-failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F"></i>
          <span>以下{{ errorList.length }}缺项撤销失败</span>
        </div>
        <el-table class="ms-table ms-table-export" ref="msTable" style="width: 100%" height="447px" row-key="bhkitmcombiCode" :data="errorList" border stripe>
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column prop="bhkcode" label="体检编号" width="130" header-align="center" align="left" show-overflow-tooltip></el-table-column>
          <el-table-column prop="personNameLike" label="人员姓名" min-width="200" header-align="center" align="left" show-overflow-tooltip></el-table-column>
          <el-table-column prop="mess" label="撤销失败原因" min-width="300" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        </el-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="itemVisible = false">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
export default {
  name: 'LayoutBatchFailureIndex',
  props: ['selectRowList'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      combVisible: false,
      progressType: 0,
      sourceRidList: [],
      percentage: 0,
      progressIndex: 0,
      progressSuccessNum: 0,
      deptIdList: [],
      errorList: [],
      itemVisible: false,
      type: 0
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
  mounted() {},
  methods: {
    openBatchSubmitDialog() {
      this.errorList = []
      this.request()
    },
    async request() {
      await new Promise((resolve, reject) => {
        this.$msSystem.get(
          this.api + '/npe/revokePracticeDgn-1',
          {
            rid: this.sourceRidList[this.progressIndex],
            ifReserveJdgDat: this.type == 1 ? true : false
          },
          true,
          true,
          res => {
            if (res.type != '00') {
              let obj = this.selectRowList.find(item => item.dgnId === this.sourceRidList[this.progressIndex])
              this.errorList.push({ bhkcode: obj.bhkCode, personNameLike: obj.personName, mess: res.mess })
              resolve()
              return
            }
            this.progressSuccessNum += 1
            resolve()
          }
        )
      })
      if (this.progressIndex === this.sourceRidList.length - 1) {
        this.percentage = 100
        this.progressType = 1
        if (this.errorList.length > 0) {
          this.setClearTime()
          this.time = setTimeout(() => {
            this.itemVisible = true
            this.combVisible = false
          }, 0)
        }
        return
      }
      this.progressIndex += 1
      this.percentage = Number(
        new BigNumber(this.progressIndex)
          .div(this.sourceRidList.length)
          .times(100)
          .toFixed()
      )
      this.request()
    },
    itemVisibleClose() {
      this.errorList = []
      this.$parent.refresh()
    },
    setClearTime() {
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
    },
    closeBatchSubmitDialog() {
      this.progressType = 0
      this.sourceRidList = []
      this.percentage = 0
      this.progressIndex = 0
      this.progressSuccessNum = 0
      this.deptIdList = []
      this.errorList.length === 0 && this.$parent.refresh()
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
/deep/.el-dialog.ms-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  margin-top: 0 !important;
  transform: translate(-50%, -50%) !important;
}
.layout-batch-failure-index {
  &-box {
    &-title {
      padding: 8px 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #ff404f;
      background: #fff4f4;
    }
  }
  /deep/.ms-table {
    .el-table__body tr:last-of-type td {
      border-bottom: 1px solid #e3e7ed !important;
    }
    th.el-table__cell > .cell {
      padding: 0 0 0 4px !important;
    }
    .el-table__body tr td {
      padding: 0 !important;
    }
  }
}
</style>

<style lang="less">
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
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
    > button {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
    }
  }
}
</style>
