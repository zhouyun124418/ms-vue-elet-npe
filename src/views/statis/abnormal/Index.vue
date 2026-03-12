<template>
  <!-- 职业体检异常统计 -->
  <div class="statis-abnormal-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @cx="eventSearch" @dc="eventExport"></action-index>
    <ms-headline title="查询条件"></ms-headline>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding-left:20px">
      <div style="padding-top:8px">
        <el-form-item label-width="58px" label="体检机构">
          <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
            <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="80px" label="检查日期">
          <ms-date-range ref="dateRangeRef"></ms-date-range>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="体检类型">
          <el-radio class="ms-radio" v-model="msForm.peType" v-for="item in selectTypeList" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
        </el-form-item>

        <el-form-item label-width="110px" label="统计维度">
          <el-radio class="ms-radio" v-model="msForm.statisticsType" :label="0">企业统计</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 3" v-model="msForm.statisticsType" :label="1">职业复查</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 3" v-model="msForm.statisticsType" :label="2">职业禁忌证</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 3" v-model="msForm.statisticsType" :label="3">疑似职业病</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 4" v-model="msForm.statisticsType" :label="1">放射复查</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 4" v-model="msForm.statisticsType" :label="2">不应从事</el-radio>
          <el-radio class="ms-radio" v-if="msForm.peType == 4" v-model="msForm.statisticsType" :label="3">建议调离</el-radio>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="在岗状态">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateList" placeholder="请选择" clearable style="width:593px !important" multiple>
            <el-option v-for="item in workList" :key="item.rid" :label="item.wrksta" :value="item.wrkstaCode"></el-option>
          </el-select>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="危害因素">
          <hazard-index ref="hazardIndexRef" :innerWidth="593" clearable placeholder="请选择" @eventConfirm="eventConfirmHazard"></hazard-index>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="照射种类" v-if="msForm.peType == 4">
          <exposure-index ref="exposureIndexTransfer" placeholder="请选择" :innerWidth="593" @eventConfirm="eventExposureConfirm"></exposure-index>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="企业名称">
          <!-- <ms-complex-table ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="593" placeholder="请选择" :clearable="true" :ifParentCanSelect="true" :maxSelectCount="1"></ms-complex-table> -->
          <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="593" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true"></ms-complex>
        </el-form-item>
      </div>
    </el-form>
    <ms-headline title="查询结果"></ms-headline>
    <div class="table-box">
      <OccuEnterpriseTable :tableHeaderList="tableHeaderList" :dataList="dataList" v-show="tableIndex === 0"></OccuEnterpriseTable>
      <RadiaEnterpriseTable :tableHeaderList="tableHeaderListOne" :dataList="dataList" v-show="tableIndex === 1"></RadiaEnterpriseTable>
      <CareerReviewTable :tableHeaderList="tableHeaderListThree" :dataList="dataList" v-show="tableIndex === 2"></CareerReviewTable>
      <OccuContraindTable :tableHeaderList="tableHeaderListFour" :dataList="dataList" v-show="tableIndex === 3"></OccuContraindTable>
      <SusOccuTable :tableHeaderList="tableHeaderListFive" :dataList="dataList" v-show="tableIndex === 4"></SusOccuTable>
      <RadiologicalReviewTable :tableHeaderList="tableHeaderListSix" :dataList="dataList" v-show="tableIndex === 5"></RadiologicalReviewTable>
      <RadiologicalEngagedTable :tableHeaderList="tableHeaderListSeven" :dataList="dataList" v-show="tableIndex === 6"></RadiologicalEngagedTable>
      <RadiologicalSuggestionTable :tableHeaderList="tableHeaderListSeven" :dataList="dataList" v-show="tableIndex === 7"></RadiologicalSuggestionTable>
    </div>
    <!-- <div class="page-box"> -->
    <el-pagination class="ms-pagination  ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录</span>
    </el-pagination>
    <!-- </div> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import tools from '@/assets/js/tools.js'
