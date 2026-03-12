<template>
  <!-- 财务结算统计 -->
  <div class="statis-settlement-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @cx="cx" @dc="exportExcel" @dy="dy" @yl="yl" @pdfdc="pdfdc" @hz="hz" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter" @eventExit="eventExit"></action-index>
    <!-- fastreport 打印、预览、导出 -->
    <frprint :ref="frprintCharge"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- <pdf-printer ref="printerRef" uid="" :showleft="false"></pdf-printer> -->
    <div class="statis-settlement-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="width:90%;">
          <!-- 收费日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="收费日期" style="width:100%!important;">
              <ms-date-range ref="eventDateChange" innerWidth="138" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="statis-settlement-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <!-- <ms-scrollbar-y style="width: 100%; height: calc(100vh - 202px);"> -->
      <div style="width:100%;height: calc(100% - 65px);overflow-x: hidden; overflow-y: auto;">
        <div class="statis-settlement-index-result-statistics">
          <div>
            <span>
              发票总数：
              <span>{{ tdTjChg.chgNoNum || 0 }}</span>
              张
            </span>
            <span>
              <span>发票号段：</span>
              <span class="statis-settlement-index-result-statistics-content">{{ tdTjChg.chgNoStr }}</span>
            </span>
          </div>
          <div>
            <span>
              作废发票：
              <span class="statis-settlement-index-result-statistics-content">{{ tdTjChg.refundNoNum || 0 }}</span>
              张
            </span>
            <span>
              <span>作废号段：</span>
              <span class="statis-settlement-index-result-statistics-content">{{ tdTjChg.refundNoStr }}</span>
            </span>
          </div>

          <div>
            <span>
              作废金额：
              <span>¥{{ tdTjChg.refundAmo || 0 }}</span>
              <img src="@/assets/ico/juxing.svg" style="width:2px;height:12px;margin:0 17px;" />
            </span>
            <span>
              <span>合计金额：¥</span>
              <span>{{ tdTjChg.chgAmoTotal || 0 }}</span>
            </span>
          </div>
          <!-- <div>
        </div> -->
        </div>
        <div class="statis-settlement-index-result-table">
          <div class="tableBox">
            <el-table class="ms-table" ref="tableref" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'userNo'">{{ scope.row.userNo }}</template>
                  <template v-if="header.prop === 'requestIp'">{{ scope.row.requestIp }}</template>
                  <template v-else>{{ scope.row[header.prop] }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
          <div class="page-box">
            <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
              <span>查询到 {{ total }} 条记录</span>
            </el-pagination>
          </div>
        </div>
      </div>
      <!-- </ms-scrollbar-y> -->
    </div>
    <div>
      <FinancialSummary ref="FinancialSummary"></FinancialSummary>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import FinancialSummary from './components/financialsummary'
export default {
  name: 'StatisSettlementIndex',
  // 定义属性
  data() {
    return {
      menuCode: '47cef2bd75887020',
      api: this.$store.state.api,
      file: this.$store.state.file,
      frprintCharge: 'frprintCharge' + this.$msSystem.uuid(),
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dy', disabled: false },
        { name: 'yl', disabled: false },
        { name: 'pdfdc', disabled: false },
        { name: 'hz', disabled: false, btncode: 'afd283971b2ae3b4' },
        { name: 'mbpz', disabled: false },
        { name: 'dc', disabled: false }
      ],
      // pdf打印组件
      printList: {
        reportType: CodeEnum.REPORT_TYPE_26.key, //报告模板类型
        api: '/npe/getWealthSettPrint-1', //接口地址
        requestmode: 'get', //请求方式，可不传，默认get
        dataList: []
      },
      msForm: {
        chgDateStart: '',
        chgDateEnd: ''
      },
      rules: {},
      tdTjChg: {
        chgAmo: 0,
        refundAmo: 0,
        chgNoNum: 0,
        refundNoNum: 0,
        chgNoStr: '',
        refundNoStr: ''
      },
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'deptName', label: '行政科室', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'chgitmName', label: '收费项目', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'benchPrice', label: '单价', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'cnum', label: '数量', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],

      currentPage: 1,
      pageSize: 30,
      total: 0
    }
  },
  // 方法集合
  methods: {
    exportExcel() {
      this.$msSystem.postJson(
        this.api + '/npe/generateWealthSettExportUid-1',
        {
          ...this.msForm
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
            this.$msSystem.downloadUrlFile(`财务结算统计${time}.xls`, this.api + '/npe/getWealthSettExportExcel-0?uid=' + data.uid)
          }
        }
      )
    },
    // 体检报告打印模板配置
    dyTempaltePz() {
      this.templateData = {
        reportType: CodeEnum.REPORT_TYPE_26.key,
        requestmode: 'get',
        api: '/npe/getWealthSettPrint-1',
        params: { reportType: CodeEnum.REPORT_TYPE_26.key, chgDateStart: this.msForm.chgDateStart, chgDateEnd: this.msForm.chgDateEnd }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 体检报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 查询
    cx() {
      this.currentPage = 1
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getWealthSettCount-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.tdTjChg = data.tdTjChg
        this.total = data.chgsubList.length
        this.pageData = JSON.parse(JSON.stringify(data.chgsubList))
        this.getCurrentPageData()
      })
    },
    // 打印
    dy() {
      this.getpdfUrl(3)
    },
    // 预览
    yl() {
      this.getpdfUrl(1)
    },
    // pdf导出
    pdfdc() {
      this.getpdfUrl(2)
    },
    getpdfUrl(type) {
      this.printList.dataList = []
      const currentDate = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
      this.printList.dataList.push({ fileName: `财务结算统计一览表_${currentDate}`, params: { reportType: CodeEnum.REPORT_TYPE_26.key, chgDateStart: this.msForm.chgDateStart, chgDateEnd: this.msForm.chgDateEnd } })
      if (type == 1) {
        this.$refs[this.frprintCharge].showpreview(this.printList)
      }
      if (type == 2) {
        this.$refs[this.frprintCharge].exportpdf(this.printList)
      }
      if (type == 3) {
        this.$refs[this.frprintCharge].noshowpreview(this.printList)
      }
    },
    // 汇总
    hz() {
      this.$refs.FinancialSummary.showdialog(this.chgPerList, this.chgTypeList)
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_26.key])
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 收费日期
    eventDateChange() {
      this.msForm.chgDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.chgDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 分页查询
    getCurrentPageData() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
    }
  },
  components: { FinancialSummary },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dataList: {
      handler(newV) {
        if (newV.length > 0) {
          this.layoutActionList[1].disabled = false
          this.layoutActionList[2].disabled = false
          this.layoutActionList[3].disabled = false
          this.layoutActionList[4].disabled = false
          this.layoutActionList[6].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
          this.layoutActionList[2].disabled = true
          this.layoutActionList[3].disabled = true
          this.layoutActionList[4].disabled = true
          this.layoutActionList[6].disabled = true
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 收费日期
    this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 0, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.eventDateChange()
    this.cx()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    // 获取收费人员
    this.$msSystem.get(
      this.api + '/npe/getRecUserList-1',
      { menuCode: '28a16c28f4048fa5' },
      true,
      true,
      data => {
        this.chgPerList = data.userInfoList
      },
      this.onError
    )
    // 获取收费方式
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, success => {
      const arr = []
      // 收费方式
      success.forEach(obj => {
        if (obj.codeLevelNo !== obj.codeNo) {
          arr.push(obj)
        }
      })
      this.chgTypeList = arr
    })
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
      this.$refs.tableref.bodyWrapper.scrollTop = 0
    })
  }
}
</script>

