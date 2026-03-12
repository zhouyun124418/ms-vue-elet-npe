<template>
  <!-- 延期管理 -->
  <div class="medical-delay-index">
    <!-- fastreport 流转单、条码打印 -->
    <frprint :ref="frprint"></frprint>
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @hfjc="hfjc" @qx="qx" @dy="dy" @lzddc="lzddc" @qddc="qddc" @resetPrinter="resetPrinter" @eventExit="eventExit" @cx="searchTableList(1, true)"></action-index>
    <pdf-printer ref="printer" :uid="uid" :showleft="showleft"></pdf-printer>
    <div class="medical-delay-index-content">
      <div class="medical-delay-index-content-left" v-show="ifPanelShow">
        <ms-headline title="检索条件" slotLayout="right">
          <div class="medical-delay-index-content-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="medical-delay-index-content-left-search">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 检查机构 -->
            <el-form-item label="检查机构" prop="insUnitUid">
              <el-select class="ms-select" style="width:256px!important;" ref="" v-model="msForm.insUnitUid" popper-class="ms-select-popper" placeholder="请选择" clearable>
                <el-option v-for="item in insUnitList" :key="item.rid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号" prop="bhkCode">
              <el-input style="width:256px!important;" v-model="msForm.bhkCode" class="ms-input" clearable></el-input>
            </el-form-item>
            <!-- 证件号码 -->
            <el-form-item label="证件号码" prop="idc">
              <el-input style="width:256px!important;" v-model="msForm.idc" class="ms-input" clearable></el-input>
            </el-form-item>
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="personNameLike">
              <el-input style="width:256px!important;" v-model="msForm.personNameLike" class="ms-input" clearable></el-input>
            </el-form-item>
            <!-- 企业名称 -->
            <!-- <el-form-item label="企业名称" prop="crptId">
              <unit-index :innerWidth="256" ref="unitindex" @eventCrptChange="eventCrptChange" placeholder="请选择" clearable></unit-index>
            </el-form-item> -->
            <el-form-item label="用人单位">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <el-form-item label="用工单位">
              <export-company-index :innerWidth="256" ref="companySelect2" @eventConfirm="eventCompanySelect2" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="体检类型" prop="peTypes">
              <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
            </el-form-item>
            <!-- 登记日期 -->
            <el-form-item label="登记日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>

            <!-- 延期日期 -->
            <el-form-item label="延期日期">
              <ms-date-range ref="delayDateChange" @eventDateChange="delayDateChange" :limitDateNow="false"></ms-date-range>
            </el-form-item>
            <!-- 体检套餐 -->
            <el-form-item label="体检套餐" prop="">
              <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
            </el-form-item>
            <!-- 是否超时 -->
            <el-form-item label="是否超时">
              <el-radio-group v-model="msForm.ifDelayOverTime">
                <el-radio class="ms-radio" :label="false">未超时</el-radio>
                <el-radio class="ms-radio" :label="true">已超时</el-radio>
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
      <!-- 展开查询条件 -->
      <div class="medical-delay-index-content-lefthide" v-show="!ifPanelShow">
        <div class="medical-delay-index-content-lefthide-btnbox" @click="ifPanelShow = true">
          <i :class="ifShowIcon" />
        </div>
        <div class="medical-delay-index-content-lefthide-textbox">
          展开查询条件
        </div>
      </div>
      <!-- 右侧 -->
      <div class="medical-delay-index-content-right">
        <ms-headline title="检索结果" slotLayout="right">
          <div class="medical-delay-index-content-right-btnbox">
            <span>
              延期超时：
              <span style="color:rgba(212, 48, 48, 1)">{{ overTimeCount }}人</span>
            </span>
            <span>
              延期未处理：
              <span style="color:rgba(34, 84, 140, 1)">{{ delayAllCount }}人</span>
            </span>
          </div>
        </ms-headline>
        <div class="medical-delay-index-content-right-table">
          <div class="tableBox" :key="onlyKey">
            <!-- 全选表格 -->
            <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row :cell-class-name="cellstyle">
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
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="['idc', 'mobileTel '].indexOf(header.prop) == -1">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'bhkCode'">
                    {{ scope.row.bhkCode }}
                    <ms-sign v-if="scope.row.ifDelayOverTime" innerBgColor="#e75d55" style="margin-left:10px;line-height: 16px">超时</ms-sign>
                  </template>
                  <template v-if="header.prop === 'personName'">{{ scope.row.personName }}</template>
                  <template v-if="header.prop === 'delayDate'">
                    {{ scope.row.delayDate && scope.row.delayDate.substring(0, 10) }}
                  </template>
                  <template v-if="header.prop === 'delayItems'">{{ scope.row.delayItems }}</template>
                  <template v-if="header.prop === 'sexName'">{{ scope.row.sexName }}</template>
                  <template v-if="header.prop === 'idc'">
                    <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top" :disabled="false">
                      <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                    </el-tooltip>
                  </template>
                  <template v-if="header.prop === 'mobileTel'">
                    <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top" :disabled="false">
                      <span>{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                    </el-tooltip>
                  </template>
                  <template v-if="header.prop === 'workInfoList'">{{ workInfoType(scope.row.workInfoList) }}</template>
                  <template v-if="header.prop === 'bhkschNames'">{{ scope.row.bhkschNames }}</template>
                  <template v-if="header.prop === 'peDate'">{{ scope.row.peDate && scope.row.peDate.substring(0, 10) }}</template>
                  <template v-if="header.prop === 'crptName'">{{ scope.row.crptName }}</template>
                  <template v-if="header.prop === 'orgName'">{{ scope.row.orgName }}</template>
                  <template v-if="header.prop === 'workNum'">{{ scope.row.workNum }}</template>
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
    <!-- 打印条码弹窗 -->
    <el-dialog custom-class="ms-dialog" title="补打条码" width="750px" height="400px" :visible.sync="barcodeVisible" :close-on-click-modal="false" @close="closedialogprinter">
      <div class="itemNamesClass">
        <div style="margin-right:12px;">
          项目组合：
          <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="itemNameList" placeholder="请选择" clearable filterable :filter-method="filteritemName">
            <el-option v-for="item in showdeptList" :label="item.bhkitmcombiName" :value="item.bhkitmcombiName" :key="item.bhkitmcombiName"></el-option>
          </el-select>
        </div>

        <el-button class="ms-button ms-button-primary-28" type="primary" @click="itemNameListchange()">查询</el-button>
      </div>
      <el-table class="ms-table" ref="msTable" style="width: 100%" height="450px" row-key="barcode" :data="showbarCodeList" border stripe @selection-change="handleSelectionChange">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column type="selection" label="选择" width="55" header-align="center" align="center"></el-table-column>
        <el-table-column prop="personName" label="人员姓名" width="90" header-align="center" align="center">
          <template slot-scope="scoped">
            {{ scoped.row.tdTjBhkExp && scoped.row.tdTjBhkExp.personName }}
          </template>
        </el-table-column>
        <el-table-column prop="barcode" label="条码号" width="130" header-align="center" align="center"></el-table-column>
        <el-table-column prop="itemNames" label="项目组合" min-width="200" header-align="center" align="left" show-overflow-tooltip></el-table-column>
      </el-table>
      <div slot="footer" class="dialog-footer" style="display:flex;align-items:center;justify-content:space-between;">
        <el-pagination class="ms-pagination" background @current-change="dialogcurrentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="dialogpageSize" :current-page.sync="dialogcurrentPage" :total="dialogtotal">
          <span>查询到 {{ dialogtotal }} 条记录，共 {{ parseInt((dialogtotal + dialogpageSize - 1) / dialogpageSize) }} 页</span>
        </el-pagination>
        <div>
          <el-button class="ms-button ms-button-secondary-28" @click="barcodeVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
        </div>
      </div>
    </el-dialog>
    <!-- 缺项弹窗 -->
    <DelayDialogIndex ref="delayDialogIndex" @comfirm="sure"></DelayDialogIndex>
  </div>
</template>

<script>
import DelayDialogIndex from './components/DelayDialog'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'MedicalDelayIndex',
  components: { DelayDialogIndex },
  data() {
    return {
      menuCode: 'a05d0fd3a8923c11',
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      frprint: 'frprint_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        {
          prop: 'bhkCode',
          label: '体检编号',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          initShow: false
        },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'delayDate', label: '延期日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'delayItems', label: '延期项目', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '100', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'idc',
          label: '证件号码',
          width: '140',
          minWidth: '140',
          headerAlign: 'center',
          align: 'center',
          resizable: true
        },
        { prop: 'mobileTel', label: '联系方式', width: '105', minWidth: '105', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workInfoList', label: '体检类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschNames', label: '体检套餐', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      tools: Tools,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'hfjc', chineseaname: '恢复检查', ico: require('@/assets/ico/ic_huifu.png'), disabled: true },
        { name: 'qx', disabled: true },
        {
          name: 'dy',
          reportName: '打印',
          ico: require('@/assets/ico/ic_dayin.png'),
          disabled: true,
          list: [
            { name: 'tj', ico: require('@/assets/ico/small/ic_dayin.svg'), menuname: '打印流转单' },
            { name: 'tj', ico: require('@/assets/ico/small/ic_dayin.svg'), menuname: '打印条码' }
          ]
        },
        { name: 'lzddc', chineseaname: '流转单导出', ico: require('@/assets/ico/ic_PDFdaochu.png'), disabled: true },
        { name: 'qddc', disabled: true, btncode: '268e168b030d500b' }
      ],
      onlyKey: '',
      uid: '',
      showleft: true,
      printList: {
        reportType: CodeEnum.REPORT_TYPE_18.key,
        requestmode: 'postJson',
        api: '/npe/transferOrder-1',
        dataList: []
      },
      printList1: {
        reportType: CodeEnum.REPORT_TYPE_19.key,
        requestmode: 'postJson',
        api: '/npe/batchPrintBhkBarcode-1',
        dataList: []
      },
      ifPanelShow: true,
      insUnitList: [],
      msForm: {
        insUnitUid: '',
        bhkCode: '',
        idc: '',
        personNameLike: '',
        // crptId: '',
        perCrptIds: '',
        workCrptIds: '',
        peTypes: [],
        rcdDateStart: '',
        rcdDateEnd: '',
        delayDateStart: '',
        delayDateEnd: '',
        bhkschIds: [],
        ifDelayOverTime: false
      },
      rules: {},
      overTimeCount: 0,
      delayAllCount: 0,
      selectBusinessListRef: 'selectBusinessList_' + this.$msSystem.uuid(),
      selectDataList: [],
      // 全选表格
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedList: [], //选中的数据集合
      // 打印条码弹窗
      barcodeVisible: false,
      barCodeList: [],
      filterbarCodeList: [],
      showbarCodeList: [],
      checkedBarCodeList: [],
      itemNameList: [],
      showdeptList: '',
      dialogcurrentPage: 1,
      dialogpageSize: 18,
      dialogtotal: 0,
      missDelayDefaultDes: {},
      crptIdList: [] //选择的用人单位&用工单位，用于套餐查询
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    workInfoType() {
      return arrType => {
        const list = ['从业体检', '招工体检', '职业体检', '放射体检', '公卫体检', '福利体检']
        const workStateList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]
        const arr = []
        arrType.forEach(obj => {
          const filterList = workStateList.filter(item => {
            return obj.workState == item.key
          })
          if (filterList.length > 0) {
            arr.push(list[obj.peType - 1] + '(' + filterList[0].value + ')')
          } else {
            arr.push(list[obj.peType - 1])
          }
        })
        return arr.join(', ')
      }
    },
    peTypeStr() {
      const arr = []
      this.msForm.peTypes.forEach(item => {
        const obj = this.peTypeList.find(it => it.key == item)
        arr.push(obj.value)
      })
      return arr.length ? arr.join('、') : ''
    }
  },
  watch: {
    checkedList: {
      handler(newVal) {
        if (newVal.length > 0) {
          this.layoutActionList.forEach((item, idx) => {
            if (idx !== 0) {
              item.disabled = false
            }
          })
        } else {
          this.layoutActionList.forEach((item, idx) => {
            if (idx !== 0) {
              item.disabled = true
            }
          })
        }
      }
    },
    dialogcurrentPage: {
      handler(newVal) {
        this.showbarCodeList = this.filterbarCodeList.slice((newVal - 1) * this.dialogpageSize, newVal * this.dialogpageSize - 1)
      }
    }
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIds = checkData.map(i => i.rid)
    },
    // 缺项弹框
    sure(dialogForm) {
      const list = []
      this.checkedList.forEach(item => {
        list.push(item.rid)
      })
      const data = {
        bhkIdList: list,
        missItemOpType: dialogForm.missItemOpType,
        missResult: dialogForm.missResult,
        rmk: dialogForm.rmk,
        bhkitmCombiIdList: dialogForm.checkDataList.map(e => e.bhkitmcombiId)
      }
      this.$msSystem.postJson(
        this.api + '/npe/dealMissItemBhkInfo-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.searchTableList(this.currentPage, false)
            this.checkedList = []
            this.onlyKey = this.$msSystem.uuid()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypes = arr.map(e => e.key)
    },
    operateType(type, dialogForm) {
      const list = []
      this.checkedList.forEach(item => {
        list.push(item.rid)
      })
      const data = { bhkList: list, operateType: type }
      this.$msSystem.postJson(
        this.api + '/npe/dealWithBhkDelay-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.searchTableList(this.currentPage, false)
            this.checkedList = []
            this.onlyKey = this.$msSystem.uuid()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 恢复检查
    hfjc() {
      this.operateType(1)
    },
    // 缺项
    qx() {
      this.$refs.delayDialogIndex && this.$refs.delayDialogIndex.setShow(this.missDelayDefaultDes.missItemDescribe, this.checkedList)
    },
    // 打印
    dy(e) {
      //流转单
      if (e == 0) {
        this.showleft = true
        this.lzdPrinterOrExport()
        this.$refs[this.frprint].showpreview(this.printList)
      }
      // 条码
      if (e == 1) {
        this.barcodeVisible = true
        const list = []
        this.checkedList.forEach(item => {
          list.push(item.rid)
        })
        this.$msSystem.postJson(
          this.api + '/npe/getBatchBhkBarcodeList-1',
          { bhkIdList: list, ifDelay: true },
          true,
          true,
          data => {
            if (data.type === '00') {
              this.barCodeList = data.barCodeList
              this.filterbarCodeList = [...this.barCodeList]
              this.showbarCodeList = this.filterbarCodeList.slice(this.dialogcurrentPage - 1, this.dialogcurrentPage * this.dialogpageSize)
              this.dialogtotal = data.barCodeList.length
            } else {
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.onError
        )
      }
    },
    //流转单导出
    lzddc() {
      this.printList.dataList = []
      this.checkedList.map(e => {
        this.printList.dataList.push({ fileName: `${e.bhkCode}_${e.personName}`, params: { bhkId: e.rid, ifDelay: true, reportType: CodeEnum.REPORT_TYPE_18.key, bhkIdList: Array.of(e.rid) } })
      })
      this.$refs[this.frprint].exportpdf(this.printList)
    },
    // 流转单打印
    lzdPrinterOrExport() {
      this.setPrintList(this.checkedList)
    },
    setPrintList(list) {
      const params = []
      list.map(item => {
        params.push(item.rid)
      })
      this.printList.dataList = [{ params: { bhkId: list[0].rid, ifDelay: true, reportType: CodeEnum.REPORT_TYPE_18.key, bhkIdList: params } }]
    },
    //清单导出
    qddc() {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const bhkList = []
      this.checkedList.forEach(item => {
        bhkList.push(item.rid)
      })
      this.$msSystem.postJson(
        this.api + '/npe/generateBhkDelayExportUid-1',
        { bhkList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`延期管理${time}.xlsx`, this.api + '/npe/getBhkDelayExportExcel-0?uid=' + data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    // 重新设置打印机
    resetPrinter() {
      console.log(1)
      this.$refs.actionindex.setreportTypeList(['REPORT_TYPE_18', 'REPORT_TYPE_19'])
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 企业名称回调
    eventCrptChange() {
      this.msForm.crptId = this.$refs.unitindex.getCrpt()?.rid
    },
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.msForm.perCrptIds = ridsStr
      } else {
        this.msForm.perCrptIds = ''
      }
      this.mergeCompany()
    },
    //用工选择
    eventCompanySelect2() {
      const list = this.$refs.companySelect2.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.msForm.workCrptIds = ridsStr
      } else {
        this.msForm.workCrptIds = ''
      }
      this.mergeCompany()
    },
    mergeCompany() {
      let perCrptIdList = []
      let workCrptIdList = []
      if (this.msForm.perCrptIds) {
        perCrptIdList = this.msForm.perCrptIds.split(',')
      }
      if (this.msForm.workCrptIds) {
        workCrptIdList = this.msForm.workCrptIds.split(',')
      }
      this.crptIdList = perCrptIdList.concat(workCrptIdList)
    },
    // 登记日期回调
    eventDateChange() {
      this.msForm.rcdDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 延期日期回调
    delayDateChange() {
      this.msForm.delayDateStart = this.$refs.delayDateChange.getDateStart()
      this.msForm.delayDateEnd = this.$refs.delayDateChange.getDateEnd()
    },
    cellstyle({ row, column, rowIndex, columnIndex }) {
      if (row.ifDelayOverTime && column.label === '体检编号') {
        return 'bhkCodestyle'
      }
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
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.$refs.tableref && this.$refs.tableref.setCurrentRow(null)
      }
      this.currentPage = currentPage
      let peTypes = ''
      if (this.msForm.peTypes && this.msForm.peTypes.length > 0) {
        peTypes = this.msForm.peTypes.join(',')
      }
      this.$msSystem.get(
        this.api + '/npe/getBhkDelayList-1',
        {
          currentPage: this.currentPage,
          ...this.msForm,
          peTypes,
          bhkschIds: this.msForm.bhkschIds?.join(',')
        },
        true,
        true,
        this.searchTableListSuccess,
        this.error,
        { clear }
      )
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkList, data.bhkCount, clear)
        this.pageSize = data.pageSize
        this.total = data.bhkCount
        this.delayAllCount = data.delayAllCount
        this.overTimeCount = data.overTimeCount
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkDelayListAllId-1',
        {
          ...this.msForm,
          peTypes: this.msForm.peTypes?.join(','),
          bhkschIds: this.msForm.bhkschIds?.join(',')
        },
        true,
        true,
        this.searchAllTableListSuccess,
        this.error
      )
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
    },
    // 打印条码弹窗
    // 选择需要打印的条码
    handleSelectionChange(val) {
      this.checkedBarCodeList = val
    },
    // 确认
    confirmEdit() {
      this.printList1.dataList = []
      this.printList1.dataList.push({
        filepath: '',
        params: { barCodeList: this.checkedBarCodeList, reportType: CodeEnum.REPORT_TYPE_19.key }
      })
      // 条码批量打印
      this.$refs[this.frprint].noshowpreview(this.printList1)
      this.barcodeVisible = false
    },
    // 项目组合
    getDeptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkitmAndChgitmList-1', {}, true, true, this.setDeptList, this.onError)
    },
    setDeptList(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.deptList = data.bhkitmcombiList
        this.showdeptList = [...this.deptList]
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 项目组合过滤
    filteritemName(val) {
      this.showdeptList = []
      if (val) {
        this.deptList.forEach(item => {
          if (item.bhkitmcombiName.toUpperCase().indexOf(val?.toUpperCase()) !== -1 || item.pyxName.toUpperCase().indexOf(val?.toUpperCase()) !== -1) {
            this.showdeptList.push(item)
          }
        })
      } else {
        this.showdeptList = [...this.deptList]
      }
    },
    // 表格数据过滤显示
    itemNameListchange() {
      this.dialogcurrentPage = 1
      this.filterbarCodeList = []
      if (this.itemNameList.length > 0) {
        this.filterbarCodeList = this.barCodeList?.filter(obj => {
          if (this.itemNameList.indexOf(obj.itemNames) !== -1) {
            return obj
          }
        })
      } else {
        this.filterbarCodeList = [...this.barCodeList]
      }
      this.showbarCodeList = this.filterbarCodeList.slice((this.dialogcurrentPage - 1) * this.dialogpageSize, this.dialogcurrentPage * this.dialogpageSize - 1)

      this.dialogtotal = this.filterbarCodeList.length
    },
    dialogcurrentChange(currentPage) {
      this.dialogcurrentPage = currentPage
    },
    // 关闭条码打印弹窗
    closedialogprinter() {
      this.dialogcurrentPage = 1
      this.itemNameList = []
    }
  },
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })

    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    // 获取检查机构
    this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, data => {
      if (data.type == '00') {
        this.insUnitList = data.unitList
        this.msForm.insUnitUid = this.users.fkByUnitId.uid
      }
    })
    // 获取体检套餐
    this.$msSystem.get(this.api + '/npe/getCrptAndCurrencyBhkSchList-1', {}, true, true, data => {
      if (data.type == '00') {
        this.selectDataList = data.currencySchList
        this.$nextTick(() => {
          this.$nextTick(() => this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].setDataList(this.selectDataList))
        })
      }
    })
    this.searchTableList(1, true)
    this.getDeptList()
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-table .cell {
  white-space: nowrap;
}
.medical-delay-index {
  display: flex !important;
  flex-direction: column;
  width: 100% !important;
  height: 100% !important;
  &-content {
    display: flex !important;
    flex: 1;
    &-left {
      flex: 0 0 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      &-search {
        margin-top: 8px;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
      &-btnbox {
        color: #22548c !important;
      }
    }
    &-lefthide {
      position: relative !important;
      width: 24px;
      height: 100% !important;
      background: #f2f7f9 !important;
      border-right: 1px solid #c6cfde;
      &-btnbox {
        display: flex !important;
        align-items: center;
        justify-content: center;
        width: 100% !important;
        height: 30px !important;
        color: #22548c !important;
        cursor: pointer !important;
      }
      &-textbox {
        display: flex !important;
        align-items: center;
        justify-content: center;
        height: calc(100% - 30px) !important;
        padding-left: 7px !important;
        font-size: 12px !important;
        color: #22548c !important;
      }
    }
    &-right {
      display: flex !important;
      flex: 1;
      flex-direction: column !important;
      &-btnbox {
        font-size: 12px !important;
        > span {
          margin-right: 10px !important;
        }
      }
      &-table {
        position: relative;
        flex: 1;
        height: 0;
        .tableBox {
          position: absolute;
          // overflow: auto !important;
          width: 100% !important;
          height: 100% !important;
          /deep/.el-table__body tr > .bhkCodestyle .cell {
            display: flex !important;
            align-items: center !important;
          }
          /deep/ .ms-table .el-table__body tr td:last-child .cell {
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
          }
          /deep/ .el-table__body {
            overflow: hidden !important;
          }
        }
      }
    }
  }
  .itemNamesClass {
    display: flex;
    padding: 10px 18px;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 400;
    color: #202937;
  }
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 60%;
}
</style>
