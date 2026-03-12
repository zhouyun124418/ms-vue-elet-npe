<template>
  <div class="report-print-index">
    <!-- fastreport 总结报告打印、预览-->
    <frprint :ref="frprintSum" @returnPrintType="btnCallback"></frprint>
    <!-- fastreport总结报告模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <div class="report-print-index-toolbar">
      <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @eventExit="eventExit" @resetPrinter="resetPrinter" @dy="eventToolClick(0)" @yl="eventToolClick(1)" @pdfdc="eventToolClick(2)" @qddc="eventToolClick(3)" @cx="eventSearch" @mbpz="dyTempaltePz" @fjdc="eventFjdc"></action-index>
    </div>
    <div class="report-print-index-main">
      <div class="report-print-index-main-aside">
        <div class="list-box">
          <ms-scrollbar-y style="height:100%">
            <ms-headline title="检索条件" class="ms-headline"></ms-headline>
            <el-form class="ms-form query-form" ref="msFormRef" :model="searchObj" label-position="left">
              <el-form-item label-width="60px" label="体检类型">
                <el-radio class="ms-radio" v-model="searchObj.peType" v-for="item in selectTypeList" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
              </el-form-item>
              <el-form-item label="用人单位" label-width="60px">
                <!-- <el-input class="ms-input" style="width: 260px !important;" v-model="searchObj.accUnitNameLike"></el-input> -->
                <unit-index ref="companySelect" :innerWidth="260" placeholder="请选择" clearable @eventCrptChange="eventCompanyChange"></unit-index>
              </el-form-item>
              <el-form-item label="报告编号" label-width="60px">
                <el-input class="ms-input" style="width:260px !important;" v-model="searchObj.reportCode" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="60px" label="编制日期">
                <ms-date-range ref="bzDateRef" :innerWidth="120" placeholderStart="请选择日期" placeholderEnd="请选择日期" @eventDateChange="eventbzDateChange"></ms-date-range>
              </el-form-item>
              <el-form-item label-width="60px" label="签发日期">
                <ms-date-range ref="qfDateRef" :innerWidth="120" placeholderStart="请选择日期" placeholderEnd="请选择日期" @eventDateChange="eventqfDateChange"></ms-date-range>
              </el-form-item>
              <el-form-item label-width="60px" label="打印状态">
                <el-radio-group class="ms-radio-group" v-model="searchObj.ifPrint">
                  <el-radio class="ms-radio" label="">全部</el-radio>
                  <el-radio class="ms-radio" :label="false">未打印</el-radio>
                  <el-radio class="ms-radio" :label="true">已打印</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label-width="60px" label="导出状态">
                <el-radio-group class="ms-radio-group" v-model="searchObj.ifExport">
                  <el-radio class="ms-radio" label="">全部</el-radio>
                  <el-radio class="ms-radio" :label="false">未导出</el-radio>
                  <el-radio class="ms-radio" :label="true">已导出</el-radio>
                </el-radio-group>
              </el-form-item>
              <div style="display:flex; justify-content: center;">
                <el-button style="width:290px;" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch()">检索</el-button>
              </div>
            </el-form>
            <ms-headline title="报告材料列表" class="ms-headline"></ms-headline>
            <div style="box-sizing: border-box;padding-left: 12px;">
              <el-checkbox-group v-model="checkList">
                <div v-for="(item, index) in materialList" :key="index">
                  <el-checkbox class="ms-checkbox" :label="item.value">{{ item.label }}</el-checkbox>
                </div>
              </el-checkbox-group>
            </div>
          </ms-scrollbar-y>
        </div>
        <ms-headline title="待打印" class="ms-headline"></ms-headline>
        <div class="card-box">
          <div class="card-box-item border-zhiye" v-if="isShow">
            <div class="card-box-item-border border-zhiye">
              <div class="card-box-item-border-number">
                <span>{{ zhiyeNum }}</span>
                份
              </div>
              <div class="card-box-item-border-petype">职业体检</div>
            </div>
          </div>
          <div class="card-box-item border-fangshe" v-else>
            <div class="card-box-item-border border-fangshe">
              <div class="card-box-item-border-number">
                <span>{{ fangsheNum }}</span>
                份
              </div>
              <div class="card-box-item-border-petype">放射体检</div>
            </div>
          </div>
        </div>
      </div>
      <div class="report-print-index-main-content">
        <ms-headline title="检索结果"></ms-headline>
        <div class="table-box">
          <div style="position: absolute;width:100%; height:100%">
            <el-table class="ms-table report-table" width="100%" height="100%" stripe border row-key="rid" :data="tableData" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column width="55" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip :key="tableKey + index"></el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :page-size.sync="pageSize" :current-page.sync="searchObj.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <!-- 流转单、条码模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ReportPrintIndex',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      baseUrl: this.$store.state.baseUrl,
      menuCode: '1632eb21e28c9252',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'qddc', disabled: true, btncode: 'd7c1818c4ea0a775' },
        { name: 'mbpz', disabled: false },
        { name: 'fjdc', disabled: true }
      ],
      msFastreport: 'fastreportPrint' + this.$msSystem.uuid(),
      frprintSum: 'frprintSum' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      searchObj: {
        peType: 3,
        ifPrint: false,
        reportCode: '',
        ifExport: '',
        accUnitNameLike: '',
        documentDateStart: '',
        documentDateEnd: '',
        issueDateStart: '',
        issueDateEnd: '',
        currentPage: 1
      },
      isShow: true,
      total: 0,
      pageSize: 18,
      checkList: [],
      materialList: [],
      materialListOne: [
        { label: '总结报告', value: 0 },
        { label: '体检结果一览表', value: 3 },
        { label: '体检结果异常率', value: 4 },
        { label: '实验室检查正常参考值', value: 5 },
        { label: '职业危害因素的疑似职业病、职业禁忌证', value: 6 },
        { label: '重点关注一览表', value: 12 },
        { label: '职业病专科复查人员一览表', value: 1 },
        { label: '职业禁忌证人员一览表', value: 9 },
        { label: '疑似职业病人员一览表', value: 10 },
        { label: '不予评价人员表', value: 11 },
        { label: '未见异常人员一览表', value: 2 },
        { label: '职业健康检查缺项情况表', value: 8 },
        { label: '其他疾病或异常一览表', value: 13 },
        { label: '总结报告签收单', value: 14 }
      ],

      materialListTwo: [
        { label: '总结报告', value: 0 },
        { label: '体检结果一览表', value: 1 },
        { label: '适任性评价一览表', value: 2 },
        { label: '实验室检查正常参考值', value: 3 },
        { label: '放射工作人员健康要求', value: 4 },
        { label: '缺项情况表', value: 5 },
        { label: '总结报告签收单', value: 6 }
      ],
      tableData: [],
      zhiyeNum: 0,
      fangsheNum: 0,
      selectRowList: [],
      selectRow: null,
      // 列选项数组
      tableHeaderList: [
        { prop: 'reportCode', label: '报告编号', minWidth: '140', width: '140', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'accUnitName', label: '用人单位', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'peDateStart', label: '体检开始日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateEnd', label: '体检结束日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'documentUser', label: '编制人', minWidth: '110', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'documentDate', label: '编制日期', minWidth: '110', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exveUser', label: '审核人', minWidth: '110', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exveDate', label: '审核人日期', headerAlign: 'center', align: 'center', minWidth: '110', width: '110', resizable: true },
        { prop: 'issueUser', label: '签发人', headerAlign: 'center', align: 'center', minWidth: '110', width: '110', resizable: true },
        { prop: 'issueDate', label: '签发日期', headerAlign: 'center', align: 'center', minWidth: '110', width: '110', resizable: true }
      ],
      selectTypeList: [],
      printId: '', // 模板id
      templateData: {},
      ifTemplateDesign: false,
      type: 0
    }
  },
  watch: {
    selectRowList: {
      handler(newArr) {
        if (newArr.length) {
          this.layoutActionList.map(el => {
            this.$set(el, 'disabled', false)
            return el
          })
        } else {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'mbpz') this.$set(el, 'disabled', true)
            return el
          })
        }
      }
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = true
        } else {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = false
        }
      },
      immediate: true
    },
    'searchObj.peType': {
      handler(val) {
        if (val == CodeEnum.PE_PROFESSIONAL.key) {
          this.materialList = [...this.materialListOne]
          this.checkList = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]
          this.isShow = true
        } else {
          this.materialList = [...this.materialListTwo]
          this.checkList = [0, 1, 2, 3, 4, 5, 6]
          this.isShow = false
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    // 关闭当前模块
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    // 获取体检类型
    this.getPeTypeList()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    //附件导出
    eventFjdc() {
      const ridMap = this.selectRowList.map(item => item.rid)
      this.$msSystem.postJson(this.api + '/npe/getReportDetailExport-1', { ridList: ridMap }, true, true, data => {
        if (data.type == '00') {
          this.$msSystem.downloadUrlFile('附件', `${this.file + data.filePath}`)
        } else {
          this.$msSystem.message(res.mess, 'error')
        }
      })
    },
    // 总结报告打印模板配置
    dyTempaltePz() {
      this.ifTemplateDesign = false
      this.templateData = {
        requestmode: 'get',
        api: '/npe/printReport-1',
        params: { rid: this.selectRow.rid, annexTypeList: this.checkList.join(','), ifPrint: false, printTag: 2 }
      }
      const reportType = this.selectRow.peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.REPORT_TYPE_20.key : CodeEnum.REPORT_TYPE_36.key
      this.templateData.reportType = reportType
      // 判断弹框是否打开
      tools
        .getPrintModelList(this, Array.of(reportType))
        .then(res => {
          if (res.length === 1) {
            this.templateData.params.printId = res[0].rid
            tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }
          // 选择总结报告模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(reportType))
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 总结报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 获取模板rid
    confirmOrder(printModel) {
      if (!this.ifTemplateDesign) {
        this.templateData.params.printId = printModel
        tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
        return
      }
      // 打印、预览、导出
      this.printBatch(printModel)
    },
    getPeTypeList() {
      tools.peTypeList(this, data => {
        this.selectTypeList = data.filter(item => item.key === CodeEnum.PE_PROFESSIONAL.key || item.key === CodeEnum.PE_RADIATION.key)
        this.searchObj.peType = this.selectTypeList[0].key
        this.eventSearch()
        this.getNoPrintReport()
      })
    },
    // 打印、预览、导出
    eventToolClick(type) {
      this.type = type
      //清单导出
      if (type == 3) return this.export()
      this.ifTemplateDesign = true
      const reportType = this.selectRowList[0].peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.REPORT_TYPE_20.key : CodeEnum.REPORT_TYPE_36.key
      // 判断弹框是否打开
      tools
        .getPrintModelList(this, Array.of(reportType))
        .then(data => {
          if (data.length === 1) return this.printBatch(data[0].rid)
          // 选择总结报告模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(reportType))
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    printBatch(printId) {
      if (!this.selectRowList.length) return
      const dataList = []
      let printTag = 2
      if (this.type === 0) {
        printTag = 1
      }
      if (this.type === 2) {
        printTag = 3
      }
      this.selectRowList.forEach(item => {
        dataList.push({
          filepath: '',
          fileName: item.reportCode,
          params: { printId, rid: item.rid, annexTypeList: this.checkList.join(','), ifPrint: this.type == 1 ? false : true, printTag: printTag }
        })
      })
      const reportType = this.selectRowList[0].peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.REPORT_TYPE_20.key : CodeEnum.REPORT_TYPE_36.key
      const printList = {
        reportType,
        api: '/npe/printReport-1',
        dataList: dataList
      }
      switch (this.type) {
        case 0:
          this.$refs[this.frprintSum].noshowpreview(printList)
          break
        case 1:
          this.$refs[this.frprintSum].showpreview(printList)
          break
        case 2:
          this.$refs[this.frprintSum].exportpdf(printList)
          break
      }
    },
    // 总结报告报告清单导出
    export() {
      const ridMap = this.selectRowList.map(item => item.rid)
      this.$msSystem.postJson(this.api + '/npe/getReportExportUid-1', { ridList: ridMap }, true, true, data => {
        if (data.type == '00') {
          this.$msSystem.downloadUrlFile('总结报告清单.xls', this.api + '/npe/getReportExport-0?uid=' + data.uid)
        }
      })
    },
    //报告查询
    eventSearch(clear = true) {
      if (clear) {
        this.searchObj.currentPage = 1
      }
      const param = JSON.parse(JSON.stringify(this.searchObj))
      for (const index in param) {
        if (param[index] === '') {
          delete param[index]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/findReportList-1',
        param,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          res.reportList.length > 0 &&
            res.reportList.forEach(item => {
              item.documentDate = this.formatDate(item.documentDate)
              item.peDateStart = this.formatDate(item.peDateStart)
              item.peDateEnd = this.formatDate(item.peDateEnd)
              item.exveDate = this.formatDate(item.exveDate)
              item.issueDate = this.formatDate(item.issueDate)
            })
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableData, res.reportList, res.reportCount, clear)
          this.total = res.reportCount
          this.pageSize = res.pageSize - 0
          if (JSON.stringify(this.selectRow) === 'null') return
          const datas = res.reportList.find(e => e.rid === this.selectRow.rid)
          if (!datas) {
            this.selectRow = null
          }
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('总结报告列表查询失败', 'error')
        },
        { clear }
      )
    },
    //编制时间选择
    eventbzDateChange() {
      this.searchObj.documentDateStart = this.$refs.bzDateRef.getDateStart() ? this.$refs.bzDateRef.getDateStart() : ''
      this.searchObj.documentDateEnd = this.$refs.bzDateRef.getDateEnd() ? this.$refs.bzDateRef.getDateEnd() : ''
    },
    //签发时间选择
    eventqfDateChange() {
      this.searchObj.issueDateStart = this.$refs.qfDateRef.getDateStart() ? this.$refs.qfDateRef.getDateStart() : ''
      this.searchObj.issueDateEnd = this.$refs.qfDateRef.getDateEnd() ? this.$refs.qfDateRef.getDateEnd() : ''
    },
    // 获取未打印的信息
    getNoPrintReport() {
      this.$msSystem.postJson(this.api + '/npe/noPrintReportStatistics-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.zhiyeNum = res.peType3
        this.fangsheNum = res.peType4
      })
    },
    // 公司选择
    eventCompanyChange() {
      this.searchObj.accUnitNameLike = this.$refs.companySelect.getCrpt() ? this.$refs.companySelect.getCrpt().crptName : ''
    },

    //获取选中的项
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    //时间格式
    formatDate(data) {
      return data ? data.split(' ')[0] : ''
    },
    // 点击当前行
    currentRowChange(row) {
      this.selectRow = row
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableData, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const params = JSON.parse(JSON.stringify(this.searchObj))
      for (const key in params) {
        if (params[key] === '' || key === 'currentPage') {
          delete params[key]
        }
      }
      this.$msSystem.postJson(this.api + '/npe/findReportList-1', params, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableData, data.reportList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    currentChange(val) {
      this.searchObj.currentPage = val
      this.eventSearch(false)
    },
    //打印回调
    btnCallback(val) {
      if (val.type == 1 || val.type == 2) {
        this.eventSearch()
        this.getNoPrintReport()
      }
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    resetPrinter() {
      this.$refs.actionIndexRef.setreportTypeList([CodeEnum.REPORT_TYPE_20.key])
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.report-print-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    &-aside {
      display: flex;
      flex-direction: column;
      width: 346px;
      height: 100%;
      border-right: 1px solid #d1d6df;
      /deep/.query-form {
        margin-bottom: 20px;
        .el-form-item {
          width: 100%;
          padding-left: 12px;
        }
        .ms-date-range-line {
          width: 12px !important;
        }
      }
      .card-box {
        display: flex;
        width: 100%;
        height: 75px;
        &-item {
          box-sizing: border-box;
          width: 99px;
          height: 54px;
          padding: 8px;
          margin: 12px 0 0 12px;
          background: rgba(255, 255, 255, 1);
          border-radius: 2px;
          box-shadow: 0 1px 8px rgba(182, 182, 182, 0.4);
          mix-blend-mode: normal;
          &-border {
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 0 8px !important;
            &-number {
              font-size: 12px;
              line-height: 12px;
              color: #000;
              span {
                font-size: 18px;
                line-height: 18px;
                color: rgba(34, 84, 140, 1);
              }
            }
            &-petype {
              margin-top: 5px;
              font-size: 14px;
              line-height: 14px;
            }
          }
          .border-zhiye {
            border-left: 2px solid rgba(234, 32, 32, 1) !important;
          }
          .border-fangshe {
            border-left: 2px solid rgba(15, 180, 112, 1) !important;
          }
          .border-gongwei {
            border-left: 2px solid rgba(254, 159, 37, 1) !important;
          }
          .border-congye {
            border-left: 2px solid rgba(40, 127, 237, 1) !important;
          }
          .border-zhaogong {
            border-left: 2px solid rgba(121, 72, 234, 1) !important;
          }
          .border-fuli {
            border-left: 2px solid rgba(165, 214, 63, 1) !important;
          }
        }
      }
      .list-box {
        flex: 1;
        height: 0;
      }
    }
    &-content {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      .table-box {
        position: relative;
        flex: 1;
        height: 0;
      }
      .page-box {
        background: #fff;
      }
    }
  }
}
/deep/.report-table {
  .el-table__body tr:last-of-type td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
  .el-table__body {
    overflow: hidden !important;
  }
  .el-table__empty-block {
    display: block !important;
  }
}
</style>
