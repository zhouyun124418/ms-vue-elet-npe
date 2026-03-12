<template>
  <!-- 体检记录导出 -->
  <div class="static-export-index">
    <!-- fastreport 打印、预览、导出 -->
    <frprint :ref="frprintExport"></frprint>
    <!-- fastreport体检记录模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <div class="static-export-index-tool">
      <action-index ref="actionindex" :layoutActionList="layoutActionList" @eventExit="eventModelOut" @cx="eventSearch" @dcpz="eventExportSet" @qk="eventClear" @qddc="eventQdExport" @dc="eventExport" @dy="printerPdf(1)" @pdfdc="printerPdf(2)" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter"></action-index>
    </div>
    <div class="static-export-index-main">
      <div class="statis-export-index-main-left">
        <ms-headline title="检索条件" slotLayout="right" v-if="ifPanelShow">
          <div class="statis-export-index-main-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="statis-export-index-main-left-search" v-show="ifPanelShow">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right" style="padding:8px 0">
            <!-- 导出方案 -->
            <el-form-item label="导出方案">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.case" placeholder="请选择" clearable>
                <el-option v-for="item in caseList" :key="item.rid" :label="item.planName" :value="item.rid">
                  <span style="float: left">{{ item.planName }}</span>
                </el-option>
              </el-select>
            </el-form-item>
            <!-- 组织机构 -->
            <el-form-item label="组织机构" prop="insUnitUid">
              <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
                <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 体检科室 -->
            <el-form-item label-width="70px" label="体检科室" prop="deptId">
              <!-- <el-tooltip :content="deptIdStr" placement="top-start" :disabled="!deptIdStr"> -->
              <div :title="deptIdStr">
                <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" filterable clearable multiple>
                  <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
                </el-select>
              </div>
              <!-- </el-tooltip> -->
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label-width="70px" label="体检类型">
              <!-- <el-tooltip :content="peTypeStr" placement="top-start" :disabled="!peTypeStr"> -->
              <div :title="peTypeStr">
                <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable @change="peTypeChange">
                  <el-option v-for="item in peTypeArr" :key="item.key" :label="item.value" :value="item.key">
                    <span style="float: left">{{ item.value }}</span>
                  </el-option>
                </el-select>
              </div>
              <!-- </el-tooltip> -->
            </el-form-item>
            <el-form-item label-width="70px" label="在岗状态" v-if="getZgstate">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple placeholder="请选择" clearable style="width:256px!important;">
                <el-option v-for="item in workStateList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <!-- 危害因素 -->
            <el-form-item label-width="70px" label="危害因素" v-if="getZgstate">
              <!-- <el-tooltip :content="badrsn" placement="top-start" :disabled="badrsn === undefined || badrsn === null || badrsn.trim() === ''"> -->
              <hazard-index ref="hazardIndex" :innerWidth="256" :ifStrictly="false" :ifCanSelectAll="true" @eventConfirm="eventHazardConfirm" :clearable="true" :disabledHide="false"></hazard-index>
              <!-- </el-tooltip> -->
            </el-form-item>
            <!-- 用人单位 -->
            <el-form-item label="用人单位" prop="crptId">
              <!-- <unit-index :innerWidth="256" ref="unitindex" @eventCrptChange="eventCrptChange" placeholder="请选择" clearable></unit-index> -->
              <enterprise-index :innerWidth="256" :ifCanSelectAll="true" :ifStrictly="true" ref="enterpriseRef" @eventConfirm="eventCrptChange" placeholder="请选择" clearable></enterprise-index>
            </el-form-item>
            <!-- 用人单位 -->
            <el-form-item label="用工单位" prop="crptId" v-if="msForm.peTypeList.includes(codeEnum.PE_PROFESSIONAL.key) || msForm.peTypeList.includes(codeEnum.PE_RADIATION.key)">
              <enterprise-index :innerWidth="256" :ifCanSelectAll="true" :ifStrictly="true" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" clearable></enterprise-index>
            </el-form-item>

            <!-- 体检编号 -->
            <el-form-item label-width="70px" label="体检编号">
              <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable></el-input>
            </el-form-item>
            <!-- 登记日期 -->
            <el-form-item label-width="70px" label="登记日期">
              <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label-width="70px" label="体检日期">
              <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 主检日期 -->
            <el-form-item label-width="70px" label="主检日期">
              <ms-date-range @eventDateChange="eventInspectionChange" ref="inspectionDateRef" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 打印日期 -->
            <el-form-item label-width="70px" label="打印日期">
              <ms-date-range @eventDateChange="eventPrintChange" ref="printDateRef" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="crptId">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.personNameLike"></el-input>
            </el-form-item>
            <!-- 证件号码 -->
            <el-form-item label="证件号码" prop="">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.idc" @keyup.enter="eventSearch"></el-input>
            </el-form-item>
            <!-- 体检套餐 -->
            <el-form-item label="体检套餐" prop="bhkschIdList">
              <!-- <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIdList" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
              <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
            </el-form-item>

            <!-- 体检状态 -->
            <el-form-item label="体检状态">
              <el-select class="ms-select" style="width:256px!important;" multiple popper-class="ms-select-popper" v-model="msForm.comStatusList" placeholder="请选择" clearable>
                <el-option label="未开始" :value="1"></el-option>
                <el-option label="未完成" :value="2"></el-option>
                <el-option label="已完成" :value="3"></el-option>
              </el-select>
            </el-form-item>

            <!-- 复检登记 -->
            <el-form-item label-width="70px" label="复检登记">
              <el-checkbox-group v-model="msForm.ifRhk">
                <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <div>
              <el-form-item label-width="140px" label="体检结果是否包含阳性">
                <el-checkbox-group v-model="msForm.ifQualified">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <!-- 结算状态 -->
            <div>
              <el-form-item label-width="70px" label="结算状态">
                <el-checkbox-group v-model="msForm.settStatsList">
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="0">未结算</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">已结算</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="1">部分结算</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <!-- 主检状态 -->
            <custom-filter-index v-if="customFilterShow" ref="customFilterIndex"></custom-filter-index>
            <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
          </el-form>
        </div>
        <!-- 展开查询条件 -->
        <div class="statis-export-index-main-left-lefthide" v-show="!ifPanelShow">
          <div class="statis-export-index-main-left-lefthide-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="statis-export-index-main-left-lefthide-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <div class="statis-export-index-main-right">
        <ms-headline title="检索结果"></ms-headline>
        <div class="table-box">
          <el-table ref="checkboxRef" class="ms-table" height="100%" :key="tableKey" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange">
            <template slot="empty">
              <empty-index style="margin-top:50px" :type="2"></empty-index>
            </template>
            <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
              <template slot-scope="scope">
                <template v-if="header.prop === 'idc'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.idc)">{{ Tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                  <!-- </el-tooltip> -->
                </template>
                <template v-else-if="header.prop === 'mobileTel'">
                  <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false"> -->
                  <span :title="$msSm.sm4JsDecrypt(scope.row.mobileTel)">{{ Tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                  <!-- </el-tooltip> -->
                </template>
                <template v-else>{{ scope.row[header.prop] }}</template>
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
    <export-set-index v-if="exportSetIndexShow" ref="exportSetIndex" :exportFieldList="exportFieldList" :caseList="caseList" :unitList="unitList" :deptList="deptList" :peTypeArr="peTypeArr" :copyContent="msForm"></export-set-index>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CustomFilterIndex from './components/CustomFilterIndex.vue'
import ExportSetIndex from './components/ExportSetIndex.vue'
import CommonJs from '@/views/medical/js/common.js'
export default {
  name: 'StaticExportIndex',
  components: {
    CustomFilterIndex,
    ExportSetIndex
  },
  data() {
    return {
      menuCode: '52cc94e23cb98969',
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      Tools: Tools,
      codeEnum: CodeEnum,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      ifPanelShow: true,
      exportSetIndexShow: false,
      //查询、清空、清单导出、导出配置、打印、pdf导出、列选项
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'qk', disabled: false },
        { name: 'qddc', disabled: true },
        { name: 'dc', disabled: true, btncode: 'e8b7cb2bf0a3e2d6' },
        { name: 'dcpz', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'lxx', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      frprintExport: 'frprintExport' + this.$msSystem.uuid(),
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      msForm: {
        case: '',
        insUnitUid: '', //组织机构uid
        crptId: '', //企业id
        perCrptIds: [], //用人单位
        workCrptIds: [], //用工单位
        deptIdList: [], //体检科室id集合
        peTypeList: [], //体检类型集合
        bhkCodeStart: '', //体检编号起始
        bhkCodeEnd: '',
        rcdDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), //登记日期起始
        rcdDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        peDateStart: '', //体检开始日期
        peDateEnd: '',
        jdgdatStart: '', //主检起始日期
        jdgdatEnd: '',
        printDateStart: '', //打印起始日期
        printDateEnd: '',
        personNameLike: '',
        idc: '',
        comStatusList: [],
        bhkschIdList: [], //套餐id集合
        ifRhk: [], //是否复检登记
        settStatsList: [], //结算状态
        ifDgn: [], //是否主检
        currentPage: 1,
        ifQualified: [],
        workStateCodeList: [],
        queryBhkitmList: [], //体检项目查询
        hazardsList: [] // 危害因素
      },
      printList: {
        reportType: CodeEnum.REPORT_TYPE_35.key,
        requestmode: 'postJson',
        api: '/npe/dgnViewReportPrint-1',
        dataList: []
      },
      total: 0,
      pageSize: 18,
      rules: {},
      dataList: [],
      customFilterShow: true,
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '', //企业id
        ifShowDisable: true
      },
      caseContent: {},
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '160', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'perCrptName', label: '用人单位', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workCrptName', label: '用工单位', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'rcdDate', label: '登记日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'maritalStatusName', label: '婚姻状况', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'familyAddr', label: '家庭地址', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'curAddrZoneName', label: '现住址', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', minWidth: '120', width: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workType', label: '工种', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '危害因素', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'prfraysrtNames', label: '照射种类', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'settMethodName', label: '收费方式', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschNames', label: '体检套餐', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'progAgreeAmountTotal', label: '协议金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'amoutReceivableTotal', label: '应收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPriceAmountTotal', label: '原价', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'netReceiptsTotal', label: '实收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'settStatsName', label: '结算状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peTypeName', label: '体检类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'comTagName', label: '体检状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mhkadv', label: '主检结论', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'exveDoctor', label: '主检审核医生', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exveTime', label: '主检审核日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printDate', label: '打印日期', headerAlign: 'center', align: 'center', resizable: true }
      ],
      caseList: [], //方案列表
      unitList: [], //机构列表
      deptList: [], //体检科室
      peTypeArr: [], //体检类型列表
      bhkStatusList: [
        { label: '未体检', value: 1 },
        { label: '科室未完成', value: 2 },
        { label: '未主检', value: 3 },
        { label: '已主检', value: 4 },
        { label: '未打印', value: 5 },
        { label: '已打印', value: 6 }
      ],
      selectRowList: [],
      selectRow: null,
      // exportPlanSetList: [], //体检导出方案
      exportFieldList: [],
      workStateList: []
    }
  },
  computed: {
    getZgstate() {
      return _.some([3, 4], item => _.includes(this.msForm.peTypeList, item))
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    peTypeStr() {
      const arr = []
      this.msForm.peTypeList.forEach(item => {
        const obj = this.peTypeArr.find(it => it.key == item)
        if (obj && obj.value) {
          arr.push(obj.value)
        }
      })
      return arr.length ? arr.join('、') : ''
    },
    deptIdStr() {
      const arr = []
      this.msForm.deptIdList.forEach(item => {
        const obj = this.deptList.find(it => it.rid == item)
        arr.push(obj.deptName)
      })
      return arr.length ? arr.join('、') : ''
    },
    crptIdList() {
      return this.msForm.perCrptIds.concat(this.msForm.workCrptIds)
    }
  },
  watch: {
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
    selectRowList(val) {
      if (val.length == 1) {
        this.layoutActionList[2].disabled = false
        this.layoutActionList[3].disabled = false
        this.layoutActionList[5].disabled = !(val[0].comTag1 == 5 || val[0].comTag1 == 6)
        this.layoutActionList[6].disabled = !(val[0].comTag1 == 5 || val[0].comTag1 == 6)
      } else if (val.length > 1) {
        this.layoutActionList[2].disabled = false
        this.layoutActionList[3].disabled = false
        this.layoutActionList[5].disabled = false
        this.layoutActionList[6].disabled = false
      } else {
        this.layoutActionList[2].disabled = true
        this.layoutActionList[3].disabled = true
        this.layoutActionList[5].disabled = true
        this.layoutActionList[6].disabled = true
      }
    },
    'msForm.peTypeList'(newVal) {
      this.ginsengInfo.peType = newVal.join(',')
      if (_.every([3, 4], item => !_.includes(newVal, item))) {
        this.msForm.hazardsList = []
      } else if (newVal.includes(3) && !newVal.includes(4)) {
        this.msForm.hazardsList = this.msForm.hazardsList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      } else if (!newVal.includes(3) && newVal.includes(4)) {
        this.msForm.hazardsList = this.msForm.hazardsList.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      }
      // 职业、放射危害因素组件过滤显示
      CommonJs.filterhazardList(this, newVal, 'hazardIndex')
    },
    'msForm.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal.length > 0 ? newVal.join(',') : ''
    },
    'msForm.case'(val) {
      if (!val) return
      this.initCaseContent()
    }
  },
  mounted() {
    this.getFormOptionData()
    this.getExportFieldDataList()
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIdList = checkData.map(i => i.rid)
    },
    // 危害因素
    eventHazardConfirm() {
      this.msForm.hazardsList = (this.$refs.hazardIndex && this.$refs.hazardIndex.getCheckDataList()) || []
    },
    peTypeChange() {
      if (!this.msForm.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !this.msForm.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        this.msForm.workCrptIds = []
        this.$nextTick(() => {
          this.$refs.workCrptIdRef && this.$refs.workCrptIdRef.setClear()
        })
      }
      this.workStateList = Tools.filterWrkstaListbj(this.msForm.peTypeList)
      this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.workStateList, ['key', m]) > -1)
    },
    // 体检记录一览表打印模板配置
    dyTempaltePz() {
      const data = {
        requestmode: 'postJson',
        api: '/npe/dgnViewReportPrint-1',
        params: { bhkIdList: Array.of(this.selectRow.bhkId) }
      }
      // 获取
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    // 体检记录一览表模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    eventQdExport() {
      const ridList = []
      this.selectRowList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getBhkDataExportUid-1',
        { ridList: ridList },
        true,
        true,
        data => {
          if (data.type === '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.downloadXlsxFile(this.api + '/npe/getBhkDataExportExcel-0?uid=' + data.uid, `体检记录清单${time}.xlsx`)
          } else {
            this.$msSystem.message(data.mess, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },
    downloadXlsxFile(url, filename) {
      const that = this
      const xhr = new XMLHttpRequest()
      xhr.open('GET', url, true)
      xhr.responseType = 'blob'
      xhr.onload = function() {
        if (xhr.status === 200) {
          const blob = new Blob([xhr.response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
          const urlObject = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = urlObject
          a.download = filename
          a.click()
          window.URL.revokeObjectURL(urlObject)
          that.$store.commit('ROUTER_LOADING', false)
        } else {
          that.$store.commit('ROUTER_LOADING', false)
        }
      }
      xhr.onerror = function() {
        that.$store.commit('ROUTER_LOADING', false)
      }
      xhr.send()
    },
    printerPdf(type) {
      this.$msSystem.postJson(this.api + '/npe/filteBhkComTag56List-1', { rids: _.map(this.selectRowList, m => m.rid) }, true, true, data => {
        if (data.bhkList.length == 0) {
          return this.$msSystem.message('没有符合条件的记录!', 'warning')
        }
        this.printList.dataList = []
        const currentDate = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
        this.printList.dataList.push({ fileName: `体检记录导出一览表_${currentDate}`, params: { bhkIdList: data.bhkList.map(item => item.bhkId) } })
        if (type != 1) {
          // 导出
          this.$refs[this.frprintExport].exportpdf(this.printList)
        } else {
          // 直接打印
          this.$refs[this.frprintExport].noshowpreview(this.printList)
        }
      })
    },
    eventExport() {
      if (!this.msForm.case) return this.$msSystem.message('请设置导出配置!', 'warning')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/generateBhkExportUid-1',
        {
          ridList: this.selectRowList.map(it => it.rid),
          basicInfoJson: this.caseContent.basicInfoJson,
          deptJson: this.caseContent.deptJson,
          bhkitmJson: this.caseContent.bhkitmJson,
          ifAbnItem: this.caseContent.ifAbnItem,
          exportAllItem: this.caseContent.exportAllItem
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.downloadXlsxFile(this.api + '/npe/getBhkExportExcel-0?uid=' + data.uid, `体检记录${time}.xlsx`)
          } else {
            this.$msSystem.message(data.mess, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },
    eventClear() {
      this.msForm = {
        case: '',
        insUnitUid: '', //组织机构uid
        crptId: '', //企业id
        perCrptIds: [], //用人单位
        workCrptIds: [], //用工单位
        deptIdList: [], //体检科室id集合
        peTypeList: [], //体检类型集合
        bhkCodeStart: '', //体检编号起始
        bhkCodeEnd: '',
        rcdDateStart: '', //登记日期起始
        rcdDateEnd: '',
        peDateStart: '', //体检开始日期
        peDateEnd: '',
        jdgdatStart: '', //主检起始日期
        jdgdatEnd: '',
        printDateStart: '', //打印起始日期
        printDateEnd: '',
        personNameLike: '',
        idc: '',
        bhkschIdList: [], //套餐id集合
        ifRhk: [], //是否复检登记
        settStatsList: [], //结算状态
        ifDgn: [], //是否主检
        currentPage: 1,
        queryBhkitmList: [], //体检项目查询
        ifQualified: [],
        comStatusList: [],
        hazardsList: [] // 危害因素
      }
      // this.$refs.unitindex && this.$refs.unitindex.setEchoCrptId(null)
      this.$refs.enterpriseRef && this.$refs.enterpriseRef.setClear()
      this.$refs.workCrptIdRef && this.$refs.workCrptIdRef.setClear()
      this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(null, null)
      this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(null, null)
      this.$refs.inspectionDateRef && this.$refs.inspectionDateRef.setDate(null, null)
      this.$refs.planRef.packageRids = []
      this.customFilterShow = false
      this.$nextTick(() => {
        this.customFilterShow = true
      })
    },
    eventSearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      let ifRhk = ''
      if (this.msForm.ifRhk.length == 0 || this.msForm.ifRhk.length == 2) {
        ifRhk = ''
      } else {
        ifRhk = this.msForm.ifRhk[0]
      }
      let ifDgn = ''
      if (this.msForm.ifDgn.length == 0 || this.msForm.ifDgn.length == 2) {
        ifDgn = ''
      } else {
        ifDgn = this.msForm.ifDgn[0]
      }
      let ifQualified = ''
      if (this.msForm.ifQualified.length == 0 || this.msForm.ifQualified.length == 2) {
        ifQualified = ''
      } else {
        ifQualified = this.msForm.ifQualified[0]
      }
      this.msForm.queryBhkitmList = this.$refs.customFilterIndex.getFilterData()
      const param = {
        ...this.msForm,
        ifRhk: ifRhk,
        ifDgn: ifDgn,
        ifQualified,
        hazardsList: this.msForm.hazardsList.map(e => e.badrsnCode)
      }

      for (const key in param) {
        if (param[key] === null || param[key] === '') {
          delete param[key]
        }
      }

      this.$msSystem.postJson(this.api + '/npe/queryBhkListByQueryCritJson-1', param, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, res.bhkList, res.bhkCount, clear)
        this.total = res.bhkCount
        this.pageSize = res.pageSize - 0
        if (JSON.stringify(this.selectRow) === 'null') return
        const response = res.bhkList.find(e => e.rid === this.selectRow.rid)
        if (!response) {
          this.selectRow = null
        }
      })
    },
    //导出配置
    eventExportSet() {
      this.exportSetIndexShow = true
      this.$nextTick(() => {
        this.$refs.exportSetIndex.dialogVisible = true
      })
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

    currentRowChange(row) {
      this.selectRow = row
    },

    // 获取选中数据集合
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      let ifRhk = ''
      if (this.msForm.ifRhk.length == 0 || this.msForm.ifRhk.length == 2) {
        ifRhk = ''
      } else {
        ifRhk = this.msForm.ifRhk[0]
      }
      let ifDgn = ''
      if (this.msForm.ifDgn.length == 0 || this.msForm.ifDgn.length == 2) {
        ifDgn = ''
      } else {
        ifDgn = this.msForm.ifDgn[0]
      }
      this.msForm.queryBhkitmList = this.$refs.customFilterIndex.getFilterData()

      let ifQualified = ''
      if (this.msForm.ifQualified.length == 0 || this.msForm.ifQualified.length == 2) {
        ifQualified = ''
      } else {
        ifQualified = this.msForm.ifQualified[0]
      }

      const param = {
        ...this.msForm,
        ifRhk: ifRhk,
        ifDgn: ifDgn,
        ifQualified,
        hazardsList: this.msForm.hazardsList.map(e => e.badrsnCode)
      }
      for (const key in param) {
        if (param[key] === null || param[key] === '' || param[key].length === 0 || key == 'currentPage') {
          delete param[key]
        }
      }
      this.$msSystem.postJson(this.api + '/npe/queryBhkListByQueryCritJson-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    bhkTypeFilter(val) {
      return this.bhkStatusList.find(it => it.value === val).label
    },
    //获取表单选项数据
    getFormOptionData() {
      // 获取体检类型
      Tools.peTypeList(this, data => {
        this.peTypeArr = data
      })
      this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.msForm.rcdDateStart, this.msForm.rcdDateEnd)
      this.getCheckUnit()
      this.getDeptList()
      this.getExportPlan()
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.eventSearch()
    },
    //获取导出方案
    getExportPlan() {
      this.$msSystem.get(this.api + '/npe/getExportPlanSetQueryList-1', {}, true, true, res => {
        this.caseList = res.exportPlanSetList
        if (this.msForm.case) {
          this.initCaseContent()
        }
      })
    },

    getExportFieldDataList() {
      this.$msSystem.postJson(
        this.api + '/npe/getExportFieldDataList-1',
        {
          categoryList: [1]
        },
        true,
        true,
        res => {
          this.exportFieldList = res.exportFieldList
        }
      )
    },

    //选中方案初始化查询条件
    initCaseContent() {
      this.caseContent = this.caseList.find(it => it.rid == this.msForm.case)
      if (this.caseContent == undefined) return
      const { insUnitUid, crptId, deptIdList, peTypeList, bhkCodeStart, bhkCodeEnd, bhkschIdList, ifRhk, settStatsList, ifDgn, ifQualified, queryBhkitmList, bhkschIdListArr, perCrptIds, workCrptIds, workStateCodeList, comStatusList } = JSON.parse(this.caseContent.queryCritJson)
      this.msForm.insUnitUid = insUnitUid
      this.msForm.crptId = crptId
      this.msForm.peTypeList = peTypeList || []
      this.peTypeChange()
      this.msForm.perCrptIds = perCrptIds || []
      this.msForm.workCrptIds = workCrptIds || []
      // this.$refs.unitindex && this.$refs.unitindex.setEchoCrptId(this.msForm.crptId || null)

      this.msForm.deptIdList = deptIdList || []
      this.$nextTick(() => {
        this.msForm.workStateCodeList = workStateCodeList || []
      })
      this.msForm.bhkCodeStart = bhkCodeStart
      this.msForm.bhkCodeEnd = bhkCodeEnd
      this.$refs.planRef.packageRids = bhkschIdListArr || []
      this.msForm.ifRhk = ifRhk || []
      this.msForm.ifDgn = ifDgn || []
      this.msForm.ifQualified = ifQualified || []

      this.msForm.settStatsList = settStatsList || []
      this.msForm.queryBhkitmList = queryBhkitmList || []
      this.msForm.comStatusList = comStatusList || []
      this.$nextTick(() => {
        this.$refs.enterpriseRef && this.$refs.enterpriseRef.setEchoCheckDataCodeList(this.msForm.perCrptIds || null)
        this.$refs.workCrptIdRef && this.$refs.workCrptIdRef.setEchoCheckDataCodeList(this.msForm.workCrptIds || null)
        this.$refs.customFilterIndex.setDataList(queryBhkitmList || [])
      })
    },
    //企业改变
    eventCrptChange() {
      const list = this.$refs.enterpriseRef.getCheckDataList() || []
      this.msForm.perCrptIds = list.map(it => it.rid)
    },
    //用工改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIds = list.map(it => it.rid)
    },
    // 登记日期选择
    eventRegisterChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.msForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    // 主检日期选择
    eventInspectionChange() {
      this.msForm.jdgdatStart = this.$refs.inspectionDateRef.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.inspectionDateRef.getDateEnd()
    },
    // 打印日期选择
    eventPrintChange() {
      this.msForm.printDateStart = this.$refs.printDateRef.getDateStart()
      this.msForm.printDateEnd = this.$refs.printDateRef.getDateEnd()
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.unitList = result.unitList
        this.msForm.insUnitUid = this.users.fkByUnitId.uid
      })
    },
    //获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/findDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.deptList = data.deptList
        }
      })
    },
    error() {
      this.$msSystem.message('错误，网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch(false)
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 重置打印机
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_35.key])
    }
  }
}
</script>

<style lang="less" scoped>
.static-export-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    .statis-export-index-main-left {
      display: flex;
      flex-direction: column;
      height: 100%;
      &-search {
        width: 400px;
        height: 100%;
        overflow: auto;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
      &-btnbox {
        color: #22548c !important;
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
    }
    .statis-export-index-main-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 4px solid #d1d6df;
      .tip-info {
        font-size: 12px;
      }
      .table-box {
        flex: 1;
        height: 0;
      }
      .page-box {
        display: flex;
        justify-content: center;
        border-top: 1px solid #d1d6df;
      }
    }
  }
  /deep/ .ms-table {
    // .el-table__body tr:last-child td {
    //   border-bottom: 1px solid #d1d6df !important;
    // }
    .el-table__body {
      overflow: hidden !important;
    }
  }
  .ms-button.ms-button-text-icon-28 {
    width: 252px;
    margin-top: 16px;
    margin-left: 74px;
  }
}
</style>
