<template>
  <div>
    <el-dialog class="charge-detail-index-dialog" custom-class="ms-dialog standard-dialog" title="详细信息" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body v-el-drag-dialog top="5vh">
      <div class="dialog-content">
        <!-- <ms-scrollbar-y style="width: 100%; height: 100%;"> -->
        <div>
          <ms-headline title="人员情况"></ms-headline>
          <div style="flex:1;height:0">
            <el-table height="100%" class="ms-table" :key="tableKey" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'bhkCode'">{{ scope.row.bhkCode }}</template>
                  <template v-if="header.prop === 'peDate'">{{ scope.row.peDate && scope.row.peDate.slice(0, 10) }}</template>
                  <template v-if="header.prop === 'personName'">{{ scope.row.personName }}</template>
                  <template v-if="header.prop === 'bhkschNames'">{{ scope.row.bhkschNames }}</template>
                  <template v-if="header.prop === 'benchPriceSum'">{{ scope.row.benchPriceSum }}</template>
                  <template v-if="header.prop === 'amoutReceivableSum'">{{ scope.row.amoutReceivableSum }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <div>
          <ms-headline title="收费明细" style="border-top:1px solid rgba(222, 230, 238, 1);"></ms-headline>
          <div style="flex:1;height:0">
            <el-table height="100%" class="ms-table" :key="tableKey1" style="width: 100%;" row-key="rid" :data="dataList1" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderList1, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList1" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'chgitmName'">{{ scope.row.chgitmName }}</template>
                  <template v-if="header.prop === 'benchPrice'">{{ scope.row.benchPrice }}</template>
                  <template v-if="header.prop === 'cnum'">{{ scope.row.cnum }}</template>
                  <template v-if="header.prop === 'amoutReceivable'">{{ scope.row.amoutReceivable }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderList1, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <!-- </ms-scrollbar-y> -->
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschNames', label: '体检套餐', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'benchPriceSum', label: '原价', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivableSum', label: '应收金额', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList1: [
        { prop: 'chgitmName', label: '收费项目', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPrice', label: '原价', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'cnum', label: '数量', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '应收金额', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList1: []
    }
  },
  // 方法集合
  methods: {
    closeDialog() {
      this.dataList = []
      this.dataList1 = []
    },
    showDialog(rid) {
      this.dialogVisible = true
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey1 = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.$store.commit('ROUTER_LOADING', true)

        this.$msSystem.get(this.api + '/npe/findChgRecordInfo-1', { rid }, true, true, this.findChgRecordInfoSuccess)
      })
    },
    findChgRecordInfoSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.bhkList
        this.dataList1 = data.chgsubList
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {}
}
</script>

<style lang="less" scoped>
.dialog-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #f2f7f9 !important;
  > div {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
  }
}
/deep/.el-table__body tr:last-of-type td {
  // border-bottom: 1px solid #e3e7ed !important;
}
/deep/.ms-table .el-table__empty-block {
  background: #f2f7f9 !important;
}
</style>
