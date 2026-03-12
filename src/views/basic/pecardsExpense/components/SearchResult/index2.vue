<template>
  <div class="search-result-index">
    <div style="flex:1;height:0">
      <el-table class="ms-table" style="width:100%;" :key="tableKey" row-key="rid" height="100%" ref="dataTable" :data="dataList" stripe border highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList2, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @current-change="currentRowChange">
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
        </template>
        <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList2" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'sendType'">
              {{
                getLabel(scope.row.sendType, [
                  { value: 1, label: '个人' },
                  { value: 2, label: '企业' }
                ])
              }}
            </template>
            <template v-else-if="header.prop === 'billType'">
              {{ scope.row.billType === 1 ? scope.row.invoiceNo : scope.row.receiptNo }}
            </template>
            <template v-else-if="header.prop === 'billState'">
              {{
                getLabel(scope.row.billState, [
                  { value: 0, label: '已收费' },
                  { value: 1, label: '已作废' }
                ])
              }}
            </template>
            <template v-else>
              {{ scope.row[header.prop] }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList2, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <el-pagination class="ms-pagination ms-big-pagination" background @current-change="handleCurrentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size="pageSize" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录</span>
    </el-pagination>
  </div>
</template>
<script>
export default {
  name: 'SearchResultIndex2',
  props: { ifSelectCurrentPage: { type: Boolean, default: false } },
  data() {
    return {
      api: this.$store.state.api,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      searchData: {},
      currentPage: 1,
      pageSize: 18,
      total: 0,
      dataList: [],
      tableHeaderList2: [
        { prop: 'sendType', label: '发卡对象', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTime', label: '发卡时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgAmo', label: '卡面金额', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'cardNum', label: '发卡数量', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'billType', label: '票据号码', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'payUnit', label: '缴费抬头', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgType', label: '付款方式', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'billState', label: '票据状态', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true }
      ],
      selectRow: null,
      selectList: []
    }
  },
  watch: {
    ifSelectCurrentPage() {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, 0)
      this.getCheckDataList()
      if (this.ifSelectCurrentPage) {
        this.getAllDataList()
      }
    }
  },
  created() {},
  computed: {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList2', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // 查询结果列表
    getSearchResult(searchData) {
      this.searchData = JSON.parse(JSON.stringify(searchData))
      this.getDataList(true)
    },
    getDataList(clear) {
      if (clear) {
        this.currentPage = 1
      }
      const param = {
        ...this.searchData,
        currentPage: this.currentPage
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getTjExamCardSendList-1',
        param,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, res.tjExamCardSendList, res.tjExamCardSendCount, clear)
          this.total = res.tjExamCardSendCount
          this.pageSize = res.pageSize
          if (this.selectRow?.rid) {
            const d = this.dataList.find(e => e.rid === this.selectRow.rid)
            if (!d) {
              this.selectRow = null
              this.$emit('changeRow', this.selectRow)
            }
          }
        },
        this.error
      )
    },
    // 当前页码
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage
      this.$emit('update:ifSelectCurrentPage', false)
      this.getDataList(false)
    },
    // 获取label展示
    getLabel(value, options) {
      let label = ''
      if (value != null && Array.isArray(options)) {
        label = options.find(item => item.value === value)?.label || ''
      }
      return label
    },
    // 当前行
    currentRowChange(row) {
      this.selectRow = row
      this.$emit('changeRow', row)
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      if (checkType == '2') {
        this.getAllDataList()
      } else if (checkType == '0') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, 0)
      }
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.getAllDataList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    getAllDataList() {
      const param = {
        ...this.searchData
      }
      if (this.ifSelectCurrentPage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
        param.currentPage = this.currentPage
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getTjExamCardSendList-1',
        param,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type === '00') {
            if (this.ifSelectCurrentPage) {
              this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, res.tjExamCardSendList)
            } else {
              this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, res.tjExamCardSendList)
              setTimeout(() => {
                this.getCheckDataList()
              }, 500)
            }
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        this.error
      )
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.selectList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      this.$emit('eventChecked', this.selectList)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>
<style lang="less" scoped>
.search-result-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100% - 25px) !important;
}
</style>
