<template>
  <div class="personnel-import-index">
    <div class="personnel-import-index-query-box">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" inline>
        <el-form-item label="企业名称">
          <el-input class="ms-input" style="width:256px !important" :value="rawData.fkByCrptId.crptName" disabled></el-input>
        </el-form-item>
        <el-form-item>
          <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Check-L" @click="finish">
            完成制单
          </el-button>
        </el-form-item>
        <el-form-item>
          <el-checkbox class="ms-checkbox" v-model="msForm.ifExport">导出套餐清单</el-checkbox>
        </el-form-item>
        <!-- <el-form-item>
          <el-checkbox class="ms-checkbox" v-model="msForm.ifCheck">套餐需要审核</el-checkbox>
        </el-form-item> -->
      </el-form>
    </div>
    <div class="personnel-import-index-table-box">
      <el-table class="ms-table" height="100%" :data="rawData.bhkschList || []" border stripe :row-class-name="({ row }) => (row.hasError ? 'qualify-class' : '')">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin: 50px auto !important" :type="2"></empty-index>
        </template>
        <el-table-column v-for="header in tableHeaderList" :key="header.prop" :label="header.label" class-name :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
          <template slot-scope="{ row, column }">
            <span v-if="column.property === 'expoHazards'">{{ row.expoHazards && row.expoRaHazards ? `${row.expoHazards};${row.expoRaHazards}` : `${row.expoHazards || ''}${row.expoRaHazards || ''}` }}</span>
            <span v-else>{{ row[column.property] }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Confirmation',
  components: {},
  props: {
    rawData: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      baseUrl: this.$store.state.baseUrl,
      msForm: {
        ifExport: true,
        ifCheck: false
      },
      tableHeaderList: [
        { prop: 'progName', label: '套餐名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workStateName', label: '在岗状态', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'expoHazards', label: '危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '原价', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'agreeAmount', label: '协议金额', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkitmcombiStr', label: '项目组合', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgitmStr', label: '收费项目', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
      ]
    }
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    finish() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('确认是否完成制单？', '提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          this.save()
        })
        .catch(() => {})
    },
    // 保存
    save() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/updateBatchStatusList-1',
        { rid: this.rawData.rid, progress: 5, ...this.msForm },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.message('保存成功！', 'success')
          if (this.msForm.ifExport) {
            this.exportPackages()
          }
          this.$parent.exit()
        },
        this.error
      )
    },
    exportPackages() {
      const idList = this.rawData.bhkschList.map(item => item.rid)
      if (!idList.length) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/bhkschExportUid-1',
        { idList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`套餐清单${time}.xls`, this.api + '/npe/bhkschExportExcel-0?uid=' + data.uid)
        },
        this.error
      )
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.personnel-import-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query-box {
    display: flex;
    justify-content: space-between;
    padding: 0 18px;
    .ms-form {
      margin: 12px 0 4px;
      /deep/.select-work-state-index .select-work-state-select {
        width: 90px !important;
      }
    }
    .upload-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      i {
        margin-right: 5px;
        color: #2683eb;
      }
    }
    .el-divider {
      height: 20px;
      margin: 4px 10px 0 0;
      background: #c6cfde;
    }
    .query-box-right {
      display: flex;
      align-items: center;
    }
    /deep/.ms-button-radius-fir {
      color: #000 !important;
      border-right: 1px solid transparent !important;
      border-radius: 3px 0 0 3px !important;
      &:hover {
        border-right: 1px solid var(--buttonTextIcon28HoverBorderColor) !important;
      }
    }
    /deep/ .ms-button-radius-sec {
      border-radius: 0 3px 3px 0 !important;
    }
    /deep/.ms-button-radius-fir {
      .icon_op-download-F {
        margin-right: 4px;
        font-size: 13px !important;
      }
    }
  }
  &-table-box {
    position: relative;
    flex: 1;
    width: 100%;
    overflow-y: auto;
  }
  &-tips-box {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 45px;
    padding: 0 18px;
    border-top: 1px solid #c6cfde;
    &-num {
      color: #ff404f;
    }
    &-span {
      margin-left: 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #1369c9;
      cursor: pointer;
    }
    &-icon {
      width: 16px;
      height: 16px;
      vertical-align: middle;
    }
    .icon_op-Message-F {
      margin-right: 4px;
      color: #ed9642;
      vertical-align: middle;
    }
    &-inf0 {
      margin: 0 8px 0 5px;
      color: #58708e;
    }
  }
  // table列表错误行背景色
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    &-icon {
      margin-right: 1 px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 14px !important;
      font-weight: 400 !important;
      line-height: 26px !important;
      color: #f00 !important;
      vertical-align: middle !important;
    }
    &::before {
      height: 1px !important;
      background-color: #e3e7ed;
    }
    .el-table__body-wrapper {
      height: calc(100% - 32px) !important;
    }
    .el-table__body tr {
      &.qualify-class td,
      &.el-table__row--striped.qualify-class td {
        background-color: #ffebf0 !important;
      }
      td:last-child {
        .cell {
          overflow: hidden !important;
        }
      }
    }
    .error-class {
      color: #ff404f !important;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
  .ms-sign {
    line-height: 16px !important;
  }
}
</style>
