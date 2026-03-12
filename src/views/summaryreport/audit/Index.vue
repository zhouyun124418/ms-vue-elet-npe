<template>
  <div class="report-audit-index">
    <!-- fastreport 预览-->
    <frprint :ref="frprintAudit"></frprint>
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" @cx="eventSearch" @tg="eventOperate(1)" @th="eventOperate(2)" @chex="eventOperate(3)" :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @yl="eventPreview"></action-index>
    <!-- 表单查询 -->
    <div class="report-audit-index-part-title">
      <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
    </div>
    <div class="report-audit-index-query">
      <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
        <el-form-item label-width="60px" label="报告状态">
          <el-radio class="ms-radio" v-model="msForm.reportStates" label="2,5">待审核</el-radio>
          <el-radio class="ms-radio" v-model="msForm.reportStates" label="4">待签发</el-radio>
          <el-radio class="ms-radio" v-model="msForm.reportStates" label="6">已签发</el-radio>
        </el-form-item>
        <el-form-item style="margin-left:26px" label-width="60px" label="受检单位" prop="companyName">
          <unit-index ref="companySelect" :innerWidth="702" placeholder="请选择" clearable @eventCrptChange="eventCompanyChange"></unit-index>
        </el-form-item>
        <br />
        <el-form-item label-width="60px" label="报告编号">
          <el-input style="width:208px" class="ms-input" v-model="msForm.reportCode" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-left:13px" label-width="60px" label="编制日期">
          <ms-date-range ref="msDateRange" :innerWidth="160" @eventDateChange="eventDateChange" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item style="margin-left:13px" label-width="60px" label="体检类型">
          <el-checkbox-group v-model="msForm.peTypes">
            <el-checkbox class="ms-checkbox" v-for="item in peTypeList" :key="item.key" :label="item.key">{{ item.value }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </div>
    <div class="report-audit-index-part-title">
      <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
    </div>
    <!-- 结果表格 -->
    <div class="report-audit-index-table">
      <div>
        <el-table class="ms-table report-table" style="width: 100%;" row-key="rid" :data="tableDataList" height="100%" border stripe :header-cell-style="{ textAlign: 'center', background: '#DEE6EE' }" :cell-style="setCellStyle" :row-class-name="setTableRowClassName" @row-click="eventSelectionChange" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'reportCode', 'checked', { eventCheckboxChange, eventAllDataList })">
            <template slot-scope="scope">
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column :key="tableKey + index" v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'reportNo'">
                <span>{{ scope.row.reportCode }}</span>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#1F83FB" v-if="scope.row.peType === 4">放射</ms-sign>
              </template>
              <template v-else>
                <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" v-if="scope.row[header.prop]">{{ scope.row[header.prop] }}</div>
              </template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
    </div>
    <div class="report-audit-index-pagebox">
      <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="reasondialogClose" @open="reasondialogOpen">
      <el-form class="ms-form" ref="reasonForm" :model="reasonForm" :rules="reasonFormRules">
        <div style="padding:13px 13px 5px">
          <el-form-item prop="backReason" style="width:100%">
            <el-input style="width:100% !important" maxlength="500" :rows="4" resize="none" class="ms-textarea" type="textarea" v-model="reasonForm.backReason" placeholder="请输入..." ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="eventDialogCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure">确认</el-button>
      </span>
    </el-dialog>
    <!-- <pdf-printer ref="printerRef" :showleft="true"></pdf-printer> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'ReportCompileIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '23460fa1e38edc3e',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      frprintAudit: 'frprintAudit' + this.$msSystem.uuid(),
      msForm: {
        reportStates: '2,5',
        reportCode: '',
        accUnitNameLike: '',
        peTypes: [3],
        documentDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'),
        documentDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        currentPage: 1
      },
      tableDataList: [],
      selectRow: {},
      pageSize: 18,
      total: 0,
      peTypeList: [],
      layoutActionList: [{ name: 'cx' }, { name: 'tg' }, { name: 'th' }, { name: 'chex' }, { name: 'yl' }],
      allChecked: false,
      isIndeterminate: false,
      selectRowList: [], //选中的行
      dialogVisible: false,
      reasonForm: {
        backReason: ''
      },
      reasonFormRules: {
        backReason: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: 'blur'
          }
        ]
      },
      // 列选项数组
      tableHeaderList: [
        { prop: 'reportNo', label: '报告编号', minWidth: '234', width: '234', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'accUnitName', label: '受检单位', minWidth: '234', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'documentDate', label: '编制日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateStart', label: '体检开始日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateEnd', label: '体检结束日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true }
        // { prop: 'backReason', label: '退回原因', headerAlign: 'center', align: 'left', resizable: true },
      ]
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    'msForm.reportStates': {
      handler(val) {
        this.layoutActionList = [{ name: 'cx' }, { name: 'tg' }, { name: 'th' }, { name: 'chex' }, { name: 'yl' }]
        if (this.selectRowList.length === 0) {
          this.layoutActionList = [{ name: 'cx' }, { name: 'tg', disabled: true }, { name: 'th', disabled: true }, { name: 'chex', disabled: true }, { name: 'yl', disabled: true }]
        } else {
          if (val === '2,5') {
            this.layoutActionList.forEach(item => {
              if (item.name === 'chex') {
                this.$set(item, 'disabled', true)
              }
            })
          } else if (val === '4') {
            this.layoutActionList.forEach(item => {
              if (['th', 'tg'].includes(item.name)) {
                this.$set(item, 'disabled', true)
              }
            })
          } else if (val === '6') {
            this.layoutActionList.forEach(item => {
              if (['th', 'tg', 'chex'].includes(item.name)) {
                this.$set(item, 'disabled', true)
              }
            })
          }
        }
        this.eventSearch()
      },
      immediate: true
    },
    selectRowList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList = [{ name: 'cx' }, { name: 'tg', disabled: true }, { name: 'th', disabled: true }, { name: 'chex', disabled: true }, { name: 'yl', disabled: true }]
          return
        }
        this.layoutActionList = [{ name: 'cx' }, { name: 'tg' }, { name: 'th' }, { name: 'chex' }, { name: 'yl' }]
        if (this.msForm.reportStates === '2,5') {
          this.layoutActionList.forEach(item => {
            if (item.name === 'chex') {
              this.$set(item, 'disabled', true)
            }
          })
        } else if (this.msForm.reportStates === '4') {
          this.layoutActionList.forEach(item => {
            if (['th', 'tg'].includes(item.name)) {
              this.$set(item, 'disabled', true)
            }
          })
        } else if (this.msForm.reportStates === '6') {
          this.layoutActionList.forEach(item => {
            if (['th', 'tg', 'chex'].includes(item.name)) {
              this.$set(item, 'disabled', true)
            }
          })
        }
      }
    }
  },
  created() {
    this.getPeTypeList()
    this.eventSearch()
  },
  mounted() {
    // 关闭当前模块
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    this.$refs.msDateRange && this.$refs.msDateRange.setDate(this.msForm.documentDateStart, this.msForm.documentDateEnd)

    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    eventPreview() {
      const dataList = []
      this.selectRowList.forEach(item => {
        if (item.reportCode !== undefined) {
          dataList.push({
            params: { rid: item.rid, ifPrint: false, printTag: 2, annexTypeList: [] }
          })
        }
      })
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_40.key,
        api: '/npe/getSummaryReportData-1',
        dataList: dataList
      }
      this.$refs[this.frprintAudit].showpreview(printList)
    },

    // 获取体检类型
    getPeTypeList() {
      Tools.peTypeList(this, data => {
        this.peTypeList = data.filter(item => {
          // return item.key === 3 || item.key === 4
          return item.key === 3
        })
      })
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
    //获取选中的项
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)
      this.getCheckDataList()
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },

    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const params = {
        ...this.msForm,
        queryType: 1,
        peTypes: this.msForm.peTypes.length > 0 && this.msForm.peTypes.length !== 2 ? this.msForm.peTypes.join(',') : ''
      }
      for (const key in params) {
        if (!params[key] || key === 'currentPage') {
          delete params[key]
        }
      }
      this.$msSystem.get(this.api + '/npe/getSummaryList-1', params, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, data.summaryList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 检索查询
    eventSearch(clear = true) {
      this.selectRow = {} //每次查询清空选中项
      if (clear) {
        this.msForm.currentPage = 1
      }
      const params = {
        ...this.msForm,
        queryType: 1,
        peTypes: this.msForm.peTypes.length > 0 && this.msForm.peTypes.length !== 2 ? this.msForm.peTypes.join(',') : ''
      }
      for (const key in params) {
        if (!params[key]) {
          delete params[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getSummaryList-1', params, true, true, this.getTableList, this.onError, { clear })
    },
    getTableList(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      data.summaryList.length > 0 &&
        data.summaryList.forEach(item => {
          item.documentDate = this.formatDate(item.documentDate)
          item.peDateStart = this.formatDate(item.peDateStart)
          item.peDateEnd = this.formatDate(item.peDateEnd)
        })
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, data.summaryList, data.summaryCount, clear)

      this.total = data.summaryCount
      this.pageSize = data.pageSize - 0
    },
    //时间格式
    formatDate(data) {
      return data ? data.split(' ')[0] : ''
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('总结报告列表查询失败', 'error')
    },
    //通过、退回、预览操作
    async eventOperate(type) {
      this.operateType = type
      // 通过 2、退回 3、撤销
      if (this.selectRowList.length === 0) {
        return this.$msSystem.message('至少选择一项报告!', 'warning')
      }
      if (type === 2) {
        this.dialogVisible = true
      } else {
        this.$msSystem.postJson(
          this.api + '/npe/summaryModifyState-1',
          {
            reportType: 2,
            // rids: this.selectRowList.map(item => item.rid).join(','),
            ridList: this.selectRowList.map(item => item.rid),
            modifyType: type,
            backReason: ''
          },
          true,
          true,
          this.operateSuccess,
          this.operateError
        )
      }
    },
    operateSuccess(data) {
      if (data.type !== '00') {
        return this.$msSystem.message(data.mess, 'error')
      }
      this.$msSystem.message(data.mess, 'success')
      this.reasonForm.backReason = ''
      this.dialogVisible = false
      this.eventSearch()
      this.selectRowList = []
    },
    operateError() {
      this.$msSystem.message('操作失败', 'error')
    },
    currentChange(value) {
      this.msForm.currentPage = value
      this.eventSearch(false)
    },
    // 弹窗取消
    eventDialogCancel() {
      this.reasonForm.backReason = ''
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['backReason'])
      })
      this.dialogVisible = false
    },
    // 弹窗关闭
    reasondialogClose() {
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['backReason'])
      })
    },
    // 确认
    eventDialogSure() {
      this.$refs.reasonForm.validate(val => {
        if (val) {
          this.$msSystem.postJson(
            this.api + '/npe/summaryModifyState-1',
            {
              reportType: 2,
              // rids: this.selectRowList.map(item => item.rid).join(','),
              ridList: this.selectRowList.map(item => item.rid),
              modifyType: 2,
              backReason: this.reasonForm.backReason
            },
            true,
            true,
            this.operateSuccess,
            this.operateError
          )
        }
      })
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.report-audit-index {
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
      align-items: center;
      justify-content: flex-start;
      /deep/ .ms-sign {
        margin-left: 5px;
        line-height: 16px;
      }
    }
    .all-checkbox {
      /deep/.el-checkbox__input .el-checkbox__inner {
        width: 16px;
        height: 16px;
        border: 1px solid #2683eb !important;
        &::after {
          top: 2px;
          left: 5px;
        }
      }
      /deep/ .is-checked .el-checkbox__inner,
      /deep/ .is-indeterminate .el-checkbox__inner {
        background: #2683eb !important;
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
  .el-table__body tr td:last-child .cell {
    overflow: hidden !important;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
