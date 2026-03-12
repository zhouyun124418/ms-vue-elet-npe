<template>
  <!-- 健康证打印 -->
  <div class="management-health-index">
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @cx="cx" @dk="dk" @mbpz="dyTempaltePz" @dy="dy" @yl="yl" @pdfdc="pdfdc" @qddc="qddc" @chex="eventRevoke" @resetPrinter="resetPrinter" @eventExit="eventExit"></action-index>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint" @returnPrintType="returnPrintType"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="management-health-index-container">
      <!-- 左侧查询 -->
      <div class="management-health-index-container-search">
        <ms-headline title="检索条件" slotLayout="right"></ms-headline>
        <div class="management-health-index-container-search-detail">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 体检类型 -->
            <el-form-item label="体检类型" prop="peTypeList">
              <el-select class="ms-select" style="width:256px!important;" ref="configSearch" popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" @change="change">
                <el-option v-for="item in selectTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>

            <!-- 企业名称 -->
            <el-form-item label="企业名称" prop="">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>

            <!-- 发证类别 -->
            <el-form-item v-if="msForm.peTypeList == 1" label="发证类别" prop="">
              <ms-select-simple :innerWidth="256" ref="certType" @eventSimpleCodeChange="eventSimpleCodeChange" placeholder="请选择" codeTypeCode="1012" clearable></ms-select-simple>
            </el-form-item>

            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.personName" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <el-form-item label="部门名称" prop="">
              <organ-index ref="afterOrgan" :innerWidth="256" @eventInputContentChange="eventInputContentChange"></organ-index>
            </el-form-item>
            <el-form-item label="体检套餐">
              <el-select class="ms-select select-medical-plan-select" style="width:256px!important;" popper-class="ms-select-popper select-medical-plan-popper" v-model="msForm.schIdList" filterable clearable multiple>
                <el-option v-for="item in packgeList" :key="item.rid" :label="item.progName" :value="item.rid">
                  {{ item.progName }}
                </el-option>
              </el-select>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号" prop="">
              <el-input class="ms-input" style="width:120px!important;" v-model="msForm.bhkCodeStart" placeholder="请输入内容" clearable @keyup.enter.native="searchTableList(1, true)"></el-input>
              <span style="display:inline-block;width:8px;height:1px;margin:0 4px;vertical-align: middle !important;background:black;"></span>
              <el-input class="ms-input" style="width:120px!important;" v-model="msForm.bhkCodeEnd" placeholder="请输入内容" clearable @keyup.enter.native="searchTableList(1, true)"></el-input>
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

            <!-- 打印日期 -->
            <el-form-item label="打印日期" v-if="msForm.ifPrint">
              <ms-date-range ref="printDateChange" @eventDateChange="printDateChange"></ms-date-range>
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
            <!-- 发证状态 -->
            <el-form-item label="发证状态">
              <el-radio-group v-model="msForm.certStatus">
                <el-radio class="ms-radio" :label="2">已发证</el-radio>
                <el-radio class="ms-radio" :label="1">未发证</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="searchTableList(1, true)">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
      </div>
      <!-- 右侧表格 -->
      <div class="management-health-index-container-table">
        <ms-headline title="检索结果" slotLayout="right">
          <div class="medical-delay-index-content-right-btnbox">
            <span>
              待打印：
              <span style="color:rgba(212, 48, 48, 1)">{{ noPinrt }}人</span>
            </span>
          </div>
        </ms-headline>
        <div class="management-health-index-container-table-detail">
          <div class="tableBox">
            <div class="tableBox-container">
              <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange" @sort-change="onSortChange">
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
                <el-table-column v-for="(header, index) in tableHeaderList" :sortable="header.sortable" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="true">
                  <template slot-scope="scope">
                    <template v-if="header.prop === 'peDate'">{{ scope.row.peDate && scope.row.peDate.slice(0, 10) }}</template>
                    <template v-else-if="header.prop === 'bhkschList'">{{ progNameStr(scope.row.bhkschList) }}</template>
                    <template v-else-if="header.prop === 'idc'">
                      {{ $msSm.sm4JsDecrypt(scope.row.idc) }}
                    </template>
                    <template v-else-if="header.prop === 'printDate'">
                      <span>{{ scope.row.printDate ? scope.row.printDate.slice(0, 10) : '' }}</span>
                    </template>
                    <template v-else-if="header.prop === 'firstPrintDate'">
                      <span>{{ scope.row.firstPrintDate ? scope.row.firstPrintDate.slice(0, 10) : '' }}</span>
                    </template>
                    <template v-else>{{ scope.row[header.prop] }}</template>
                  </template>
                </el-table-column>
              </el-table>
              <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
            </div>
          </div>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <FailDialog ref="failDialogRef" @refresh="refresh"></FailDialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import tools from '@/assets/js/tools.js'
