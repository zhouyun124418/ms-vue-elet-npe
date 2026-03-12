<template>
  <!-- 批量提交弹窗 -->
  <div class="layout-batch-failure-index">
    <el-dialog custom-class="ms-dialog" :title="failList.length === 0 ? '批量提交' : '提交失败'" width="650px" height="400px" :visible.sync="pltjVisible" :show-close="failList.length !== 0" :close-on-click-modal="false" @closed="cancelDia" v-el-drag top="5vh">
      <div class="layout-batch-success-index-box" v-if="failList.length === 0">
        <img src="@/assets/images/dept_exam/img_waiting.svg" width="150" height="150" />
        <div>批量处理中…</div>
      </div>
      <div class="layout-batch-failure-index-box" v-if="failList.length">
        <div class="layout-batch-failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F" style="margin-right: 6px;"></i>
          <span>以下{{ failList.length }}人结果录入提交失败</span>
        </div>
        <el-table class="ms-table ms-table-export" ref="msTable" style="width: 100%" height="447px" row-key="bhkitmcombiCode" :data="failList" border stripe>
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column prop="bhkCode" label="体检编号" width="150" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          <el-table-column prop="personName" label="人员姓名" width="90" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          <el-table-column prop="failureReason" label="失败原因" min-width="200" align="left"></el-table-column>
        </el-table>
      </div>
      <div v-if="failList.length" slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-text-icon-28" @click="cancelDia">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PlTjDia',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      pltjVisible: false,
      failList: [],
      plTjParams: {}
    }
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    error() {
      this.$msSystem.message(`批量提交失败`, 'error')
    },
    pltjSubmit() {
      this.$msSystem.postJson(
        this.api + '/npe/batchSubmitDeptBhksubList-1',
        this.plTjParams,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message('批量提交成功', 'success')
            this.pltjVisible = false
            this.$emit('replaceCx')
          } else if (data.type === '01') {
            this.failList = data.failure || []
            this.$msSystem.message(data.mess || '批量提交失败', 'error')
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.pltjVisible = false
          }
        },
        this.error
      )
    },
    // 取消
    cancelDia() {
      this.pltjVisible = false
      this.$emit('replaceCx')
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(plTjObj = {}) {
      this.failList = []
      this.plTjParams = plTjObj
      this.pltjVisible = true
      this.pltjSubmit()
    }
  },
  beforeDestroy() {
    // 清空数组
    this.checkedList && this.checkedList.splice(0, this.checkedList.length)
    this.failList && this.failList.splice(0, this.failList.length)
  }
}
</script>

<style lang="less" scoped>
.layout-batch-success-index-box {
  padding: 15px 0;
  text-align: center;
}
.layout-batch-failure-index {
  &-box {
    &-title {
      display: flex;
      align-items: center;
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
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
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
