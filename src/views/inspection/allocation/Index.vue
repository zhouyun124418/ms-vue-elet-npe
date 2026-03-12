<template>
  <!-- 主检分配管理 -->
  <div class="inspection-allocation-index">
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @cx="searchTableList(1, true)" @sdfp="manualAllocation" @fppz="allocationConfig"></action-index>
    <div class="inspection-allocation-index-content">
      <div class="inspection-allocation-index-content-left" v-show="ifPanelShow">
        <ms-headline title="检索条件" slotLayout="right">
          <div class="inspection-allocation-index-content-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="inspection-allocation-index-content-left-search">
          <el-form class="ms-form formstyle" key="msForm" ref="msFormRef" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 体检状态 -->
            <el-form-item v-if="tabActive === 0" label="体检状态">
              <el-radio-group v-model="msForm.comTag">
                <el-radio class="ms-radio" label="1">待主检</el-radio>
                <el-radio class="ms-radio" label="2">待审核</el-radio>
                <el-radio class="ms-radio" label="3">已主检</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="体检类型" prop="peType">
              <ms-select-business ref="selectMedicalTypeRef" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()" placeholder="请选择"></ms-select-business>
            </el-form-item>
            <!-- 用人单位 -->
            <el-form-item label="用人单位">
              <export-company-index :innerWidth="256" ref="companySelectRef" @eventConfirm="eventCompanySelect('0')" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 用工单位 -->
            <el-form-item label="用工单位">
              <export-company-index :innerWidth="256" ref="companySelectRef1" @eventConfirm="eventCompanySelect('1')" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号">
              <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="eventSearch"></el-input>
            </el-form-item>
            <!-- 登记日期 -->
            <el-form-item label="登记日期">
              <ms-date-range ref="registerDateRef" @eventDateChange="registerDateChange" placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label="体检日期">
              <ms-date-range ref="checkDateRef" @eventDateChange="checkDateChange" :limitDateNow="false" placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            </el-form-item>
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="personName">
              <el-input style="width:256px!important;" v-model="msForm.personName" class="ms-input" clearable placeholder="请输入"></el-input>
            </el-form-item>
            <!-- 在岗状态 -->
            <el-form-item label="在岗状态">
              <wrksta-index ref="wrkstaRef" :innerWidth="256" @eventWrkstaChange="eventWrkstaChange" key="wrksta" placeholder="请选择"></wrksta-index>
            </el-form-item>
            <!-- 危害因素 -->
            <el-form-item label="危害因素">
              <hazard-index ref="hazardIndexRef" @eventConfirm="eventHazardConfirm" :innerWidth="256" placeholder="请选择" clearable></hazard-index>
            </el-form-item>
            <!-- 主检日期 -->
            <el-form-item label="主检日期">
              <ms-date-range ref="inspectionDateRef" @eventDateChange="inspectionDateChange" placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            </el-form-item>
            <!-- 主检医生 -->
            <el-form-item label="主检医生">
              <el-select class="ms-select" style="width: 256px !important;" popper-class="ms-select-popper" v-model="msForm.examDoctorUid" placeholder="请选择" clearable multiple>
                <el-option v-for="item in examDoctorArr" :key="item.examDoctorUid" :label="item.examDoctor" :value="item.examDoctorUid"></el-option>
              </el-select>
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
      <div class="inspection-allocation-index-content-lefthide" v-show="!ifPanelShow">
        <div class="inspection-allocation-index-content-lefthide-btnbox" @click="ifPanelShow = true">
          <i :class="ifShowIcon" />
        </div>
        <div class="inspection-allocation-index-content-lefthide-textbox">
          展开查询条件
        </div>
      </div>
      <!-- 右侧 -->
      <div class="inspection-allocation-index-content-right">
        <ms-tab-more ref="msTabMoreRef" :contentList="contentList" @eventActive="tabActiveChange" :active="tabActive"></ms-tab-more>
        <!-- 查询列表 -->
        <div v-show="tabActive === 0" class="inspection-allocation-index-content-right-tablebox">
          <el-table class="ms-table" ref="listTableRef" style="width: 100% !important;" height="100%" row-key="rid" :data="tableDataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="$refs[tableSortRef] && $refs[tableSortRef].eventShowTh()" highlight-current-row>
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
                </template>
                <template v-if="header.prop === 'personName'">{{ scope.row.personName }}</template>
                <template v-if="header.prop === 'sex'">{{ scope.row.sex == codeEnum.CODE_SEX_MAN.key ? '男' : scope.row.sex == codeEnum.CODE_SEX_WOMAN.key ? '女' : '' }}</template>
                <template v-if="header.prop === 'age'">
                  {{ scope.row.age }}
                </template>
                <template v-if="header.prop === 'idc'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top" :disabled="false">
                    <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                  </el-tooltip>
                </template>
                <template v-if="header.prop === 'perCrptName'">{{ scope.row.perCrptName }}</template>
                <template v-if="header.prop === 'workCrptName'">{{ scope.row.workCrptName }}</template>
                <template v-if="header.prop === 'rcdDate'">{{ scope.row.rcdDate }}</template>
                <template v-if="header.prop === 'peDate'">{{ scope.row.peDate }}</template>
                <template v-if="header.prop === 'mobileTel'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top" :disabled="false">
                    <span>{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                  </el-tooltip>
                </template>
                <template v-if="header.prop === 'workState'">
                  {{ tools.workStateValue(scope.row.workState) }}
                </template>
                <template v-if="header.prop === 'expoHazards'">{{ scope.row.expoHazards }}</template>
                <template v-if="header.prop === 'bhkschNames'">{{ scope.row.bhkschNames }}</template>
                <template v-if="header.prop === 'lockDoctor'">{{ scope.row.lockDoctor }}</template>
                <template v-if="header.prop === 'examDoctor'">{{ scope.row.examDoctor }}</template>
                <template v-if="header.prop === 'jdgdat'">{{ scope.row.jdgdat }}</template>
                <template v-if="header.prop === 'exveDoctor'">{{ scope.row.exveDoctor }}</template>
                <template v-if="header.prop === 'exveTime'">{{ scope.row.exveTime }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <el-pagination v-if="tabActive === 0" class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
        <!-- 查询卡片 -->
        <div v-show="tabActive === 1" class="inspection-allocation-index-content-right-cardbox">
          <ms-drag-vertical class="ms-drag-vertical" :innerHeight="360" :innerMinHeight="250" :innerMaxHeight="420">
            <div class="inspection-allocation-index-content-right-cardbox-top">
              <div class="cardbox-top-item" v-for="(item, index) in cardDoctorData" :key="item.rid">
                <div class="tableHeaderBox">
                  <div class="header-tit-box header-tit-left">
                    <span class="tit1">主检医生</span>
                    <span class="tit2">{{ item.examDoctor }}</span>
                  </div>
                  <div class="line"></div>
                  <div class="header-tit-box header-tit-right">
                    <span class="tit1">已分配</span>
                    <span class="tit2">
                      {{ item.allocationNum || 0 }}
                      <span class="header-tit-right-unit">条</span>
                    </span>
                  </div>
                </div>
                <el-table :ref="`cardTableRef_${index}`" class="ms-table" style="width: 100% !important;" height="100%" row-key="rid" :data="item.tdTjBhkExpList" border stripe highlight-current-row @selection-change="cardTableSelectionChange($event, index)">
                  <el-table-column type="selection" width="45"></el-table-column>
                  <el-table-column prop="bhkCode" label="体检编号"></el-table-column>
                  <el-table-column prop="personName" label="人员姓名" width="100"></el-table-column>
                </el-table>
              </div>
            </div>
          </ms-drag-vertical>
          <div class="inspection-allocation-index-content-right-cardbox-bottom">
            <div class="cardbox-bottom-item">
              <div class="tableHeaderBox">
                <div class="header-tit-box">
                  <span class="tit1">未分配</span>
                  <span class="tit2">
                    {{ total1 || 0 }}
                    <span class="header-tit-right-unit">条</span>
                  </span>
                </div>
              </div>
              <el-table class="ms-table ms-table-card-bottom" style="width: 100% !important;" height="100%" row-key="rid" :data="cardUnallocatedList" border stripe highlight-current-row>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <!-- 'rid'，集合中的唯一字段名称，默认rid -->
                <!-- 'checked'，集合中表示选中的字段名称，默认checked -->
                <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef1, 'rid', 'checked', { eventCheckboxChange: eventCheckboxChange1, eventAllDataList: eventAllDataList1 })" :resizable="false">
                  <template slot-scope="scope">
                    <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange1(scope.row, scope.row.checked)"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column prop="bhkCode" label="体检编号" width="200"></el-table-column>
                <el-table-column prop="personName" label="人员姓名" width="100"></el-table-column>
                <el-table-column prop="idc" label="证件号码" width="200">
                  <template slot-scope="scope">
                    <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top" :disabled="false">
                      <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column prop="sex" label="性别" width="60">
                  <template slot-scope="scope">
                    <span>{{ scope.row.sex == codeEnum.CODE_SEX_MAN.key ? '男' : scope.row.sex == codeEnum.CODE_SEX_WOMAN.key ? '女' : '' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="age" label="年龄" width="60"></el-table-column>
                <el-table-column prop="perCrptName" label="用人单位"></el-table-column>
                <el-table-column prop="workCrptName" label="用工单位"></el-table-column>
              </el-table>
              <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize1" :current-page.sync="currentPage1" :total="total1">
                <span>查询到 {{ total1 }} 条记录</span>
              </el-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 手动分配弹窗 -->
    <ManualAllocationDia ref="manualAllocationDiaRef" :doctorList="examDoctorArr" @eventConfirm="searchTableList(1, true)" />
    <!-- 分配配置弹窗 -->
    <AllocationSetDia ref="allocationSetDiaRef" @eventConfirm="searchTableList(1, true)" />
  </div>
</template>

<script>
import * as _ from 'lodash'
import AllocationSetDia from './components/AllocationSetDia'
import ManualAllocationDia from './components/ManualAllocationDia.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

export default {
  name: 'InspectionAllocationIndex',
  components: {
    AllocationSetDia,
    ManualAllocationDia
  },
  data() {
    return {
      menuCode: '86b2bed53e5b967d',
      api: this.$store.state.api,
      codeEnum: CodeEnum,
      tools: Tools,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'sdfp', disabled: true },
        { name: 'fppz', disabled: false }
      ],
      ifPanelShow: true,
      msForm: {
        comTag: '1', // 体检状态
        peType: '', // 体检类型
        crptId: '', // 用人单位id
        workCrptId: '', // 用工单位id
        bhkCodeStart: '', // 体检编号开始
        bhkCodeEnd: '', // 体检编号结束
        rcdDateStart: '', // 登记日期开始
        rcdDateEnd: '', // 登记日期结束
        peDateStart: '', // 体检日期开始
        peDateEnd: '', // 体检日期结束
        personName: '', // 人员姓名
        workState: '', // 在岗状态
        expoHazards: '', // 危害因素
        jdgdatStart: '', // 主检日期开始
        jdgdatEnd: '', // 主检日期结束
        examDoctorUid: [] // 主检医生
      },
      examDoctorArr: [], // 主检医生opts
      rules: {
        peType: [{ required: true, message: '体检类型不得为空', trigger: ['change', 'blur'] }]
      },
      tabActive: 0, // 默认选中第一个tab
      contentList: ['查询列表', '查询卡片'],

      onlyKey: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '140', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'perCrptName', label: '用人单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workCrptName', label: '用工单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rcdDate', label: '登记日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '105', minWidth: '105', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'expoHazards', label: '危害因素', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschNames', label: '体检套餐', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'lockDoctor', label: '锁定医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exveDoctor', label: '主检审核医生', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exveTime', label: '主检审核日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
      ],
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableDataList: [], // 列表模式：表格数据
      currentPage: 1, // 列表模式：表格分页器字段
      pageSize: 20,
      total: 0,
      checkboxRef1: 'checkboxRef_' + this.$msSystem.uuid(),
      currentPage1: 1, // 卡片模式：未分配表格分页器字段
      pageSize1: 15,
      total1: 0,
      checkedList: [], // 列表模式：选中的数据集合
      checkedList1: [], // 卡片模式：选中的数据集合
      cardDoctorData: [],
      // 卡片模式：“医生已分配”表格数据
      cardUnallocatedList: [] // 卡片模式：“未分配”表格数据
    }
  },
  computed: {
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    }
  },
  watch: {
    checkedList: {
      handler(newVal) {
        // 列表模式：只有待主检的才可以进行分配
        if (newVal.length > 0 && this.msForm.comTag === '1') {
          this.layoutActionList[1]['disabled'] = false
        } else {
          this.layoutActionList[1]['disabled'] = true
        }
      }
    },
    checkedList1: {
      handler(newVal) {
        // 卡片模式
        if (newVal.length > 0) {
          this.layoutActionList[1]['disabled'] = false
        } else {
          this.layoutActionList[1]['disabled'] = true
        }
        // console.log('this.checkedList1------------------=', this.checkedList1)
      }
    }
  },
  methods: {
    // 获取主检医生列表
    getExamDoctorOpts() {
      if (!this.msForm.peType) return (this.examDoctorArr = [])
      let dgnMode = null
      // 从业、招工
      if (['1', '2'].includes(this.msForm.peType)) {
        dgnMode = 1
      } else if (['3', '4'].includes(this.msForm.peType)) {
        // 职业、放射
        dgnMode = 3
      } else if (['5'].includes(this.msForm.peType)) {
        // 公卫
        dgnMode = 5
      } else if (['6'].includes(this.msForm.peType)) {
        // 福利
        dgnMode = 6
      }
      this.$msSystem.get(this.api + '/npe/getTjDgnAllocationList-1', {}, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.examDoctorArr = res.tjDgnAllocationList.filter(it => it.dgnMode === dgnMode) || []
      })
    },
    // 手动分配
    manualAllocation() {
      let bhkList = []
      bhkList =
        this.tabActive === 0
          ? this.checkedList.map(it => {
              return {
                rid: it.rid,
                peType: it.peType
              }
            })
          : this.checkedList1.map(it => {
              return {
                rid: it.rid,
                peType: it.peType
              }
            })
      this.$refs.manualAllocationDiaRef.dialogOpen(bhkList)
    },
    // 分配配置
    allocationConfig() {
      this.$refs.allocationSetDiaRef.dialogOpen()
    },
    // 在岗状态回调
    eventWrkstaChange() {
      const wrksta = this.$refs.wrkstaRef.getWrksta()
      this.msForm.workState = wrksta ? wrksta.wrkstaCode : ''
    },
    // 危害因素回调
    eventHazardConfirm() {
      const arr = this.$refs.hazardIndexRef.getCheckDataList() || []
      this.msForm.expoHazards = arr.map(it => it.badrsnCode).join(',')
    },
    // 体检类型回调
    eventPetypeChange() {
      const obj = (this.$refs.selectMedicalTypeRef && this.$refs.selectMedicalTypeRef.getData()) || ''
      this.msForm.peType = obj ? obj.key : ''
      // 主检医生下拉框数据
      this.getExamDoctorOpts()
    },
    //用人/用工选择
    eventCompanySelect(companyType) {
      // 用人
      if (companyType === '0') {
        const list = this.$refs.companySelectRef.getCheckDataList()
        if (list && list.length > 0) {
          const rids = list.map(e => e.rid)
          const ridsStr = rids.join(',')
          this.msForm.crptId = ridsStr
        } else {
          this.msForm.crptId = ''
        }
      } else if (companyType === '1') {
        // 用工
        const list = this.$refs.companySelectRef1.getCheckDataList()
        if (list && list.length > 0) {
          const rids = list.map(e => e.rid)
          const ridsStr = rids.join(',')
          this.msForm.workCrptId = ridsStr
        } else {
          this.msForm.workCrptId = ''
        }
      }
    },
    // 退出当前菜单
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 登记日期回调
    registerDateChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateRef.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateRef.getDateEnd()
    },
    // 体检日期回调
    checkDateChange() {
      this.msForm.peDateStart = this.$refs.checkDateRef.getDateStart()
      this.msForm.peDateEnd = this.$refs.checkDateRef.getDateEnd()
    },
    // 主检日期回调
    inspectionDateChange() {
      this.msForm.jdgdatStart = this.$refs.inspectionDateRef.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.inspectionDateRef.getDateEnd()
    },
    // tab切换
    tabActiveChange(index) {
      this.tabActive = index
      this.checkedList = []
      this.checkedList1 = []
      if (this.cardDoctorData.length > 0) {
        this.cardDoctorData.forEach((it, index) => {
          this.$refs[`cardTableRef_${index}`][0] && this.$refs[`cardTableRef_${index}`][0].clearSelection()
        })
      }
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },

    // 行checkbox点击改变选中事件
    checkboxChange1(row, checked) {
      this.$refs[this.checkboxRef1] && this.$refs[this.checkboxRef1].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange1(checkType) {
      // console.log('卡片表格头部checkbox点击改变选中事件------------------=', checkType)
      this.$refs[this.checkboxRef1] && this.$refs[this.checkboxRef1].setHeadCheckboxChange(this.total1, this.cardUnallocatedList, checkType)
      // bugFix：卡片模式下，首次点击全选后，未分配表格的check数据没有更新，length为空，模拟点击首行check两次 更新全选
      setTimeout(() => {
        const trAll = document.querySelectorAll('.ms-table-card-bottom tbody tr')
        const tr = trAll.length ? trAll[0] : null
        if (tr) {
          const td = tr.querySelectorAll('td')[0]
          const label = td.querySelector('.cell label')
          label.click()
          label.click()
          this.getCheckDataList()
        }
      }, 1500)
    },
    // 全选查询全部数据集合事件
    eventAllDataList1() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.searchTableList(currentPage, false)
    },
    // clear表示是否重新查询
    searchTableList(currentPage, clear) {
      this.$refs['msFormRef'].validate(valid => {
        if (valid) {
          this.$store.commit('ROUTER_LOADING', true)
          if (clear) {
            this.$refs.listTableRef && this.$refs.listTableRef.setCurrentRow(null)
          }
          this.currentPage = currentPage
          this.$msSystem.get(
            this.api + '/npe/getDgnAllocationList-1',
            {
              currentPage: this.tabActive === 1 ? this.currentPage1 : this.currentPage,
              pageSize: this.tabActive === 1 ? this.pageSize1 : this.pageSize,
              ...this.msForm,
              examDoctorUid: this.msForm.examDoctorUid.join(','), // 主检医生
              ifCardView: this.tabActive === 1 ? true : false // 是否卡片视图
            },
            true,
            true,
            this.searchTableListSuccess,
            this.error,
            { clear }
          )
        }
      })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        if (this.tabActive === 0) {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, data.bhkList, data.count, clear)
          this.pageSize = data.pageSize
          this.total = data.count
        } else {
          this.$refs[this.checkboxRef1] && this.$refs[this.checkboxRef1].setDataList(this.cardUnallocatedList, data.bhkList, data.count, clear)
          this.pageSize1 = data.pageSize
          this.total1 = data.count
          this.cardDoctorData = data.dgnDoctorList || []
        }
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
        this.api + '/npe/getDgnAllocationList-1',
        {
          pageSize: this.tabActive === 1 ? this.pageSize1 : this.pageSize,
          ...this.msForm,
          examDoctorUid: this.msForm.examDoctorUid.join(','), // 主检医生
          ifCardView: this.tabActive === 1 ? true : false // 是否卡片视图
        },
        true,
        true,
        this.searchAllTableListSuccess,
        this.error
      )
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.tabActive === 0 ? this.checkboxRef : this.checkboxRef1] && this.$refs[this.tabActive === 0 ? this.checkboxRef : this.checkboxRef1].setAllDataList(this.tabActive === 0 ? this.tableDataList : this.cardUnallocatedList, data.bhkList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      if (this.tabActive === 0) {
        this.checkedList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      } else {
        this.calcCardListCheck()
      }
    },
    // 卡片：医生分配表格选中
    cardTableSelectionChange(selection, tableIndexType) {
      this.cardDoctorData[tableIndexType].multipleSelection = selection || []
      this.calcCardListCheck()
    },
    calcCardListCheck() {
      // 卡片模式：医生分配表格选中数据
      const doctorCheckedList = []
      this.cardDoctorData.forEach(it => {
        doctorCheckedList.push(...(it.multipleSelection || []))
      })
      // 卡片模式：未分配表格选中数据
      const cardBottomCheckArr = this.$refs[this.checkboxRef1] && this.$refs[this.checkboxRef1].getCheckDataList()
      this.checkedList1 = [...doctorCheckedList, ...cardBottomCheckArr]
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalTypeRef && this.$refs.selectMedicalTypeRef.setDataList(data)
    })
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.listTableRef && this.$refs.listTableRef.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-table .cell {
  white-space: nowrap;
}
.inspection-allocation-index {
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
      border-right: 1px solid #d1d6df;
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
      width: 0;
      height: 100%;
      &-tablebox {
        flex: 1;
        height: 0;
      }
      &-cardbox {
        display: flex;
        flex: 1;
        flex-direction: column;
        &-top {
          display: flex;
          height: 100%;
          padding: 4px 0 4px 4px;
          .cardbox-top-item {
            width: 370px;
            height: 100%;
            margin-right: 4px;
            background: #fff;
            border: 1px solid #d0d0d0;
            border-radius: 4px;
            box-shadow: 0 3px 5px 0 #fbfbfb, 0 0 6px 0 rgba(0, 0, 0, 0.04);
            .tableHeaderBox {
              display: flex;
              align-items: center;
              height: 59px;
              background: #fff;
              .line {
                width: 1px;
                height: 36px;
                border: 1px solid #e3e7ed;
              }
              .header-tit-box {
                display: flex;
                flex-direction: column;
                align-items: center;
                width: 185px;
                .tit1 {
                  margin-bottom: 6px;
                  font-family: 'PingFang SC', 'PingFang SC-Regular';
                  font-size: 16px;
                  font-weight: regular;
                  line-height: 14px;
                  color: #2e2e2e;
                  text-align: center;
                }
                .tit2 {
                  font-family: 'PingFang SC', 'PingFang SC-Medium';
                  font-size: 16px;
                  font-weight: medium;
                  line-height: 14px;
                  color: #006b22;
                  text-align: center;
                  .header-tit-right-unit {
                    font-size: 12px;
                    color: #2e2e2e;
                  }
                }
              }
            }
            .ms-table {
              max-height: calc(100% - 59px);
            }
          }
        }
        &-bottom {
          flex: 1;
          height: 100%;
          padding: 4px;
          .cardbox-bottom-item {
            width: 100%;
            height: 100%;
            background: #fff;
            border: 1px solid #d0d0d0;
            border-radius: 4px;
            box-shadow: 0 3px 5px 0 #fbfbfb, 0 0 6px 0 rgba(0, 0, 0, 0.04);
            .tableHeaderBox {
              display: flex;
              align-items: center;
              justify-content: center;
              height: 59px;
              background: #fff;
              .header-tit-box {
                display: flex;
                flex-direction: column;
                align-items: center;
                .tit1 {
                  margin-bottom: 6px;
                  font-family: 'PingFang SC', 'PingFang SC-Regular';
                  font-size: 16px;
                  font-weight: regular;
                  line-height: 14px;
                  color: #2e2e2e;
                  text-align: center;
                }
                .tit2 {
                  font-family: 'PingFang SC', 'PingFang SC-Medium';
                  font-size: 16px;
                  font-weight: medium;
                  line-height: 14px;
                  color: #006b22;
                  text-align: center;
                  .header-tit-right-unit {
                    font-size: 12px;
                    color: #2e2e2e;
                  }
                }
              }
            }
            .ms-table {
              max-height: calc(100% - 95px) !important;
            }
          }
        }
      }
    }
  }
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 60%;
}
</style>