import OccuEnterpriseTable from './commponents/CustomTable.vue'
import RadiaEnterpriseTable from './commponents/CustomTable.vue'
import CareerReviewTable from './commponents/CustomTable.vue'
import OccuContraindTable from './commponents/CustomTable.vue'
import SusOccuTable from './commponents/CustomTable.vue'
import RadiologicalReviewTable from './commponents/CustomTable.vue'
import RadiologicalEngagedTable from './commponents/CustomTable.vue'
import RadiologicalSuggestionTable from './commponents/CustomTable.vue'
export default {
  name: 'StatisAbnormalIndex',
  components: { OccuEnterpriseTable, RadiaEnterpriseTable, CareerReviewTable, OccuContraindTable, SusOccuTable, RadiologicalReviewTable, RadiologicalEngagedTable, RadiologicalSuggestionTable },
  data() {
    return {
      menuCode: 'c48616eb50064c43',
      api: this.$store.state.api,
      users: this.$store.state.users,

      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: true, btncode: '805f7ddc0e5db679' }
      ],
      msForm: {
        peDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        peDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'),
        peType: 3,
        workStateList: [],
        crptIdList: [],
        prfraysrtList: [],
        insUnitUid: '',
        statisticsType: 0,
        hazardsList: []
      },
      currentPage: 1,
      total: 0,
      pageSize: 18,
      rules: {},
      workList: [],
      companyList: [],
      dataList: [],
      unitList: [],
      tableIndex: 0,
      selectTypeList: [],
      // 职业列选项数组
      tableHeaderList: [
        { prop: 'crptName', label: '企业名称', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'allCount', label: '总人数', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount1', label: '职业复查数', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount2', label: '职业禁忌证数', width: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount3', label: '疑似职业病数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 放射列选项数组
      tableHeaderListOne: [
        { prop: 'crptName', label: '企业名称', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'allCount', label: '总人数', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount1', label: '放射复查数', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount2', label: '放射不应从事数', width: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount3', label: '放射建议调离数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      //职业复查
      tableHeaderListThree: [
        { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '危害因素', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'prfraysrtName', label: '照射种类', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mhkadv', label: '主检结论', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'otherData', label: '复查项目', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],
      //职业禁忌证
      tableHeaderListFour: [
        { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '有害因素', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'prfraysrtName', label: '照射种类', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mhkadv', label: '主检结论', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'otherData', label: '禁忌证名称', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],

      //疑似职业病
      tableHeaderListFive: [
        { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '有害因素', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'prfraysrtName', label: '照射种类', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mhkadv', label: '主检结论', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'otherData', label: '疑似职业病名称', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],
      //放射复查
      tableHeaderListSix: [
        { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '有害因素', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'prfraysrtName', label: '照射种类', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mhkadv', label: '主检结论', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'otherData', label: '复查项目', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],
      //放射不应从事、放射建议调离
      tableHeaderListSeven: [
        { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sexName', label: '性别', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'age', label: '年龄', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workState', label: '在岗状态', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '有害因素', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'prfraysrtName', label: '照射种类', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mhkadv', label: '主检结论', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'dgnadv', label: '处理建议', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'examDoctor', label: '主检医生', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'jdgdat', label: '主检日期', width: '130', headerAlign: 'center', align: 'left', resizable: true }
        // { prop: 'otherData', label: '复查项目', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true },
      ]
    }
  },
  mounted() {
    this.$refs.hazardIndexRef.setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
    this.$refs.dateRangeRef.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
    this.getWorkList()
    this.getCompany()
    this.getPeTypeList()
  },
  watch: {
    // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
    // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
    'msForm.peType'(val) {
      let arr = []
      if (val == CodeEnum.PE_PROFESSIONAL.key) {
        arr = this.scoureWorkList.filter(item => ![CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key].includes(item.wrkstaCode))
        this.$nextTick(() => {
          this.$refs.hazardIndexRef.setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
        })
      } else {
        arr = this.scoureWorkList.filter(item => {
          if (![CodeEnum.WORK_AFTER.key, CodeEnum.WORK_HEALTH.key].includes(item.wrkstaCode)) {
            return item
          }
        })
        this.$nextTick(() => {
          this.$refs.hazardIndexRef.setExcludeCodeList([...CodeEnum.HAZARD_PROFESSIONAL.key])
        })
      }
      this.workList = arr
    }
  },
  methods: {
    getPeTypeList() {
      tools.peTypeList(this, data => {
        this.selectTypeList = data.filter(item => item.key === CodeEnum.PE_PROFESSIONAL.key || item.key === CodeEnum.PE_RADIATION.key)
        this.msForm.peType = this.selectTypeList[0].key
        this.getCheckUnit()
      })
    },
    eventExport() {
      this.$msSystem.postJson(this.api + '/npe/generateStatisticsBhkDgnCountExportUid-1', { ...this.msForm, peDateEnd: this.$refs.dateRangeRef.getDateEnd(), peDateStart: this.$refs.dateRangeRef.getDateStart() }, true, true, data => {
        if (data.type === '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`体检异常清单${time}.xls`, this.api + '/npe/getStatisticsBhkDgnCountExportExcel-0?uid=' + data.uid)
        }
      })
    },
    eventSearch(reset = true) {
      if (reset) {
        this.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        ...this.msForm,
        peDateEnd: this.$refs.dateRangeRef.getDateEnd(),
        peDateStart: this.$refs.dateRangeRef.getDateStart(),
        currentPage: this.msForm.statisticsType != 0 ? this.currentPage : null
      }
      this.$msSystem.postJson(this.api + '/npe/statisticsBhkDgnCount-1', { ...param }, true, true, this.getTableDataSuccess)
    },
    getTableDataSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') {
        return this.$msSystem.message(res.mess, 'error')
      }

      if (this.msForm.statisticsType == 0) {
        this.bhkCountList = res.bhkCountList
        this.total = res.bhkCountList.length
        this.layoutActionList[1].disabled = true
        if (this.msForm.peType == 3) {
          this.tableIndex = 0
        } else {
          this.tableIndex = 1
        }
        this.initEnterprise()
      } else {
        this.total = res.bhkCount
        this.bhkCountList = res.bhkList
        if (this.bhkCountList.length > 0) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
        if (this.msForm.peType == 3) {
          switch (this.msForm.statisticsType) {
            case 1:
              this.tableIndex = 2
              break
            case 2:
              this.tableIndex = 3
              break
            case 3:
              this.tableIndex = 4
              break
          }
        } else {
          switch (this.msForm.statisticsType) {
            case 1:
              this.tableIndex = 5
              break
            case 2:
              this.tableIndex = 6
              break
            case 3:
              this.tableIndex = 7
              break
          }
        }
        this.dataList = this.bhkCountList
      }
    },

    initEnterprise() {
      this.enterpriseArr = this.splitGroup(this.bhkCountList, this.pageSize)
      this.dataList = this.enterpriseArr[this.currentPage - 1]
    },
    splitGroup(array, subGroupLength) {
      //数组，一组有多少个数据
      let index = 0
      const newArray = []
      while (index < array.length) {
        newArray.push(array.slice(index, (index += subGroupLength)))
      }
      return newArray
    },

    getWorkList() {
      this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, res => {
        this.scoureWorkList = res.wrkstaList
        this.workList = this.scoureWorkList.filter(item => {
          if (![CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key].includes(item.wrkstaCode)) {
            return item
          }
        })
      })
    },

    //获取用工单位列表
    getCompany() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, data => {
        if (data.type !== '00') return
        const crptList = data.crptList.map(e => {
          e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
          return e
        })
        this.$refs.companySelect.setLinearDataList(crptList)
      })
    },
    eventConfirmHazard() {
      const arr = this.$refs.hazardIndexRef && this.$refs.hazardIndexRef.getCheckDataList()

      this.msForm.hazardsList = arr && arr.length > 0 ? arr.map(it => it.badrsnCode) : []
    },

    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.unitList = result.unitList
        this.msForm.insUnitUid = this.users.fkByUnitId.uid
        // this.eventSearch()
      })
    },
    // 照射种类
    eventExposureConfirm() {
      const arr = this.$refs.exposureIndexTransfer && this.$refs.exposureIndexTransfer.getCheckDataList()
      this.msForm.prfraysrtList = arr && arr.length > 0 ? arr.map(it => it.codeNo) : []
    },

    // 公司选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      const ridArr = companyArr.map(item => {
        return item.rid
      })
      this.msForm.crptIdList = ridArr
    },
    currentChange(val) {
      this.currentPage = val
      if (this.tableIndex <= 1) {
        this.dataList = this.enterpriseArr[this.currentPage - 1]
      } else {
        this.eventSearch(false)
      }
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statis-abnormal-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.table-box {
  flex: 1;
  height: 0;
}
.page-box {
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #c6cfde;
}
</style>

<style lang="less"></style>
