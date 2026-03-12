<template>
  <div class="reservation-index">
    <div class="reservation-index-toolbar">
      <action-index ref="actionIndex" :layoutActionList="layoutActionList" @cx="eventSearch" @yy="reservation" @ckxq="viewDetails" @xg="edit" @dr="importFile" @xm="batchXm" @sf="batchSf" @tcxf="batchTc" @sc="deleteBhk(3)" @chex="deleteBhk(1)" @hf="deleteBhk(2)" @dc="batchExport" @mbpz="dyTempaltePz" @dy="batchPrint" @resetPrinter="resetPrinter" @eventExit="eventExit" @zjhxg="zjhxg">
        <div slot="btn-right" style="display:flex;align-items: center;height:52px">
          <el-checkbox class="ms-checkbox" v-model="ifPreview">预览</el-checkbox>
        </div>
      </action-index>
    </div>
    <div class="reservation-index-content">
      <!-- 检索条件 -->
      <div class="reservation-index-content-left">
        <div class="expend-bar" @click="isShow = false" v-show="isShow">
          <div class="iconfont-box"><i class="iconfont icon_fr-DoubleRight-L"></i></div>
          <div class="expend-bar-info">
            <span>展</span>
            <span>开</span>
            <span>查</span>
            <span>询</span>
            <span>条</span>
            <span>件</span>
          </div>
        </div>
        <div class="query-area" v-show="!isShow">
          <div class="query-area-title">
            <div>检索条件</div>
            <i class="iconfont icon_fr-DoubleLeft-L" @click="isShow = true"></i>
          </div>
          <div class="query-area-form">
            <el-form class="ms-form query-form" key="msForm" ref="msForm" :model="msForm" label-position="right">
              <el-form-item label-width="70px" label="检查机构">
                <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" popper-class="ms-select-popper" clearable>
                  <el-option v-for="item in checkUnitList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label-width="70px" label="预约方式">
                <el-checkbox-group v-model="msForm.tmpempMode">
                  <el-checkbox class="ms-checkbox" :label="3" v-if="ifWechat">微信</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">批量导入预约</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <!-- <el-form-item label-width="70px" label="企业名称">
                <unit-index ref="companySelect" :ifPrepared="true" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index>
              </el-form-item> -->
              <el-form-item label-width="70px" label="用人单位">
                <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
              </el-form-item>
              <el-form-item label-width="70px" label="用工单位">
                <export-company-index :innerWidth="256" ref="companySelect2" @eventConfirm="eventCompanySelect2" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
              </el-form-item>
              <el-form-item label-width="70px" label="部门">
                <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
              </el-form-item>
              <el-form-item label-width="70px" label="体检类型">
                <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
              </el-form-item>
              <el-form-item label-width="70px" label="导入日期">
                <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
              </el-form-item>
              <el-form-item label-width="70px" label="预约日期">
                <ms-date-range :limitDateNow="false" @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" :ifSeconds="false" type="datetime" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
              </el-form-item>
              <el-form-item label-width="70px" label="人员姓名">
                <el-input style="width:256px !important;" class="ms-input" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="70px" label="证件号码">
                <el-input style="width:256px !important;" class="ms-input" v-model="msForm.idc" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="70px" label="体检套餐">
                <!-- <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
                <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
              </el-form-item>
              <el-form-item label-width="70px" label="人员标签">
                <el-input style="width:256px !important;" class="ms-input" v-model="msForm.labelNameLike" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="70px" label="备注">
                <el-input style="width:256px !important;" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="70px" label="预约状态" style="margin-bottom: 0 !important;">
                <el-checkbox-group v-model="msForm.appoStatss">
                  <el-checkbox class="ms-checkbox" label="0">预约</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="1">已登记</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="2">已取消</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label-width="70px" label="结算状态" style="margin-bottom: 0 !important;">
                <el-checkbox-group v-model="msForm.settStatss">
                  <el-checkbox class="ms-checkbox" label="2">已结算</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="0">未结算</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <div>
                <el-form-item label-width="70px" label="性别">
                  <el-checkbox-group v-model="msForm.sexCodes">
                    <el-checkbox class="ms-checkbox" label="10010001">男</el-checkbox>
                    <el-checkbox class="ms-checkbox" label="10010002">女</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </div>
              <div style="display:flex;justify-content:center">
                <el-button style="width:312px" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
              </div>
            </el-form>
          </div>
        </div>
      </div>
      <!-- 检索结果 -->
      <div class="reservation-index-content-right">
        <ms-headline title="检索结果"></ms-headline>
        <div class="tablebox">
          <el-table class="ms-table" style="width: 100% !important;" row-key="rid" :data="tableDataList" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @current-change="currentRowChange" highlight-current-row @cell-mouse-enter="cellmouseenter" @sort-change="onSortChange">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" :resizable="false" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'mobileTel'" :sortable="header.sortable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'appoStats'">
                  <span>{{ ~~scope.row.appoStats === 0 ? '预约' : ~~scope.row.appoStats === 1 ? '已登记' : ~~scope.row.appoStats === 2 ? '已取消' : '--' }}</span>
                </template>
                <template v-else-if="header.prop === 'tmpempMode'">
                  <span>{{ scope.row.tmpempMode === 3 ? '微信' : scope.row.tmpempMode === 2 ? '批量导入预约' : '--' }}</span>
                </template>
                <template v-else-if="header.prop === 'idc'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.idc)">{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                  <!-- </el-tooltip> -->
                  <span class="copyclipboard" @click="copyclipboard($msSm.sm4JsDecrypt(scope.row.idc))" v-if="rid === scope.row.rid">复制</span>
                </template>
                <template v-else-if="header.prop === 'mobileTel'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.mobileTel)">{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                  <!-- </el-tooltip> -->
                </template>
                <template v-else-if="header.prop === 'peType'">
                  <span>{{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}</span>
                </template>
                <template v-else-if="header.prop === 'birthday'">
                  <span>{{ $msSystem.formatDate(scope.row.birthday, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else-if="header.prop === 'importDate'">
                  <span>{{ $msSystem.formatDate(scope.row.importDate, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else-if="header.prop === 'appoPeDate'">
                  <span>{{ $msSystem.formatDate(scope.row.appoPeDate, 'YYYY-MM-DD') }}</span>
                </template>
                <template v-else>
                  <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                </template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <!-- 个人信息预约弹框 -->
    <medical-reservation-index ref="reservationRef"></medical-reservation-index>
    <!-- 个人信息修改弹框 -->
    <medical-edit-index ref="medicalEdit2"></medical-edit-index>
    <!-- 批量导入弹框 -->
    <reservation-children-index ref="reservationChildren" @batchImportFile="batchImportFile"></reservation-children-index>
    <!-- 批量导入进度条 -->
    <reservation-progress-index ref="reservationProgress" @refresh="eventSearch(true)"></reservation-progress-index>
    <!-- 修改失败弹框 -->
    <batch-failure-index ref="layoutBatchFailure" @refresh="eventSearch(true)"></batch-failure-index>
    <!-- 批量修改项目组合 -->
    <batch-comb-index ref="layoutBatchComb"></batch-comb-index>
    <!-- 批量修改收费项目 -->
    <batch-charge-index ref="layoutBatchCharge"></batch-charge-index>
    <!-- 套餐修复进度条弹框 -->
    <package-progress-index ref="packageProgress" @reviewFail="reviewFail"></package-progress-index>
    <!-- fastreport 预约单打印、预览-->
    <frprint :ref="frprintSheet"></frprint>
    <!-- fasterreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 流转单、条码模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <!-- 证件号修改 -->
    <IdcModify ref="idcModify" @refresh="eventSearch"></IdcModify>
  </div>
</template>

<script>
import MedicalEditIndex from '../edit/Index.vue'
import MedicalReservationIndex from '@/views/medical/registerdialog/Index.vue'
import ReservationChildrenIndex from './children/Index.vue'
import ReservationProgressIndex from './progress/Index.vue'
import BatchFailureIndex from './components/batch/failure/Index.vue'
import BatchCombIndex from './components/batch/comb/Index.vue'
import BatchChargeIndex from './components/batch/charge/Index.vue'
import PackageProgressIndex from './packageProgress/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '../js/common.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import IdcModify from './children/layout/idcmodify/Index.vue'
export default {
  name: 'ReservationIndex',
  components: { MedicalEditIndex, MedicalReservationIndex, ReservationChildrenIndex, ReservationProgressIndex, BatchFailureIndex, BatchCombIndex, BatchChargeIndex, PackageProgressIndex, IdcModify },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '01ac2638b9bb5f8e',
      commonJs: CommonJs,
      tools: Tools,
      checkboxRef: 'checkboxTab_' + this.$msSystem.uuid(),
      msForm: {
        currentPage: 1,
        sexCodes: [],
        insUnitUid: '', //检查机构uid
        tmpempMode: [2], //预约方式
        // workCrptId: '', //用人单位id
        workCrptIds: '', //用工单位id
        perCrptIds: '', //用人单位id
        peTypes: [], //体检类型
        importDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), //导入开始日期
        importDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), //导入结束日期
        appoPeDateStart: this.$msSystem.formatDate(new Date(new Date().setHours(0, 0, 0)), 'YYYY-MM-DD HH:mm'),
        appoPeDateEnd: this.$msSystem.formatDate(new Date(new Date().setHours(23, 59, 59)), 'YYYY-MM-DD HH:mm'),
        personNameLike: '', //人员姓名
        idc: '', //证件号码
        bhkschIds: [], //体检套餐id
        labelNameLike: '', // 人员标签
        settStatss: [], //结算状态
        appoStatss: ['0'], //预约状态
        orderColumn: '', //排序字段
        orderFlag: '', //排序方式
        rmk: ''
      },
      indeterminate: false,
      pageSize: 18,
      total: 0,
      allChecked: false,
      tableDataList: [],
      isShow: false,
      checkUnitList: [],
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'yy', disabled: false },
        { name: 'ckxq', disabled: false },
        { name: 'xg', disabled: false, btncode: '8cd769e9300e1462' },
        { name: 'sc', disabled: false, btncode: '8f1796ebe731f25e' },
        { name: 'dc', disabled: false, btncode: '' },
        { name: 'dr' },
        {
          ico: require('@/assets/ico/ic_xiugai.svg'),
          reportName: '项目修改',
          name: 'xm',
          btncode: 'a8b5668cda41f0a3',
          disabled: false,
          list: [
            {
              ico: require('@/assets/ico/small/ic_tianjiaxiangmu.svg'),
              menuname: '增加项目'
            },
            {
              ico: require('@/assets/ico/small/ic_shanchu.svg'),
              menuname: '删除项目'
            }
          ]
        },
        {
          ico: require('@/assets/ico/ic_xiugai.svg'),
          reportName: '收费修改',
          name: 'sf',
          btncode: '77f42e499f78ecb7',
          disabled: false,
          list: [
            {
              ico: require('@/assets/ico/small/ic_tianjiaxiangmu.svg'),
              menuname: '增加收费项目'
            },
            {
              ico: require('@/assets/ico/small/ic_shanchu.svg'),
              menuname: '删除收费项目'
            }
          ]
        },
        { name: 'tcxf', btncode: '1f5b4882357aad14', disabled: false },
        { name: 'jx' },
        { name: 'chex', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
        { name: 'hf', disabled: false },
        { name: 'dy', disabled: false },
        { name: 'mbpz', disabled: false },
        { name: 'zjhxg', disabled: false, btncode: 'eabb2363ae6a54ae' }
      ],
      selectedDataList: [],
      ifClose: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: Tool.tableHeaderList(),
      selectRow: null,
      rid: '',
      ifWechat: false,
      msFastreport: 'msFastreport' + this.$msSystem.uuid(),
      frprintSheet: 'frprintSheet' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      ifPreview: false,
      crptIdList: [] //选择的用人单位&用工单位合集
    }
  },
  watch: {
    'msForm.peTypes'(newVal) {
      this.ginsengInfo.peType = newVal.join(',')
    },
    'msForm.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal
    },
    'selectedDataList.length'(val) {
      // 操作栏安按钮不禁用
      Tool.disabledBtn(this.layoutActionList, false)
      if (!val) {
        // 操作栏安按钮禁用
        Tool.disabledBtn(this.layoutActionList, true)
      }
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          this.layoutActionList[index].disabled = true
          // 工具栏按钮修改控制
          Tool.controlBtn(this.layoutActionList, true, false)
        } else {
          this.layoutActionList[index].disabled = false
          // 工具栏按钮修改控制
          Tool.controlBtn(this.layoutActionList, false)
        }
      },
      immediate: true
    }
  },

  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  async created() {
    // 设置_this
    CommonJs.setThat(this)
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
    // 获取是否包含微信（本地存储）
    this.ifWechat = await Tools.getIfWechat(this)
  },
  mounted() {
    // 设置this
    Tool.setThat(this)
    this.getbtncode()
    // 导入日期
    this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.importDateStart, this.msForm.importDateEnd)
    this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.appoPeDateStart, this.msForm.appoPeDateEnd)
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })
    this.getCheckUnit()
    this.$msApiCache.parameterCacheValue(this, 'REGISTER_RMK_NUM', parameterValue => {
      let rmkLength
      if (parameterValue != 1 && parameterValue != 2 && parameterValue != 3 && parameterValue != 4 && parameterValue != 5) {
        rmkLength = 1
      } else {
        rmkLength = Number(parameterValue)
      }
      for (let i = 0; i < rmkLength; i++) {
        if (i > 0) {
          const x = i + 1
          this.tableHeaderList.push({ prop: 'rmk' + x, label: '备注' + x, width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true })
        }
      }
      setTimeout(() => {
        // 表格列选项初始化
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }, 1000)
    })

    // 操作栏安按钮禁用
    Tool.disabledBtn(this.layoutActionList, true)
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIds = checkData.map(i => i.rid)
    },
    zjhxg() {
      this.$refs.idcModify.setShow(this.selectRow)
    },
    // 预约单打印模板配置
    dyTempaltePz(index) {
      this.templateData = {
        requestmode: 'postJson',
        params: { bebhkIdList: Array.of(this.selectRow.rid) }
      }
      this.templateData.reportType = CodeEnum.REPORT_TYPE_43.key
      this.templateData.api = '/npe/getBeBhkReportPrint-1'
      // 判断条码弹框是否打开
      Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_43.key))
        .then(data => {
          if (data.length === 1) {
            this.templateData.params.printId = data[0].rid
            Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }
          // 选择预约单模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_43.key))
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 预约单
    confirmOrder(printModel, type) {
      if (type == 0) {
        // 模板设计
        this.templateData.params.printId = printModel
        Tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
        return
      }
      // 打印 | 预览 预约单
      Tool.printSheetBatch(this, printModel)
    },
    // 预约单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 打印
    batchPrint() {
      // 判断预约单弹框是否打开
      Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_43.key))
        .then(data => {
          if (data.length === 1) return Tool.printSheetBatch(this, data[0].rid)
          // 选择预约单模板（弹框）
          this.$refs[this.templateSelectRef].setShow(Array.of(CodeEnum.REPORT_TYPE_43.key), 1)
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 预约
    reservation() {
      this.$refs.reservationRef.setShow()
    },
    onSortChange(column) {
      if (column.order) {
        this.msForm.orderColumn = column.prop
        this.msForm.orderFlag = column.order == 'ascending' ? 1 : 2
      } else {
        this.msForm.orderColumn = ''
        this.msForm.orderFlag = ''
      }
      this.eventSearch()
    },
    cellmouseenter(row) {
      this.rid = row.rid
    },
    copyclipboard(idc) {
      this.$msSystem.copy(idc)
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypes = arr.map(e => e.key)
    },
    //判断导出是明文或密文
    getbtncode() {
      const res = this.layoutActionList.find(e => e.name === 'dc')
      if (this.$msValidate.checkbtns('eb77a2ac3ddc42b0') && this.$msValidate.checkbtns('b3dfb0ea97dc0398')) {
        res.btncode = 'eb77a2ac3ddc42b0'
      } else if (this.$msValidate.checkbtns('eb77a2ac3ddc42b0') && !this.$msValidate.checkbtns('b3dfb0ea97dc0398')) {
        res.btncode = 'eb77a2ac3ddc42b0'
      } else if (!this.$msValidate.checkbtns('eb77a2ac3ddc42b0') && this.$msValidate.checkbtns('b3dfb0ea97dc0398')) {
        res.btncode = 'b3dfb0ea97dc0398'
      } else {
        res.btncode = 'eb77a2ac3ddc42b0'
      }
    },

    // 关闭主窗口tabs
    close() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },

    // 主窗口弹窗提示消息
    promptInfo() {
      // 提示信息
      Tool.promptInfo(this)
    },

    //获取选中的项
    getCheckDataList() {
      this.selectedDataList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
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

    // 全选查询全部数据集合事件（只包含rid字段）
    eventAllDataList() {
      Tool.selectAll(this)
    },

    // 检索
    eventSearch(clear = true) {
      this.msForm.currentPage = 1
      Tool.search(this, clear)
    },

    // 当前页改变事件
    currentChange(val) {
      this.selectRow = null
      this.msForm.currentPage = val
      Tool.search(this, false)
    },
    currentRowChange(row) {
      this.selectRow = row
    },
    // 查看预约详情
    viewDetails() {
      const obj = this.selectRow
      obj.differenceType = 1
      obj.bebhkId = obj.rid
      this.$refs.medicalEdit2.setShow({ uid: 'MedicalEditIndex-2', type: 3, obj })
    },
    // 修改体检信息
    edit() {
      const obj = this.selectRow
      // 已登记、已取消的不做修改
      const message = obj.appoStats === 1 ? '登记' : '取消'
      if (obj.appoStats !== 0) return this.$msSystem.message(`该体检预约信息已被${message}，不能修改`, 'error')
      obj.differenceType = 1
      obj.bebhkId = obj.rid
      this.$refs.medicalEdit2.setShow({ uid: 'MedicalEditIndex-2', type: 2, obj })
    },
    // 取消、恢复、删除体检信息
    deleteBhk(index) {
      let operation = ''
      switch (index) {
        case 1:
          operation = '取消'
          break
        case 2:
          operation = '恢复'
          break
        case 3:
          operation = '删除'
          break
        default:
          break
      }
      this.$msSystem
        .windowTop()
        .vm.$confirm(`请确认是否${operation}体检信息？`, '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          Tool.deleteBhkId(this, index)
        })
    },
    // 导出体检信息
    batchExport() {
      Tool.batchExport(this)
    },
    // 项目组合修改
    batchXm(index) {
      Tool.editDialog(this, 'layoutBatchComb', index)
    },
    // 收费项目修改
    batchSf(index) {
      Tool.editDialog(this, 'layoutBatchCharge', index)
    },
    // 套餐更新
    batchTc() {
      const bhkIdList = Tool.selectBhkId(this)
      // 进度条
      this.$refs.packageProgress.setShow(bhkIdList)
    },
    // 更新失败原因
    reviewFail(failList) {
      this.$refs.layoutBatchFailure.setShow(6, failList)
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.checkUnitList = result.unitList
        this.msForm.insUnitUid = this.users && this.users.fkByUnitId && this.users.fkByUnitId.uid
        // 搜索
        this.eventSearch(true)
      })
    },

    // 导入日期选择
    eventPhysicalChange() {
      this.msForm.importDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.importDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },

    // 预约日期选择
    eventRegisterChange() {
      this.msForm.appoPeDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.appoPeDateEnd = this.$refs.registerDateRange.getDateEnd()
    },

    //用人单位选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.msForm.perCrptIds = ridsStr
        this.$refs['organSelect'].setCrptId(ridsStr)
      } else {
        this.msForm.perCrptIds = ''
        this.$refs['organSelect'].setCrptId(null)
      }
      this.mergeCompany()
    },
    //用工单位选择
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
    organChange() {
      this.msForm.orgNameLike = this.$refs.organSelect.getInput()
    },

    // 批量导入
    importFile() {
      this.$refs.reservationChildren.setShow()
    },
    // 批量导入
    batchImportFile(file) {
      this.$refs.reservationProgress.setShow(file)
    },

    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_43.key])
    },

    // 退出
    eventExit() {
      // 此处编写阻止菜单关闭方法
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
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
.reservation-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex: 1;
    height: 0;
    &-left {
      .expend-bar {
        display: flex;
        flex-direction: column;
        width: 23px;
        height: 100%;
        cursor: pointer;
        .iconfont-box {
          height: 30px;
          line-height: 30px;
          text-align: center;
        }
        i {
          color: #a2adc2;
          cursor: pointer;
        }
        &-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          font-weight: 500;
          color: #3953b3;
        }
      }
      .query-area {
        display: flex;
        flex-direction: column;
        width: 344px;
        height: 100%;
        &-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 30px;
          padding: 0 12px;
          font-size: 12px;
          background: var(--headlineBackground);
          border-bottom: 1px solid #d8d8d8;
          > div {
            // font-weight: 500;
            // color: #3953b3;
            font-family: var(--headlineSpanFontFamily) !important;
            font-size: var(--headlineSpanFontSize) !important;
            font-weight: var(--headlineSpanFontWeight) !important;
            color: var(--headlineSpanColor) !important;
          }
          i {
            color: #a2adc2;
            cursor: pointer;
          }
        }
        &-form {
          box-sizing: border-box;
          height: calc(100% - 30px);
          padding-top: 10px;
        }
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 4px solid #d1d6df;
      .tablebox {
        flex: 1;
        height: 0;
        .copyclipboard {
          margin-left: 10px;
          color: #2683eb;
          cursor: pointer;
        }
      }
    }
  }
}
</style>
