<template>
  <div class="report-compile-index">
    <!-- fastreport 预览-->
    <frprint :ref="frprintCompile"></frprint>
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @xz="eventAdd" @cx="eventSearch" @tj="eventOperate(1)" @sc="eventOperate(3)" @chex="eventOperate(2)" @xg="eventUpdate" @yl="eventPreview" @eventExit="eventModelOut" :layoutList="[2]"></action-index>
    <!-- 表单查询 -->
    <div class="report-compile-index-part-title">
      <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
    </div>
    <div class="report-compile-index-query">
      <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
        <el-form-item label-width="60px" label="报告状态">
          <el-checkbox-group v-model="msForm.reportStates">
            <el-checkbox class="ms-checkbox" label="1,3">待提交</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2,5">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" label="4">待签发</el-checkbox>
            <el-checkbox class="ms-checkbox" label="6">已签发</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item style="margin-left:26px" label-width="60px" label="用人单位">
          <unit-index ref="companySelect" :innerWidth="702" placeholder="请选择" clearable @eventCrptChange="eventCompanyChange"></unit-index>
        </el-form-item>
        <br />
        <el-form-item label-width="60px" label="报告编号">
          <el-input style="width:208px" class="ms-input" v-model="msForm.reportCode" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-left:13px" label-width="60px" label="编制日期">
          <ms-date-range @eventDateChange="eventDateChange" ref="msDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item style="margin-left:13px" label-width="60px" label="体检类型">
          <el-checkbox-group v-model="msForm.peTypes">
            <el-checkbox class="ms-checkbox" v-for="item in peTypeList" :key="item.key" :label="item.key">{{ item.value }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </div>
    <div class="report-compile-index-part-title">
      <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
    </div>
    <!-- 结果表格 -->
    <div class="report-compile-index-table">
      <div>
        <el-table class="ms-table report-table" ref="report-table" row-key="rid" style="width: 100%;" :data="tableDataList" :key="tableKey" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" height="100%" border stripe :header-cell-style="{ textAlign: 'center', background: '#DEE6EE' }" :cell-style="setCellStyle" :row-class-name="setTableRowClassName" @row-click="eventSelectionChange" :cell-class-name="cellstyle">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'reportNo'">
                <span>{{ scope.row.reportCode }}</span>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#1F83FB" v-if="scope.row.peType === 4">放射</ms-sign>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#E2564F" v-if="scope.row.reportState === 3 || scope.row.reportState === 5">退回</ms-sign>
              </template>

              <template v-else-if="header.prop === 'reportState'">
                {{ showStaus(scope.row.reportState) }}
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
    <div class="report-compile-index-pagebox">
      <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
    <children-report v-if="isShow" ref="childrenReportRef" @eventSearch="eventSearch"></children-report>
    <!-- 总结报告预览-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import ChildrenReport from '@/views/children/report/Index.vue'
export default {
  name: 'ReportCompileIndex',
  components: { ChildrenReport },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      frprintCompile: 'frprintCompile' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      menuCode: 'e2a6e8e68bf5ec0a',
      msForm: {
        reportStates: ['1,3'],
        reportCode: '',
        accUnitNameLike: '',
        peTypes: [3],
        documentDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'),
        documentDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        currentPage: 1
      },
      tableDataList: [],
      selectRow: {},
      peTypeList: [], //体检类型
      pageSize: 18,
      companyArr: [],
      total: 0,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'yl', disabled: true }
      ],
      ifClose: false,
      // 列选项数组
      tableHeaderList: [
        { prop: 'reportNo', label: '报告编号', width: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'accUnitName', label: '用人单位', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'documentDate', label: '编制日期', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateStart', label: '体检开始日期', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateEnd', label: '体检结束日期', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reportState', label: '状态', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'backReason', label: '退回原因', headerAlign: 'center', align: 'left', resizable: true }
      ],
      isShow: false
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    selectRow: {
      handler(newVal) {
        this.layoutActionList = [{ name: 'cx' }, { name: 'xz' }, { name: 'tj', disabled: true }, { name: 'xg', disabled: true }, { name: 'chex', disabled: true }, { name: 'sc', disabled: true }, { name: 'yl', disabled: true }]
        switch (newVal.reportState) {
          case 1:
          case 3:
            this.layoutActionList.forEach(item => {
              if (['chex', 'yl'].includes(item.name)) {
                this.$set(item, 'disabled', true)
              } else {
                this.$set(item, 'disabled', false)
              }
            })
            break
          case 2:
          case 5:
            this.layoutActionList.forEach(item => {
              if (['tj', 'xg', 'sc'].includes(item.name)) {
                this.$set(item, 'disabled', true)
              } else {
                this.$set(item, 'disabled', false)
              }
            })
            break
          case 4:
          case 6:
            this.layoutActionList.forEach(item => {
              if (['tj', 'xg', 'sc', 'chex'].includes(item.name)) {
                this.$set(item, 'disabled', true)
              } else {
                this.$set(item, 'disabled', false)
              }
            })
            break
        }
      },
      deep: true
    }
  },
  created() {
    this.getPeTypeList()
    this.eventSearch()
  },
  mounted() {
    this.$refs.msDateRange && this.$refs.msDateRange.setDate(this.msForm.documentDateStart, this.msForm.documentDateEnd)
    this.$msLocalStorage.addLocalStorage('name', this.$route.path)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    cellstyle({ row, column, rowIndex, columnIndex }) {
      if ((row.peType === 4 || row.reportState === 3 || row.reportState === 5) && column.label === '报告编号') {
        return 'bhkCodestyle'
      }
    },
    //时间格式
    formatDate(data) {
      return data ? data.split(' ')[0] : ''
    },
    // 显示状态
    showStaus(status) {
      let str = ''
      switch (status) {
        case 1:
        case 3:
          str = '待提交'
          break
        case 2:
        case 5:
          str = '待审核'
          break
        case 4:
          str = '待签发'
          break
        case 6:
          str = '已签发'
          break
      }
      return str
    },
    // 获取体检类型
    getPeTypeList() {
      Tools.peTypeList(this, data => {
        this.peTypeList = data.filter(item => {
          return item.key === 3 || item.key === 4
        })
      })
    },
    // 检索查询
    eventSearch(flag = true) {
      if (flag) {
        this.msForm.currentPage = 1
      }
      this.selectRow = {} //每次查询清空选中项
      const params = {
        ...this.msForm,
        reportStates: this.msForm.reportStates.length > 0 ? this.msForm.reportStates.join(',') : '1,2,3,4,5,6',
        peTypes: this.msForm.peTypes.length > 0 && this.msForm.peTypes.length !== 2 ? this.msForm.peTypes.join(',') : ''
      }
      for (const key in params) {
        if (!params[key]) {
          delete params[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getReportList-1', params, true, true, this.getTableList, this.onError)
    },
    getTableList(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      this.tableDataList = data.reportList
      this.tableDataList.length > 0 &&
        this.tableDataList.forEach(item => {
          item.documentDate = this.formatDate(item.documentDate)
          item.peDateStart = this.formatDate(item.peDateStart)
          item.peDateEnd = this.formatDate(item.peDateEnd)
        })
      this.total = data.reportCount
      this.pageSize = data.pageSize - 0
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('总结报告列表查询失败', 'error')
    },
    // 公司选择
    eventCompanyChange() {
      this.msForm.accUnitNameLike = this.$refs.companySelect.getCrpt() ? this.$refs.companySelect.getCrpt().crptName : ''
    },
    // 设置选中行的样式
    setCellStyle({ rowIndex }) {
      if (rowIndex === this.selectRow.index) {
        return { background: 'rgba(255, 212, 121, 1) !important' }
      }
    },
    // 获取选中行的数据
    eventSelectionChange(row) {
      this.selectRow = row
    },
    // 设置表格斑马格样式和添加下标属性
    setTableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
    },
    //时间选择
    eventDateChange() {
      this.msForm.documentDateStart = this.$refs.msDateRange.getDateStart() ? this.$refs.msDateRange.getDateStart() : ''
      this.msForm.documentDateEnd = this.$refs.msDateRange.getDateEnd() ? this.$refs.msDateRange.getDateEnd() : ''
    },
    eventAdd() {
      this.isShow = true
      this.$nextTick(() => {
        this.$refs.childrenReportRef.dialogVisible = true
      })
    },
    async eventOperate(type) {
      // this.$msSystem.post(this.api + '/npe/reportModifyState-1', data, true.true, success, err)
      // 1、提交 2、撤销 3、删除
      this.operateType = type
      if (this.operateType === 3) {
        const result = await this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否删除报告？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (result === 'cancel') {
          return
        }
      }
      this.$msSystem.post(
        this.api + '/npe/reportModifyState-1',
        {
          reportType: 1,
          rids: this.selectRow.rid,
          modifyType: type,
          backReason: ''
        },
        true,
        true,
        this.operateSuccess,
        this.operateError
      )
    },
    eventUpdate() {
      this.isShow = true
      this.$nextTick(() => {
        this.$refs.childrenReportRef.sign = true
        this.$refs.childrenReportRef.rid = this.selectRow.rid
        this.$refs.childrenReportRef.dialogVisible = true
      })
    },
    eventPreview() {
      const reportType = this.selectRow.peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.REPORT_TYPE_20.key : CodeEnum.REPORT_TYPE_36.key
      // 判断弹框是否打开
      Tools.getPrintModelList(this, Array.of(reportType))
        .then(data => {
          if (data.length === 1) return this.previewReport(data[0].rid)
          // 选择总结报告模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(reportType))
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 获取模板rid
    confirmOrder(printModel) {
      // 打印、预览、导出
      this.previewReport(printModel)
    },
    // 预览
    previewReport(printId) {
      const dataList = []
      dataList.push({
        params: { printId, rid: this.selectRow.rid, printTag: 2, ifPrint: false, annexTypeList: [] }
      })
      const reportType = this.selectRow.peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.REPORT_TYPE_20.key : CodeEnum.REPORT_TYPE_36.key
      const printList = {
        reportType,
        api: '/npe/printReport-1',
        dataList: JSON.parse(JSON.stringify(dataList))
      }
      this.$refs[this.frprintCompile] && this.$refs[this.frprintCompile].showpreview(printList)
    },
    operateSuccess(data) {
      if (data.type !== '00') {
        return this.$msSystem.message(data.mess, 'error')
      }
      this.$msSystem.message(data.mess, 'success')
      this.eventSearch()
    },
    operateError() {
      this.$msSystem.message('操作失败', 'error')
    },
    currentChange(value) {
      this.msForm.currentPage = value
      this.eventSearch(false)
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {
    // 事件移除
    this.$msLocalStorage.delLocalStorage('name')
  }
}
</script>

<style lang="less" scoped>
.report-compile-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query {
    box-sizing: border-box;
    padding: 11px 15px 0;
    border-bottom: 1px solid #c6cfde;
  }
  &-table {
    position: relative;
    flex: 1;
    height: 0;
    > div {
      position: absolute;
      width: 100%;
      height: 100%;
    }
    .report-code {
      display: flex;
      width: 100%;
      // justify-content: center;
      /deep/ .ms-sign {
        margin-left: 5px;
        line-height: 16px;
      }
    }
  }
  &-pagebox {
    text-align: center;
    border-top: 1px solid #c6cfde;
  }
}
// /deep/.ms-date-range-line {
//   visibility: hidden;
// }
/deep/.report-table {
  .el-table__body tr:last-of-type td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
  .el-table__empty-block {
    display: block !important;
  }
  .el-table__body {
    overflow: hidden !important;
  }
  .el-table__body tr td:last-child .cell {
    overflow: hidden !important;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .el-table__body tr > .bhkCodestyle .cell {
    display: flex !important;
    align-items: center !important;
  }
}
</style>
<style lang="less">
.el-tooltip__popper {
  max-width: 600px !important;
}
</style>
