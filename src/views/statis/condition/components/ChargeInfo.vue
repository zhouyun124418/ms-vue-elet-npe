<template>
  <div class="charge-info-index">
    <div class="charge-info-index-tip">
      <div class="tag"></div>
      结算状态
    </div>
    <div class="charge-info-index-content">
      <div>
        <div class="box-item">
          <span>结算状态:</span>
          {{ getStatus(chargeInfo.settStats) }}
        </div>
        <div class="box-item">
          <span>应收金额:</span>
          {{ chargeInfo.progAgreeAmountSum ? chargeInfo.progAgreeAmountSum : '--' }}
        </div>
        <div class="box-item">
          <span>实收金额:</span>
          {{ chargeInfo.amoutReceivableSum ? chargeInfo.amoutReceivableSum : '--' }}
        </div>
        <div class="box-item">
          <span>原价金额:</span>
          {{ chargeInfo.benchPriceSum ? chargeInfo.benchPriceSum : '--' }}
        </div>
      </div>
    </div>
    <div class="charge-info-index-tip">
      <div class="tag"></div>
      收费明细
    </div>
    <div class="table-box">
      <el-table class="ms-table" ref="msTable" style="width: 100%;" height="100%" row-key="rid" :key="tableKey" :data="dataList" border stripe highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :header-cell-style="{ textAlign: 'center', borderTop: '1px solid #c6cfde ' }">
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'settMethod'">
              <span v-if="scope.row.settMethod == 3">套餐（{{ selectRow.settMethod == 1 ? '后付费' : '预付费' }}）</span>
              <span v-else>{{ scope.row.settMethod == 1 ? '后付费' : scope.row.settMethod == 2 ? '预付费' : '套餐' }}</span>
            </template>
            <template v-else-if="header.prop === 'ifSett'">
              <div style="text-align:center">{{ scope.row.ifSett == 1 ? '是' : '否' }}</div>
            </template>
            <template v-else>
              <div v-if="scope.row[header.prop]" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChargeInfoIndex',
  props: {
    chargeInfo: {
      type: Object,
      default: () => {}
    },
    selectRow: {
      type: Object,
      default: () => {}
    }
  },
  components: {},
  data() {
    return {
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dataList: [],
      tableHeaderList: [
        { prop: 'chgitmName', label: '收费项目', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPrice', label: '单价', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'cnum', label: '数量', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmount', label: '协议金额', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reduAmount', label: '减免金额', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '应收金额', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settMethod', label: '收费方式', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifSett', label: '是否结算', headerAlign: 'center', align: 'center', width: '80', resizable: true }
      ]
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  // 获取vuex中套餐收费方式
  registerEditSettMethod() {
    return this.$store.state.RegisterEdit.registerEditSettMethod
  },
  watch: {
    chargeInfo: {
      handler(obj) {
        this.dataList = obj.bhkchgList ? obj.bhkchgList : []
      },
      deep: true
    }
  },
  methods: {
    getStatus(val) {
      if (val == undefined) {
        return '--'
      }
      let str = '--'
      if (val == 0) {
        str = '未结算'
      } else if (val == 1) {
        str = '部分结算'
      } else {
        str = '已结算'
      }
      return str
    }
  }
}
</script>

<style lang="less" scoped>
.charge-info-index {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding-top: 20px;
  // background: rgba(242, 247, 249, 1);
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 35px;
    padding-left: 14px;
    font-size: 12px;
    font-weight: bold;
    color: rgba(32, 41, 55, 1);
    .tag {
      width: 3px;
      height: 12px;
      margin-right: 5px;
      background: rgba(242, 149, 66, 1);
    }
  }
  &-content {
    box-sizing: border-box;
    padding-left: 20px;
    font-size: 12px;
    line-height: 24px;
    > div {
      display: flex;
      flex-wrap: wrap;
      .box-item {
        display: flex;
        align-items: center;
        margin-right: 20px;
        span {
          margin-right: 5px;
        }
      }
    }
  }
  .table-box {
    flex: 1;
    height: 0;
    /deep/ .ms-table {
      .el-table__body tr:last-child td {
        // border-bottom: 1px solid #c6cfde !important;
      }
    }
  }
}
</style>