<style lang="less" scoped>
.statis-settlement-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    .formstyle {
      padding-top: 10px;
      .ms-input {
        width: 100% !important;
      }
      .ms-date-picker {
        width: 100% !important;
      }
      .ms-select {
        width: 100% !important;
      }
    }
  }
  &-result {
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    &-statistics {
      display: flex;
      flex-direction: column;
      width: 90%;
      margin-left: 18px;
      font-size: 12px;
      font-weight: 400;
      line-height: 16px;
      color: rgba(32, 41, 55, 1);
      text-align: left;
      letter-spacing: 0;
      vertical-align: top;
      div {
        display: flex;
        // flex-direction: column;
        align-items: flex-start;
        margin-top: 11px;
        span:nth-of-type(1) {
          width: 200px;
          // flex: 1;
          // padding: 9px 0px;
        }
        span:nth-of-type(2) {
          // padding: 9px 0px;
          display: flex;
          flex: 8;
          align-items: flex-start;
          span:nth-of-type(1) {
            width: 70px !important;
          }
        }
      }
      &-content {
        line-height: 16px;
      }
      // div:nth-of-type(2) {
      //   flex: 1;
      //   width: 0px;
      //   display: flex;
      //   span {
      //     display: inline-block;
      //     width: 100%;
      //     span {
      //       white-space: nowrap !important;
      //       overflow: hidden !important;
      //       text-overflow: ellipsis !important;
      //     }
      //   }
      // }
    }
    &-table {
      position: relative;
      flex: 1;
      height: 0;
      margin-top: 16px;
      .tableBox {
        position: absolute;
        width: 100%;
        height: calc(100% - 32px);
        border-top: 1px solid #d0d5d7;
      }
      .pagination {
        position: fixed;
        bottom: 0;
        width: 100%;
      }
    }
    .page-box {
      position: fixed;
      bottom: 0;
      width: 100%;
      background-color: white;
    }
  }
}
/deep/.ms-table thead tr th:nth-last-child(2) {
  // border-right: none !important;
}
</style>