import FailDialog from '@/views/management/medical/components/FailDialog'
export default {
  name: 'ManagementHealthIndex',
  components: {
    FailDialog
  },
  data() {
    return {
      menuCode: 'a0fce8d12f029f5f',
      api: this.$store.state.api,
      file: this.$store.state.file,
      msFastreport: 'fastReportHealth' + this.$msSystem.uuid(),
      frprint: 'frprintHealth' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      templateData: {},
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'qddc', disabled: true, btncode: '62617f3ebc4588bc' },
        { name: 'chex', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      msForm: {
        // crptId: '',
        perCrptIdList: [],
        certType: '',
        personName: '',
        bhkCodeStart: '',
        bhkCodeEnd: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        ifPrint: false,
        ifExport: '',
        certStatus: 2,
        peTypeList: 1,
        idc: '',
        orgNameLike: '',
        bhkschIdList: '',
        schIdList: [],
        printDateStart: '',
        printDateEnd: ''
      },
      oldpeTypeList: 1,
      currentPeType: '',
      rules: {},
      // 打印
      uid: '',
      showleft: true,
      printList: {
        reportType: CodeEnum.REPORT_TYPE_333.key,
        api: '/npe/printJkz-1',
        dataList: [],
        requestmode: 'postJson' //请求方式，可不传，默认get
      },
      // 全选表格
      noPinrt: 0,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'certTypeName', label: '发证类别', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'bhkCode', label: '体检编号', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'personName', label: '人员姓名', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'idc', label: '身份证号', minWidth: '200', width: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'orgName', label: '部门', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'workNum', label: '工号', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'peDate', label: '体检日期', width: '200', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, initShow: true, sortable: 'custom' },
        { prop: 'bhkschList', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'printDate', label: '最后打印日期', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'firstPrintDate', label: '打印日期', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'printUser', label: '打印人', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'printNum', label: '打印次数', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedList: [], //选中的数据集合
      selectRow: null,
      selectTypeList: [],
      idc: '',
      packgeList: []
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    progNameStr() {
      return arr => {
        const list = []
        arr?.forEach(obj => {
          list.push(obj.progName)
        })
        return list.join(',')
      }
    }
  },
  watch: {
    checkedList: {
      handler(v) {
        // 筛选出状态已发证的数据的数据
        const newVal = v.filter(item => item.certStatus == 2)
        if (newVal.length > 0) {
          this.layoutActionList.map(el => {
            this.$set(el, 'disabled', false)
            return el
          })
          const peTypeName = tools.peTypeFormatter(this.msForm.peTypeList).substring(0, 2)
          const currentDate = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
          const list = []
          const ridArr = newVal.map(it => it.rid)
          list.push({ filepath: '', fileName: `${peTypeName}健康证_${currentDate}`, params: { ridList: ridArr, peType: this.currentPeType, reportType: this.currentPeType == 1 ? CodeEnum.REPORT_TYPE_33.key : CodeEnum.REPORT_TYPE_34.key } })
          this.printList.dataList = list
        } else {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'mbpz' && el.name !== 'dk') this.$set(el, 'disabled', true)
            return el
          })
        }
        const flag = newVal.some(it => it.ifPrint == true)
        const index = this.layoutActionList.findIndex(e => e.name === 'chex')
        if (!flag) {
          this.layoutActionList[index].disabled = true
        } else {
          this.layoutActionList[index].disabled = false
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
    'msForm.ifPrint': {
      handler(v) {
        if (!v) {
          this.msForm.printDateStart = ''
          this.msForm.printDateEnd = ''
        }
      },
      immediate: true
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.getPeTypeList()
  },
  created() {
    this.getCrptAndCurrencyBhkSchList()
  },
  methods: {
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.msForm.perCrptIdList = rids
        this.getCrptAndCurrencyBhkSchList(ridsStr)
      } else {
        this.msForm.perCrptIdList = []
        this.getCrptAndCurrencyBhkSchList('')
      }
    },
    change() {
      this.getCrptAndCurrencyBhkSchList(this.msForm.crptId)
    },
    onSortChange(column) {
      if (column.order) {
        this.msForm.orderColumn = column.prop
        this.msForm.orderFlag = column.order == 'ascending' ? 1 : 2
      } else {
        this.msForm.orderColumn = ''
        this.msForm.orderFlag = ''
      }
      this.cx()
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

    // 部门
    eventInputContentChange() {
      this.msForm.orgNameLike = (this.$refs.afterOrgan && this.$refs.afterOrgan.getInput()) || ''
    },
    // 健康证打印模板配置
    dyTempaltePz() {
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/printJkz-1',
        params: { printTag: 2, ridList: Array.of(this.selectRow.rid), peType: this.selectRow.peType, reportType: this.selectRow.peType == 1 ? CodeEnum.REPORT_TYPE_33.key : CodeEnum.REPORT_TYPE_34.key }
      }
      // 判断打印模板弹框是否打开
      const keys = this.selectRow.peType == 1 ? CodeEnum.REPORT_TYPE_33.key : CodeEnum.REPORT_TYPE_34.key
      tools
        .getPrintModelList(this, Array.of(keys))
        .then(data => {
          if (data.length === 1) {
            this.templateData.params.printId = data[0].rid
            tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }
          // 选择打印模板模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(keys))
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 获取打印模板rid
    confirmOrder(printModel) {
      this.templateData.params.printId = printModel
      tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 健康证打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    getPeTypeList() {
      tools.peTypeList(this, data => {
        this.selectTypeList = data.filter(item => item.key === CodeEnum.PE_RADIATION.key || item.key === CodeEnum.PE_EMPLOYED.key)
        this.msForm.peTypeList = this.oldpeTypeList = this.selectTypeList[0].key
        this.searchTableList(1, true)
      })
    },
    cx() {
      this.searchTableList(1, true)
    },
    returnPrintType(val) {
      const param = {}
      param.printTag = val.type === 1 || val.type === 2 ? 1 : 3
      const ridList = []
      if (val.list) {
        val.list.forEach(item => {
          if (item.params && item.params.rid) {
            ridList.push(item.params.rid)
          } else if (item.params && item.params.ridList) {
            ridList.push(...item.params.ridList)
          }
        })
      }
      if (ridList.length > 0) {
        this.$store.commit('ROUTER_LOADING', true)
        param.ridList = ridList
        this.$msSystem.postJson(this.api + '/npe/updatePrintJkz-1', param, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') return this.searchTableList(1, true)
        })
      }
    },
    // 打印
    dy() {
      this.printList.dataList.forEach((obj, index) => {
        obj.params.printTag = 1
        obj.filepath = ''
      })
      // fastreport打印
      this.$refs[this.frprint].noshowpreview(this.printList)
    },
    // 预览
    yl() {
      this.printList.dataList.forEach((obj, index) => {
        obj.params.printTag = 2
        obj.filepath = ''
      })
      // fastreport打印
      this.$refs[this.frprint].showpreview(this.printList)
    },
    // PDF导出
    pdfdc() {
      this.printList.dataList.forEach((obj, index) => {
        obj.params.printTag = 3
        obj.filepath = ''
      })
      // fastreport打印
      this.$refs[this.frprint].exportpdf(this.printList)
    },
    // 清单导出
    qddc() {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const ridList = []
      this.checkedList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(
        this.api + '/npe/getJkzExportUid-1',
        { ridList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`健康证打印人员清单${time}.xls`, this.api + '/npe/getJkzExport-0?uid=' + data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    //撤销
    eventRevoke() {
      const arr = this.checkedList.filter(it => it.ifPrint)
      this.$msSystem.postJson(
        this.api + '/npe/revokePrintJkz-1',
        {
          ridList: arr.map(it => it.rid)
        },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          if (res.failList?.length > 0) {
            this.$refs.failDialogRef.setShow(res.failList)
          } else {
            this.$msSystem.message(res.mess, 'success')
            this.searchTableList(1, true)
          }
        }
      )
    },
    refresh() {
      this.searchTableList(1, true)
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_333.key])
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 关闭打印弹窗触发
    closedialog() {
      this.searchTableList(this.currentPage, false)
    },
    changepetype(e) {},
    // 企业名称回调
    eventCrptChange() {
      this.msForm.crptId = this.$refs.unitindex.getCrpt()?.rid || ''
      this.msForm.orgNameLike = ''
      this.$refs.afterOrgan && this.$refs.afterOrgan.setCrptId(this.msForm.crptId)
      this.msForm.schIdList = []
      this.getCrptAndCurrencyBhkSchList(this.msForm.crptId)
    },
    getCrptAndCurrencyBhkSchList(crptId) {
      this.$msSystem.get(this.api + '/npe/getCrptAndCurrencyBhkSchList-1', { crptId, peTypeList: this.msForm.peTypeList }, true, true, data => {
        if (data.type === '00') {
          const crpSchList = data.crpSchList || []
          const currencySchList = data.currencySchList || []
          this.packgeList = crpSchList.concat(currencySchList)
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },
    //发证类别回调
    eventSimpleCodeChange() {
      this.msForm.certType = this.$refs.certType.getSimpleCode()?.codeNo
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
    printDateChange() {
      this.msForm.printDateStart = this.$refs.printDateChange.getDateStart()
      this.msForm.printDateEnd = this.$refs.printDateChange.getDateEnd()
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
      //判断是否是体检编号精确查询
      if ((this.msForm.bhkCodeStart && !this.msForm.bhkCodeEnd) || (!this.msForm.bhkCodeStart && this.msForm.bhkCodeEnd)) {
        this.searchAllSelectedTableList()
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      if (this.oldpeTypeList !== this.msForm.peTypeList) {
        this.dataList = []
        this.oldpeTypeList = this.msForm.peTypeList
        if (this.msForm.peTypeList === 4) {
          this.certTypeNameindex = this.tableHeaderList.findIndex(obj => {
            return obj.prop === 'certTypeName'
          })
          this.tableHeaderList = this.tableHeaderList.filter(obj => {
            return obj.prop !== 'certTypeName'
          })
        } else {
          this.tableHeaderList.splice(this.certTypeNameindex, 0, { prop: 'certTypeName', label: '发证类别', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: false, sortable: 'custom' })
        }
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }
      this.currentPage = currentPage
      this.$msSystem.postJson(this.api + '/npe/findBhkjkzList-1', { currentPage: this.currentPage, ...this.msForm, peTypeList: [this.msForm.peTypeList] }, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkjkzList, data.count, clear)
        this.pageSize = data.pageSize
        this.total = data.count
        this.noPinrt = data.noPinrt
        this.currentPeType = this.msForm.peTypeList
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkjkzList.find(e => e.rid === this.selectRow.rid)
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
      this.$msSystem.postJson(this.api + '/npe/findBhkjkzList-1', { ...this.msForm, peTypeList: [this.msForm.peTypeList] }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllSelectedTableList() {
      const checkList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      const bhkCodeList = checkList.map(item => item.bhkCode)
      if (this.msForm.bhkCodeStart) {
        bhkCodeList.push(this.msForm.bhkCodeStart)
      } else {
        bhkCodeList.push(this.msForm.bhkCodeEnd)
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/findBhkjkzList-1', { bhkCodeList, pageSize: 1000, currentPage: 1 }, true, true, this.searchAllSelectedTableListSuccess, this.error)
    },
    searchAllSelectedTableListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkjkzList, data.count, true)
        this.pageSize = 1000
        this.total = data.bhkjkzList.length
        this.currentPeType = this.msForm.peTypeList
        // if (JSON.stringify(this.selectRow) === 'null') return
        // const res = data.bhkjkzList.find(e => e.rid === this.selectRow.rid)
        // if (!res) {
        //   this.selectRow = null
        // }
        // this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkjkzList)
        //this.searchAllTableList()
        // this.getCheckDataList()
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkjkzList)

        setTimeout(() => {
          this.getCheckDataList()
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkjkzList)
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
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.management-health-index {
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
        display: flex !important;
        flex: 1;
        flex-direction: column !important;
        .tableBox {
          position: relative;
          flex: 1;
          height: 0;
          &-container {
            position: absolute;
            width: 100% !important;
            height: 100% !important;
          }
          // /deep/.el-table {
          //   position: absolute;
          //   min-width: 1300px;
          // }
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
