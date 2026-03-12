<template>
  <!-- 健康证打印 -->
  <div class="management-health-index">
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @cx="cx" @mbpz="dyTempaltePz" @dy="dy" @yl="yl" @pdfdc="pdfdc" @qddc="qddc" @resetPrinter="resetPrinter" @eventExit="eventExit"></action-index>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint" @returnPrintType="returnPrintType"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <div class="management-health-index-container">
      <!-- 左侧查询 -->
      <div class="management-health-index-container-search">
        <ms-headline title="检索条件" slotLayout="right"></ms-headline>
        <div class="management-health-index-container-search-detail">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 登记日期 -->
            <el-form-item label="采集日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="采集人员" prop="peTypeList">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.collDoctorUidList" placeholder="请选择" multiple clearable>
                <el-option v-for="item in collDocList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="采集类型" prop="peTypeList">
              <el-select class="ms-select" style="width:256px!important;" ref="configSearch" popper-class="ms-select-popper" v-model="msForm.collType" placeholder="请选择">
                <el-option v-for="item in samplingTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="体检编号" prop="">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.bhkCode" placeholder="请输入内容" clearable></el-input>
            </el-form-item>
            <el-form-item label="条码号" prop="">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.barcode" placeholder="请输入内容" clearable></el-input>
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
          <div>
            <span style="margin-right:10px;font-size: 12px">打印模板</span>
            <el-select class="ms-select model-select" popper-class="ms-select-popper" v-model="printModel" placeholder="请选择">
              <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
            </el-select>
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
                    <template v-if="header.prop === 'sex'">{{ scope.row.sex == '10010001' ? '男' : '女' }}</template>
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
      menuCode: 'ba6e8453dc95d496',
      api: this.$store.state.api,
      file: this.$store.state.file,
      msFastreport: 'fastReportHealth' + this.$msSystem.uuid(),
      frprint: 'frprintHealth' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      templateData: {},
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'qddc', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      msForm: {
        collTimeStart: '',
        collTimeEnd: '',
        collDoctorUidList: [],
        collType: '10140002',
        bhkCode: '',
        barcode: ''
      },
      oldpeTypeList: 1,
      currentPeType: '',
      rules: {},
      // 打印
      uid: '',
      showleft: true,
      printList: {
        reportType: CodeEnum.REPORT_TYPE_45.key,
        api: '/npe/getBarCodeListReport-1',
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
        { prop: 'bhkCode', label: '体检编号', width: '180', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'personName', label: '姓名', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', minWidth: '200', width: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'barcode', label: '条码编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'deptName', label: '体检科室', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'bhkcombiText', label: '项目组合', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'bhkitmNameStr', label: '体检项目', width: '200', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'collDoctor', label: '采集人', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'collTime', label: '采集日期', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedList: [], //选中的数据集合
      selectRow: null,
      selectTypeList: [],
      idc: '',
      packgeList: [],
      samplingTypeList: [],
      collDocList: [],
      selectModeList: [],
      printModel: ''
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
    printModel: {
      handler(v) {
        if (this.printList.dataList && this.printList.dataList.length > 0) {
          this.printList.dataList[0].params.printId = v
        }
      }
    },
    checkedList: {
      handler(v) {
        // 筛选出状态已发证的数据的数据
        if (v && v.length > 0) {
          this.layoutActionList.map(el => {
            this.$set(el, 'disabled', false)
            return el
          })
          // const peTypeName = tools.peTypeFormatter(this.msForm.peTypeList).substring(0, 2)
          const currentDate = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
          const list = []
          list.push({ filepath: '', fileName: `采集流转单_${currentDate}`, params: { bhkcombiList: v, printId: this.printModel } })
          this.printList.dataList = list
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
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.$refs['eventDateChange'] && this.$refs['eventDateChange'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.msForm.collTimeStart = this.$refs.eventDateChange.getDateStart()
    this.msForm.collTimeEnd = this.$refs.eventDateChange.getDateEnd()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.searchTableList(1, true)
    // this.getPeTypeList()
  },
  created() {
    // this.getCrptAndCurrencyBhkSchList()
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_COLL_TYPE.key, this.initSamplingTypeList)
    this.getCollDocList()
    this.getPrintModelList()
  },
  methods: {
    getPrintModelList() {
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.selectModeList = data.parameterPrintList.filter(item => item.reportType == '45')
        if (this.selectModeList && this.selectModeList.length > 0) {
          this.printModel = this.selectModeList[0].rid
        }
      })
    },
    getCollDocList() {
      this.$msSystem.get(
        this.api + '/npe/getUserInfoListByUnitUid-1',
        {},
        true,
        true,
        data => {
          if (data.type !== '00') {
            return this.$msSystem.message(`获取采集人列表失败`, 'error')
          }
          this.collDocList = data.userInfoList
        },
        () => {
          this.$msSystem.message(`获取采集人列表失败`, 'error')
        }
      )
    },
    initSamplingTypeList(data) {
      this.samplingTypeList = data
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

    // 健康证打印模板配置
    dyTempaltePz() {
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/getBarCodeListReport-1',
        params: { bhkcombiList: [this.selectRow] }
      }
      // 判断打印模板弹框是否打开
      const keys = CodeEnum.REPORT_TYPE_45.key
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
      if (!this.printModel) return this.$msSystem.message(`请选择打印模板`, 'error')
      // this.printList.dataList.forEach((obj, index) => {
      //   obj.params.printTag = 1
      //   obj.filepath = ''
      // })
      // fastreport打印
      this.$refs[this.frprint].noshowpreview(this.printList)
    },
    // 预览
    yl() {
      if (!this.printModel) return this.$msSystem.message(`请选择打印模板`, 'error')
      // this.printList.dataList.forEach((obj, index) => {
      //   obj.params.printTag = 2
      //   obj.filepath = ''
      // })
      // fastreport打印
      this.$refs[this.frprint].showpreview(this.printList)
    },
    // PDF导出
    pdfdc() {
      this.printList.dataList.forEach((obj, index) => {
        obj.filepath = ''
      })
      // fastreport打印
      this.$refs[this.frprint].exportpdf(this.printList)
    },
    // 清单导出
    qddc() {
      if (this.routerLoading) return
      // this.$store.commit('ROUTER_LOADING', true)
      const commitData = {
        collTimeStart: this.msForm.collTimeStart,
        collTimeEnd: this.msForm.collTimeEnd,
        bhkcombiList: this.checkedList
      }

      this.$msSystem.postJson(
        this.api + '/npe/getBarCodeListExportUid-1',
        commitData,
        true,
        true,
        data => {
          // this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            setTimeout(() => {
              const fileUrl = this.api + '/npe/getBarCodeListExport-0?uid=' + data.uid // 替换为你的文件 URL
              window.open(fileUrl)
            }, 500)
            //this.$msSystem.downloadUrlFile(`采集流转单${this.msForm.collTimeStart}~${this.msForm.collTimeEnd}.xls`, this.api + '/npe/getBarCodeListExport-0?uid=' + data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },

    refresh() {
      this.searchTableList(1, true)
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_45.key])
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 关闭打印弹窗触发
    closedialog() {
      this.searchTableList(this.currentPage, false)
    },
    changepetype(e) {},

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
      this.msForm.collTimeStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.collTimeEnd = this.$refs.eventDateChange.getDateEnd()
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
      //判断是否是体检编号精确查询
      if ((this.msForm.bhkCodeStart && !this.msForm.bhkCodeEnd) || (!this.msForm.bhkCodeStart && this.msForm.bhkCodeEnd)) {
        this.searchAllSelectedTableList()
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      this.$msSystem.postJson(this.api + '/npe/getBarCodeCollList-1', { currentPage: this.currentPage, ...this.msForm }, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkcombiList, data.bhkcombiCount, clear)
        this.pageSize = data.pageSize
        this.total = data.bhkcombiCount
        this.noPinrt = data.noPinrt
        this.currentPeType = this.msForm.peTypeList
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkcombiList.find(e => e.rid === this.selectRow.rid)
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
      this.$msSystem.postJson(this.api + '/npe/getBarCodeCollList-1', { ...this.msForm }, true, true, this.searchAllTableListSuccess, this.error)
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
      this.$msSystem.postJson(this.api + '/npe/getBarCodeCollList-1', { bhkCodeList, pageSize: 1000, currentPage: 1 }, true, true, this.searchAllSelectedTableListSuccess, this.error)
    },
    searchAllSelectedTableListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkcombiList, data.bhkcombiCount, true)
        this.pageSize = 1000
        this.total = data.bhkcombiList.length
        this.currentPeType = this.msForm.peTypeList
        // if (JSON.stringify(this.selectRow) === 'null') return
        // const res = data.bhkcombiList.find(e => e.rid === this.selectRow.rid)
        // if (!res) {
        //   this.selectRow = null
        // }
        // this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkcombiList)
        //this.searchAllTableList()
        // this.getCheckDataList()
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkcombiList)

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
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkcombiList)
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
