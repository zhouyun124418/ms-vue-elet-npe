<template>
  <div class="report-compile-index">
    <!-- fastreport 预览-->
    <frprint :ref="frprintCompile"></frprint>
    <!-- fastreport 团体报告模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @xz="eventAdd" @cx="eventSearch" @sc="eventOperate(2)" @chex="eventOperate(1)" @xg="eventUpdate" @dy="eventPreview(1)" @yl="eventPreview(2)" @pdfdc="eventPreview(3)" @mbpz="eventPreview(0)" @resetPrinter="resetPrinter" @eventExit="eventModelOut"></action-index>
    <!-- 表单查询 -->
    <div class="report-compile-index-part-title">
      <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
    </div>
    <div class="report-compile-index-query">
      <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
        <el-form-item label-width="60px" label="报告状态">
          <el-checkbox-group v-model="msForm.reportStateList">
            <el-checkbox class="ms-checkbox" label="1">待提交</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2" v-if="isExam">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" label="3">已完成</el-checkbox>
            <el-checkbox class="ms-checkbox" label="4" v-if="isExam">审核退回</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item style="margin-left:26px" label-width="60px" label="受检单位">
          <unit-index ref="companySelect" :innerWidth="702" placeholder="请选择" clearable @eventCrptChange="eventCompanyChange"></unit-index>
        </el-form-item>
        <br />
        <el-form-item label-width="60px" label="报告编号">
          <el-input style="width:208px" class="ms-input" v-model="msForm.reportCodeLike" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-left:13px" label-width="60px" label="编制日期">
          <ms-date-range @eventDateChange="eventDateChange" ref="msDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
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
              <template v-if="header.prop === 'reportState'">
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
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './child/js/tool.js'
export default {
  name: 'ReportCompileIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      frprintCompile: 'frprintCompile' + this.$msSystem.uuid(),
      msFastreport: 'fastreportPrint' + this.$msSystem.uuid(),
      menuCode: 'f96f2b064d3a50c0',
      msForm: {
        reportStateList: [],
        reportCodeLike: '',
        accUnitNameLike: '',
        documentStartDate: '',
        documentEndDate: '',
        currentPage: 1
      },
      tableDataList: [],
      selectRow: {},
      peTypeList: [], //体检类型
      pageSize: 18,
      companyArr: [],
      total: 0,
      ifClose: false,
      // 列选项数组
      tableHeaderList: [
        { prop: 'reportCode', label: '报告编号', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'accUnitName', label: '受检单位', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'documentDate', label: '编制日期', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'documentUser', label: '编制人', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reportState', label: '状态', width: '120', headerAlign: 'center', align: 'center', resizable: true }
      ],
      isShow: false,
      layout: [
        { name: 'cx', disabled: false, reportState: [1, 2, 3, 4] },
        { name: 'xz', disabled: false, reportState: [1, 2, 3, 4] },
        { name: 'xg', disabled: true, reportState: [1, 4] },
        { name: 'chex', disabled: true, reportState: [2] },
        { name: 'sc', disabled: true, reportState: [1, 4] },
        { name: 'dy', disabled: true, reportState: [2, 3, 4] },
        { name: 'yl', disabled: true, reportState: [2, 3, 4] },
        { name: 'pdfdc', disabled: true, reportState: [2, 3, 4] },
        { name: 'mbpz', disabled: false, reportState: [1, 2, 3, 4] }
      ],
      reportState: '',
      isExam: true,
      rid: ''
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    layoutActionList() {
      if (this.reportState == '') return this.layout
      const newArr = this.layout.map(item => {
        return {
          ...item,
          disabled: !item.reportState.includes(this.reportState)
        }
      })
      return newArr
    }
  },
  watch: {
    selectRow: {
      handler(newVal) {
        this.reportState = newVal.reportState ?? ''
        const res = this.layout.find(e => e.name === 'mbpz')
        res.disabled = !newVal?.rid ? true : false
      },
      deep: true
    }
  },
  async created() {
    await this.$msApiCache.parameterCacheValue(this, CodeEnum.IF_REVIEW_GROUP_REPORT.key, data => {
      if (data == '0') {
        this.layout[3].reportState = [2, 3]
        this.isExam = false
      }
    })
    this.getPeTypeList()
    this.eventSearch()
  },
  mounted() {
    this.rid = this.$route.params?.rid
    if (this.rid) {
      const res = JSON.parse(this.$route.params?.res)
      // 根据返回的数据集生成pdf
      Tool.getGroupReportPdf(this, res)
    }
    this.$msLocalStorage.addLocalStorage('name', this.$route.path)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    cellstyle({ row, column }) {
      if ((row.peType === 4 || row.reportState === 3 || row.reportState === 5) && column.label === '报告编号') {
        return 'bhkCodestyle'
      }
    },
    // 时间格式
    formatDate(data) {
      return data ? data.split(' ')[0] : ''
    },
    // 显示状态
    showStaus(status) {
      let str = ''
      switch (status) {
        case 1:
          str = '待提交'
          break
        case 2:
          str = '待审核'
          break
        case 3:
          str = '已完成'
          break
        case 4:
          str = '审核退回'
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
        ...this.msForm
      }
      for (const key in params) {
        if (!params[key]) {
          delete params[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getGroupReportList-1', params, true, true, this.getTableList, this.onError)
    },
    getTableList(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      this.tableDataList = data.groupReportList
      this.tableDataList.length > 0 &&
        this.tableDataList.forEach(item => {
          item.documentDate = this.formatDate(item.documentDate)
          item.peDateStart = this.formatDate(item.peDateStart)
          item.peDateEnd = this.formatDate(item.peDateEnd)
        })
      this.total = data.groupReportCount
      this.pageSize = data.pageSize - 0
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('总结报告列表查询失败', 'error')
    },
    // 公司选择
    eventCompanyChange() {
      this.msForm.crptId = this.$refs.companySelect.getCrpt()?.rid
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
      this.msForm.documentStartDate = this.$refs.msDateRange.getDateStart() ? this.$refs.msDateRange.getDateStart() : ''
      this.msForm.documentEndDate = this.$refs.msDateRange.getDateEnd() ? this.$refs.msDateRange.getDateEnd() : ''
    },
    eventAdd() {
      // 跳转到人员选择子页面
      this.$router.push({ name: 'GroupReportChild' })
    },
    async eventOperate(type) {
      // 1、撤销 2、删除
      if (type === 2) {
        const result = await this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否删除报告？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (result === 'cancel') {
          return
        }
      }
      this.$msSystem.postJson(
        this.api + '/npe/groupReportModifyState-1',
        {
          rid: this.selectRow.rid,
          modifyType: type
        },
        true,
        true,
        this.operateSuccess,
        this.operateError
      )
    },
    eventUpdate() {
      // 跳转到人员选择子页面
      this.$router.push({ name: 'GroupReportChild', params: { selectRow: JSON.stringify(this.selectRow) } })
    },
    eventPreview(type) {
      if (!this.selectRow?.rid) return
      const printList = {
        requestmode: 'get',
        reportType: CodeEnum.REPORT_TYPE_21.key,
        api: '/npe/getGroupFastReportData-1'
      }
      // 企业名称-团体报告-日期
      const commonFileName = `${this.selectRow?.accUnitName}_团体报告_${this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')}`
      ~~type !== 0 ? (printList.dataList = [{ fileName: commonFileName, params: { rid: this.selectRow.rid } }]) : (printList.params = { rid: this.selectRow?.rid })
      switch (type) {
        case 0:
          // 模板设计
          Tools.setFsPrintContTemplate(this, this.msFastreport, printList)
          break
        case 1:
          // 打印
          this.$refs[this.frprintCompile].noshowpreview(printList)
          break
        case 2:
          // 预览
          this.$refs[this.frprintCompile].showpreview(printList)
          break
        case 3:
          // pdf导出
          this.$refs[this.frprintCompile].exportpdf(printList)
          break
      }
    },
    // 团体报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      // 保存团体报告pdf地址
      if (operate === '3') return Tool.uploadPdfFile(this, uploadUrl)
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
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
    resetPrinter() {
      this.$refs.actionIndexRef.setreportTypeList([CodeEnum.REPORT_TYPE_21.key])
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
