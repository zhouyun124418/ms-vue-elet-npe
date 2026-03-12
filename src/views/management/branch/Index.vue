<template>
  <!-- 单科报告打印 -->
  <div class="management-branch-index">
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @cx="cx" @dk="dk" @dy="dy" @yl="yl" @pdfdc="pdfdc" @qddc="qddc" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter" @eventExit="eventExit"></action-index>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint" @returnPrintType="returnPrintType"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="management-branch-index-container">
      <!-- 左侧查询 -->
      <div class="management-branch-index-container-search">
        <ms-headline title="检索条件" style="height:34px !important;" slotLayout="right"></ms-headline>
        <div class="management-branch-index-container-search-detail">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 体检科室 -->
            <el-form-item label="体检科室" prop="deptIdList">
              <el-select ref="selectDept" class="ms-select" style="width:256px !important;" popper-class="ms-select-popper" v-model="msForm.deptIdList" @change="deptIdChange" filterable placeholder="请选择" clearable multiple>
                <el-option v-for="item in itemList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 企业名称 -->
            <el-form-item label="企业名称" prop="">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>

            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="personName">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.personName" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <!-- 体检编号 -->
            <el-form-item label="体检编号" prop="">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.bhkCode" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <el-form-item label="证件号码">
              <el-input class="ms-input" style="width:252px !important;" v-model="msForm.idc" maxlength="50" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <!-- 登记日期 -->
            <el-form-item label="登记日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>

            <!-- 体检日期 -->
            <el-form-item label="体检日期">
              <ms-date-range ref="physicalDateChange" @eventDateChange="physicalDateChange"></ms-date-range>
            </el-form-item>
            <!-- 打印状态 -->
            <el-form-item label="打印状态">
              <el-radio-group v-model="msForm.ifPrint">
                <el-radio class="ms-radio" label="">全部</el-radio>
                <el-radio class="ms-radio" :label="false">未打印</el-radio>
                <el-radio class="ms-radio" :label="true">已打印</el-radio>
              </el-radio-group>
            </el-form-item>

            <!-- 导出状态 -->
            <el-form-item label="导出状态">
              <el-radio-group v-model="msForm.ifExport">
                <el-radio class="ms-radio" label="">全部</el-radio>
                <el-radio class="ms-radio" :label="false">未导出</el-radio>
                <el-radio class="ms-radio" :label="true">已导出</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="searchTableList(1, true)">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color: #000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
      </div>
      <!-- 右侧表格 -->
      <div class="management-branch-index-container-table">
        <ms-headline title="检索结果" style="height:34px !important;" slotLayout="right"></ms-headline>
        <div class="management-branch-index-container-table-detail">
          <div class="tableBox">
            <!-- 全选表格 -->
            <el-table class="ms-table" :key="tableKey" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <!-- 'rid'，集合中的唯一字段名称，默认rid -->
              <!-- 'checked'，集合中表示选中的字段名称，默认checked -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'peDate'">{{ scope.row.peDate && scope.row.peDate.slice(0, 10) }}</template>
                  <template v-else-if="header.prop === 'workInfoList'">{{ bhkCodeStr(scope.row.workInfoList || []) }}</template>
                  <template v-else-if="header.prop === 'workNum'">{{ workNumStr(scope.row.workInfoList || []) }}</template>
                  <template v-else-if="header.prop === 'basicBhkschList'">{{ progNameStr(scope.row.basicBhkschList || []) }}</template>
                  <template v-else>{{ scope.row[header.prop] }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool.js'
export default {
  name: 'ManagementBranchIndex',
  data() {
    return {
      menuCode: 'be3cf67a99a933c3',
      api: this.$store.state.api,
      file: this.$store.state.file,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'qddc', disabled: true, btncode: 'e7da894150286d75' },
        { name: 'mbpz', disabled: false }
      ],
      msFastreport: 'fastreportBranch' + this.$msSystem.uuid(),
      frprint: 'frprintBranch' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      templateData: {},
      uid: '',
      showleft: true,
      printList: {
        reportType: CodeEnum.REPORT_TYPE_28.key,
        api: '',
        dataList: []
      },
      itemList: [],
      msForm: {
        deptIdList: [],
        // crptId: '',
        perCrptIdList: [],
        personName: '',
        bhkCode: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        ifPrint: false,
        ifExport: '',
        idc: ''
      },
      olddeptId: [],
      rules: {
        deptIdList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检科室')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      // 全选表格
      noPinrt: 0,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '135', minWidth: '135', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sexName', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'perCrptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workInfoList', label: '部门', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'basicBhkschList', label: '体检套餐', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedList: [], //选中的数据集合
      selectRow: null,
      idc: '',
      reportList: []
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    // 套餐
    progNameStr() {
      return arr => {
        const list = []
        arr.forEach(obj => {
          if (obj.progName) {
            list.push(obj.progName)
          }
        })
        return list.join(',')
      }
    },
    // 部门
    bhkCodeStr() {
      return arr => {
        const list = []
        arr.forEach(obj => {
          if (obj.orgName) {
            list.push(obj.orgName)
          }
        })
        return list.join(',')
      }
    },
    // 工号
    workNumStr() {
      return arr => {
        const list = []
        arr.forEach(obj => {
          if (obj.workNum) {
            list.push(obj.workNum)
          }
        })
        return list.join(',')
      }
    }
  },
  watch: {
    checkedList: {
      handler(newVal) {
        if (newVal.length === 0) {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'dk') this.$set(el, 'disabled', true)
            return el
          })
        } else {
          this.layoutActionList.map(el => {
            this.$set(el, 'disabled', false)
            return el
          })
        }
      },
      deep: true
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
    }
  },
  methods: {
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        this.msForm.perCrptIdList = rids
      } else {
        this.msForm.perCrptIdList = []
      }
    },
    dk() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },

    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.idc = data.IDCard
      this.msForm.idc = this.idc
      this.cx()
    },
    // 单科报告打印模板配置 deptIdList
    dyTempaltePz() {
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/designDeptReportTemplate-1',
        params: { ridList: Array.of(this.selectRow.rid), deptId: '', ifPrint: false, printTag: 2 }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getPrintDeptReportList-1',
        {
          deptIdList: this.olddeptId
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          this.reportList = data.reportList
          if (!this.reportList.length) return this.$msSystem.message('当前科室未配置默认打印模板', 'error')
          if (this.reportList.length === 1) {
            this.templateData.params.printId = this.reportList[0].printId
            this.templateData.params.deptId = this.reportList[0].deptId
            Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }

          const printIdList = this.reportList.map(it => it.printId)
          // 选择打印模板模板（弹框）
          this.$refs[this.templateSelectRef].setShowOne(printIdList)
        },
        this.error
      )

      // Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_28.key), this.olddeptId)
      //   .then(data => {
      //     if (!data.length) return this.$msSystem.message('当前科室未配置默认打印模板', 'error')
      //     if (data.length === 1) {
      //       this.templateData.params.printId = data[0].rid
      //       Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
      //       return
      //     }
      //     // 选择打印模板模板（弹框）
      //     this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_28.key))
      //   })
      //   .catch(err => {
      //     this.$msSystem.message(`${err.mess}`, 'error')
      //   })
    },
    // 获取打印模板rid
    confirmOrder(printModel) {
      this.templateData.params.printId = printModel
      this.templateData.params.deptId = this.reportList.find(it => it.printId == printModel)?.deptId
      Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 单科报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 打印、导出回调
    returnPrintType(val) {
      const param = {}
      param.printTag = val.type === 1 || val.type === 2 ? 1 : 3
      const ridList = []
      const deptIdList = []
      if (val.list) {
        val.list.forEach(item => {
          if (item.params && item.params.ridList) {
            ridList.push(...item.params.ridList)
          }
          if (item.params && item.params.deptIdList) {
            deptIdList.push(...item.params.deptIdList)
          }
        })
      }
      if (ridList.length > 0) {
        param.ridList = [...new Set(ridList)]
        param.deptIdList = [...new Set(deptIdList)]
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/updatePrintDeptReport-1', param, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') return this.searchTableList(1, true)
        })
      }
    },
    // 直接打印或预览或导出
    printerPdf(bool, isShow, isPdf, type) {
      Tool.printPromptPromiseApi(this)
        .then(res => {
          if (!res.deptIdListWithParam.length) return this.$msSystem.message(`${res.noticeMsg}`, 'error')
          if (res.deptIdListWithParam.length) {
            // 打印
            if (type == 1) {
              if (!res.noticeMsg) {
                // 处理打印数据
                const printList = Tool.handlerExportPdfParamer(this, res.deptIdListWithParam, bool, type)
                this.$refs[this.frprint].noshowpreview(printList)
                return
              }
              return this.$msSystem
                .windowTop()
                .vm.$msgbox({ customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', title: '信息提示', message: `${res.noticeMsg}，请确认是否继续打印？`, confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
                .then(() => {
                  // 处理打印数据
                  const printList = Tool.handlerExportPdfParamer(this, res.deptIdListWithParam, bool, type)
                  this.$refs[this.frprint].noshowpreview(printList)
                })
                .catch(() => {
                  // 取消
                })
            } else if (isPdf) {
              // 处理导出数据
              const params = Tool.handlerExportPdfParamer(this, res.deptIdListWithParam, bool, type)
              this.$refs[this.frprint].exportpdf(params)
            } else if (isShow) {
              // 预览
              const ridList = this.checkedList.map(item => item.rid)
              const dataList = []
              res.deptIdListWithParam.map(e => {
                dataList.push({ params: { ridList: ridList, deptIdList: Array.of(e), ifPrint: bool, printTag: type } })
              })
              const printList = {
                reportType: CodeEnum.REPORT_TYPE_28.key,
                requestmode: 'postJson',
                api: '/npe/printDeptReport-1',
                dataList: dataList
              }
              // 预览
              this.$refs[this.frprint].showpreview(printList)
            }
          }
        })
        .catch(err => {})
    },

    cx() {
      this.searchTableList(1, true)
    },
    // 打印
    dy() {
      this.printerPdf(true, false, false, 1)
    },
    // 预览
    yl() {
      this.printerPdf(false, true, false, 2)
    },
    // pdf导出
    pdfdc() {
      this.printerPdf(false, false, true, 3)
    },
    // 清单导出
    qddc() {
      // 如果正在加载，则return
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const ridList = []
      this.checkedList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(
        this.api + '/npe/getDeptBhkExportUid-1',
        { ridList, deptIdList: this.olddeptId },
        true,
        true,
        data => {
          if (data.type === '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`单科报告打印人员清单${time}.xls`, this.api + '/npe/getDeptBhkExport-0?uid=' + data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    // 重置打印机
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_28.key])
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 关闭打印弹窗触发
    closedialog() {
      this.searchTableList(this.currentPage, false)
    },
    // 体检科室回调
    deptIdChange(e) {
      if (e) {
        this.$msLocalStorage.addLocalStorage('branchdeptId', e)
      } else {
        this.$msLocalStorage.delLocalStorage('branchdeptId')
      }
    },
    // 企业名称回调
    eventCrptChange() {
      this.msForm.crptId = this.$refs.unitindex.getCrpt()?.rid
    },
    // 登记日期
    eventDateChange() {
      this.msForm.rcdDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 体检日期
    physicalDateChange() {
      this.msForm.peDateStart = this.$refs.physicalDateChange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateChange.getDateEnd()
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
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.searchTableList(currentPage, false)
    },
    // clear表示是否重新查询
    searchTableList(currentPage, clear) {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.olddeptId = this.msForm.deptIdList
          this.$store.commit('ROUTER_LOADING', true)
          this.currentPage = currentPage
          this.$msSystem.postJson(this.api + '/npe/getBhkByDept-1', { currentPage: this.currentPage, ...this.msForm }, true, true, this.searchTableListSuccess, this.error, { clear })
        }
      })
    },
    searchTableListSuccess(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkList, data.count, clear)
        this.pageSize = data.pageSize
        this.total = data.count
        this.noPinrt = data.noPinrt
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkList.find(e => e.rid === this.selectRow.rid)
        if (!res) {
          this.selectRow = null
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getBhkByDept-1', { ...this.msForm }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.checkedList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },

  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.$msSystem.get(
      this.api + '/npe/findDeptList-1',
      {},
      true,
      true,
      data => {
        if (data.type === '00') {
          this.itemList = data.deptList
          const ids = this.$msLocalStorage.getLocalStorage('branchdeptId')
          if (ids && ids != null && ids != 'null') {
            this.msForm.deptIdList = ids.split(',')
          }
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
        this.searchTableList(1, true)
      },
      this.error
    )
  }
}
</script>

<style lang="less" scoped>
.management-branch-index {
  display: flex !important;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-container {
    display: flex;
    flex: 1;
    &-search {
      flex: 0 0 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      &-detail {
        margin-top: 8px;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
    }
    &-table {
      display: flex !important;
      flex: 1;
      flex-direction: column !important;
      &-detail {
        position: relative;
        flex: 1;
        height: 0;
        .tableBox {
          position: absolute;
          width: 100% !important;
          height: 100% !important;
          /deep/.ms-table .el-table__body tr td:last-child .cell {
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
          }
          /deep/.el-table__body {
            overflow: hidden !important;
          }
        }
      }
    }
  }
}
</style>
