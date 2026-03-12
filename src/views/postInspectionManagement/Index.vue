<template>
  <div style="width: 100%;height: 100%;">
    <div class="management-health-index" v-show="ifShow">
      <!-- 工具栏 -->
      <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @sf="sf" @wxsf="wxsf" @plsf="plsf" @pljh="pljh" @chex="chex" @dc="dc" @eventExit="eventExit"></action-index>
      <div class="management-health-index-container">
        <!-- 左侧查询 -->
        <div class="management-health-index-container-search">
          <div style="height: 100%">
            <ms-headline title="检索条件" slotLayout="right">
              <i :class="searchIcon" @click.stop="ifTermShow = !ifTermShow" style="color: #5f5b5b; cursor: pointer;"></i>
              <!-- <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button> -->
            </ms-headline>
            <div class="management-health-index-container-search-detail" style="height: calc(100% - 40px); overflow-y: auto;">
              <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right" v-show="ifTermShow">
                <el-form-item label-width="70px" label="检查机构">
                  <el-select class="ms-select" style="width:256px !important" v-model="msForm.innerId" placeholder="请选择" popper-class="ms-select-popper" clearable>
                    <el-option v-for="item in checkUnitList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="70px" label="企业名称">
                  <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="256" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCrptCheckDataList"></ms-complex>
                  <!-- <unit-index ref="companySelect" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index> -->
                </el-form-item>
                <el-form-item label-width="70px" label="体检编号">
                  <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="searchTableList(1, true)"></el-input>
                  <div class="ms-date-range-line"></div>
                  <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable @keyup.enter.native="searchTableList(1, true)"></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="人员姓名">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.empName" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="证件号码">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.idc" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="备注">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="阳性指征">
                  <sickness-index :innerWidth="256" class="select-complex-change-style" ref="sicknessIndex" @eventConfirm="eventSicknessConfirm"></sickness-index>
                </el-form-item>
                <el-form-item label-width="70px" label="体检套餐">
                  <ms-complex ref="complexTcRef" dataPyxNameFiled="progName" dataNameFiled="progName" dataCodeFiled="currentRid" dataUpCodeFiled="upRid" :innerWidth="256" :ifCanSelectAll="false" :ifStrictly="false" @eventConfirm="getCheckTcDataList"></ms-complex>
                  <!-- <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
                </el-form-item>
                <el-form-item label-width="70px" label="登记日期">
                  <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
                </el-form-item>
                <el-form-item label-width="70px" label="体检日期">
                  <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
                </el-form-item>
                <!-- <el-form-item label-width="70px" label="主检日期">
                <ms-date-range @eventDateChange="eventJdgdatChange" ref="jdgdatDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
              </el-form-item> -->
                <el-form-item label-width="70px" label="计划日期">
                  <ms-date-range @eventDateChange="eventPlandatChange" :limitDateNow="false" ref="planDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
                </el-form-item>
                <!-- 体检类型 -->
                <el-form-item label="随访人员" prop="peTypeList">
                  <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.interviewUserUids" placeholder="请选择" multiple clearable>
                    <el-option v-for="item in collDocList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="70px" label="随访重点">
                  <el-input style="width:256px !important;" class="ms-input" v-model="msForm.interviewContent" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="异常分类">
                  <el-checkbox-group v-model="msForm.seveLevelList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="1">A类</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2">B类</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="3">其他</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="70px" label="计划状态">
                  <el-checkbox-group v-model="msForm.interviewStateList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="0">未随访</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="1">已随访</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-form-item label-width="70px" label="记录状态">
                  <el-checkbox-group v-model="msForm.dealStateList">
                    <el-checkbox style="margin-left:12px" class="ms-checkbox" :label="0">待处理</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="1">随访中</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2">已完成</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="3">无需随访</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="searchTableList(1, true)" style="margin-bottom: 15px;">
                  <i class="iconfont icon_op-Search-F"></i>
                  <span style="color:#000;">
                    检索
                  </span>
                </el-button>
              </el-form>
              <ms-headline title="随访日历" slotLayout="right"></ms-headline>
              <div class="change-date">
                <span class="iconfont icon_fr-DoubleLeft-L span1" @click="changeDate('lastYear')"></span>
                <span class="iconfont icon_fr-Left-L span2" @click="changeDate('lastMonth')"></span>
                <div>{{ currentYearAndMonth }}</div>
                <span class="iconfont icon_fr-Right-L span3" @click="changeDate('nextMonth')"></span>
                <span class="iconfont icon_fr-DoubleRight-L span4" @click="changeDate('nextYear')"></span>
              </div>
              <el-calendar v-model="currentDate">
                <template slot="dateCell" slot-scope="{ date, data }">
                  <i class="today">今</i>
                  <p :class="data.isSelected ? 'is-selected' : ''">
                    {{ data.day.split('-')[2] }}
                    <!-- {{ data.isSelected ? '✔️' : '' }} -->
                  </p>
                  <p v-if="hasData(data.day)" :class="[dateValue(data.day) > 99 ? 'bg2' : 'bg1']">{{ dateValue(data.day) > 99 ? 99 : dateValue(data.day) }}</p>
                </template>
              </el-calendar>
            </div>
          </div>
        </div>
        <!-- 右侧表格 -->
        <div class="management-health-index-container-table">
          <ms-headline title="检索结果" slotLayout="right"></ms-headline>
          <div class="management-health-index-container-table-detail">
            <div class="tableBox">
              <div class="tableBox-container">
                <el-table class="ms-table" ref="tableref" @cell-mouse-enter="cellmouseenter" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange">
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
                      <template v-else-if="header.prop === 'dealState'">{{ scope.row.dealState | stateFilter }}</template>
                      <template v-else-if="header.prop === 'idcTm'">
                        <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false">
                          <span>{{ scope.row.idcTm }}</span>
                        </el-tooltip>
                        <span class="copyclipboard" @click="$msSystem.copy(scope.row.idc)" v-if="hoverRid === scope.row.rid">复制</span>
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
    </div>
    <BatchPlan ref="batchPlanRef" @close="searchTableList(1, true)"></BatchPlan>
    <Detail ref="detail" @back="receiveBack"></Detail>
    <BatchFollowUp ref="batchFollowUp" @close="searchTableList(1, true)"></BatchFollowUp>

    <!-- 无需随访弹窗 -->
    <el-dialog custom-class="ms-dialog" title="无需随访" width="400px" :visible.sync="wxsfDialogVisible" :close-on-click-modal="false" append-to-body>
      <div style="padding: 10px;font-size: 12px;line-height: 20px;color: #202937;">
        <div>请确认所选用户无需进行随访，随访中和已完成的人员不能进行无需随访处理</div>
        <div style="padding: 10px 0;">无需随访说明：</div>
        <el-input class="ms-textarea" style="width:100% !important;" type="textarea" v-model="interviewRmk" placeholder="请输入" :autosize="{ minRows: 4, maxRows: 200 }"></el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="wxsfDialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmWxsf">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BatchPlan from './components/BatchPlan.vue'
import Detail from './components/Detail.vue'
import BatchFollowUp from './components/BatchFollowUp.vue'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'PostInspectionManagement',
  components: { BatchPlan, Detail, BatchFollowUp },
  data() {
    return {
      hoverRid: '',
      currentDate: '',
      menuCode: '886b426b3c3224b8',
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'sf', disabled: true },
        { name: 'wxsf', disabled: true },
        { name: 'pljh', disabled: true },
        { name: 'plsf', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'dc', disabled: true }
      ],
      checkUnitList: [],
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      msForm: {
        innerId: '',
        workCrpIdList: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        empName: '',
        idc: '',
        rmk: '',
        sicknesCodeList: [],
        schIdList: [],
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        // jdgdatStart: '',
        // jdgdatEnd: '',
        planDateStart: this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm'),
        planDateEnd: this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm'),
        interviewContent: '',
        dealStateList: [0, 1],
        interviewUserUids: [],
        interviewStateList: [],
        seveLevelList: []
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
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '180', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'personName', label: '姓名', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dealState', label: '状态', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idcTm', label: '证件号码', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'tags', label: '标签', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', minWidth: '60', width: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'crptName', label: '企业名称', minWidth: '200', width: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'schNames', label: '套餐名称', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rcdDate', label: '登记日期', minWidth: '160', width: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', minWidth: '160', width: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sicknesCodes', label: '重大异常', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'planDates', label: '计划随访日期', minWidth: '160', width: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'interviewUsers', label: '随访人', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true }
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
      dayList: [
        // {
        //   date: '2024-09-01',
        //   value: '10'
        // },
        // {
        //   date: '2024-09-04',
        //   value: '11'
        // },
        // {
        //   date: '2024-09-13',
        //   value: '666'
        // }
      ],
      ifTermShow: true,
      ifShow: true,
      searchForm: {},
      wxsfDialogVisible: false,
      interviewRmk: '',
      ifFirst: true
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    currentYearAndMonth() {
      return this.$msSystem.formatDate(this.currentDate ? this.currentDate : Date.now(), 'YYYY-MM')
    },
    searchIcon() {
      return this.ifTermShow ? 'iconfont icon_fr-DoubleUp-L' : 'iconfont icon_fr-DoubleDown-L'
    }
  },
  filters: {
    stateFilter(val) {
      const stateList = [
        {
          key: 0,
          value: '待处理'
        },
        {
          key: 1,
          value: '随访中'
        },
        {
          key: 2,
          value: '已完成'
        },
        {
          key: 3,
          value: '无需随访'
        }
      ]
      const result = stateList.find(el => el.key === val)
      return result ? result.value : ''
    }
  },
  watch: {
    currentDate(newV, oldV) {
      this.msForm.planDateStart = this.$msSystem.formatDate(new Date(newV).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm')
      this.msForm.planDateEnd = this.$msSystem.formatDate(new Date(newV).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm')
      this.$refs.planDateRange && this.$refs.planDateRange.setDate(this.msForm.planDateStart, this.msForm.planDateEnd)
      this.msForm.interviewStateList = [0]

      this.searchTableList(1, true)
      //判断新老日期是否是相同年月，否则重新请求日历数据
      if (newV && oldV && !this.isSameYearAndMonth(newV, oldV)) {
        this.getCalendarData()
      }
    },

    checkedList: {
      handler(v) {
        // 筛选出状态已发证的数据的数据
        if (v && v.length > 0) {
          this.layoutActionList.map(el => {
            if (el.name !== 'sf') {
              this.$set(el, 'disabled', false)
            }

            return el
          })
          // const peTypeName = tools.peTypeFormatter(this.msForm.peTypeList).substring(0, 2)
        } else {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'sf') this.$set(el, 'disabled', true)
            return el
          })
        }
      }
    },
    selectRow: {
      handler(v) {
        if (v) {
          this.layoutActionList.map(el => {
            if (el.name === 'sf') this.$set(el, 'disabled', false)
            return el
          })
        } else {
          this.layoutActionList.map(el => {
            if (el.name === 'sf') this.$set(el, 'disabled', true)
            return el
          })
        }
      },
      immediate: true
    }
  },
  mounted() {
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
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }, 1000)
    })
    this.$refs.planDateRange && this.$refs.planDateRange.setDate(this.msForm.planDateStart, this.msForm.planDateEnd)
    this.getCrptList()
    this.getCommonBhkschList()
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.getCheckUnit()
    // this.searchTableList(1, true)
    // this.getPeTypeList()
  },
  created() {
    this.currentDate = new Date()
    this.getCalendarData()
    this.getCollDocList()
    // this.getCheckUnit()
  },
  methods: {
    cellmouseenter(row) {
      this.hoverRid = row.rid
    },
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      const rids = this.checkedList.map(el => el.rid)
      this.$msSystem.postJson(
        this.api + '/npe/getTdTjInterviewEmpListExportUid-1',
        { rids },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.downloadUrlFile(`随访统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xls`, this.api + `/npe/getTdTjInterviewEmpListExport-0?uid=${res.uid}`)
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    confirmWxsf() {
      const rids = this.checkedList.map(el => el.rid)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/batchUpdateTdTjInterviewEmpDealState-1',
        {
          dealState: 3,
          rids: rids,
          interviewRmk: this.interviewRmk
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message('操作成功', 'success')
          this.wxsfDialogVisible = false
          this.searchTableList(1, true)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('系统错误，请稍后再试', 'error')
        }
      )
    },
    receiveBack() {
      this.ifShow = true
    },
    // 判断选择的人是否有交集
    ifHasSameSickness(type) {
      const interviewEmpIdList = this.checkedList.map(el => el.rid)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getTdTjInterviewCriticalListByInterviewRmpIds-1',
        { interviewEmpIdList },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          if (res.data && res.data.length > 0) {
            if (type == 1) {
              this.$refs.batchPlanRef.setShow(res.data)
              this.$refs.batchPlanRef.personList = this.collDocList
              this.$refs.batchPlanRef.selectPersons = this.checkedList
            } else {
              this.$refs.batchFollowUp.setShow(res.data)
              this.$refs.batchFollowUp.personList = this.collDocList
              this.$refs.batchFollowUp.selectPersons = this.checkedList
            }
          } else {
            this.$msSystem.message(`所选人员没有共同的疾病`, 'error')
          }
        },
        () => {
          this.$msSystem.message(`查询共同阳性指征失败`, 'error')
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },

    // 判断两个日期是否在同一年月
    isSameYearAndMonth(date1, date2) {
      // 将传入的字符串转换为 Date 对象
      const d1 = new Date(date1)
      const d2 = new Date(date2)

      // 比较年份和月份
      return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()
    },

    // 判断两个日期是否在同一年月
    isSameYearMonthDay(date1, date2) {
      // 将传入的字符串转换为 Date 对象
      const d1 = new Date(date1)
      const d2 = new Date(date2)

      // 比较年份和月份
      return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate()
    },

    getCalendarData() {
      const param = {
        monthDate: this.$msSystem.formatDate(this.currentDate ? this.currentDate : Date.now(), 'YYYY-MM')
      }
      this.$msSystem.get(this.api + '/npe/getTdTjInterviewPlanMonth-1', param, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.dayList = res.dayList
      })
    },
    getCheckTcDataList() {
      const list = this.$refs.complexTcRef.getCheckDataList()
      this.msForm.schIdList = list.map(item => item.rid)
    },
    //疾病选择确认
    eventSicknessConfirm() {
      const data = this.$refs.sicknessIndex.getCheckDataList()
      this.msForm.sicknesCodeList = data.map(item => item.sicknesCode)
    },

    //获取所选企业的套餐
    getCommonBhkschList() {
      this.$msSystem.postJson(
        this.api + '/npe/getBhkschTreeList-1',
        { crptIdList: this.msForm.workCrpIdList },
        true,
        true,
        datax => {
          //处理数据，扁平化树形数据来符合组件要求
          const data = datax.bhkschList.map(item => {
            item.upRid = 'up' + item.rid
            item.currentRid = 'up' + item.rid
            item.progName = item.name
            if (item.subBhkschList) {
              item.subBhkschList.forEach(item2 => {
                item2.upRid = item.currentRid
                item2.currentRid = item2.rid
              })
            }
            return item
          })

          const result = []
          data.forEach(item => {
            result.push({
              name: item.name,
              title: item.title,
              rid: item.rid,
              pyxName: item.pyxName,
              progName: item.progName,
              upRid: item.upRid,
              currentRid: item.currentRid,
              isOut: true
            })
            if (item.subBhkschList) {
              item.subBhkschList.forEach(item2 => {
                result.push(item2)
              })
            }
          })
          this.$refs.complexTcRef?.setLinearDataList(result)
        },
        this.error
      )
    },
    getCrptCheckDataList() {
      this.msForm.workCrpIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.workCrpIdList.push(obj.rid)
        })
      }
      this.msForm.schIdList = []
      this.getCommonBhkschList()
    },
    // 获取企业名称
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$nextTick(() => {
          const crptList = res.crptList.map(e => {
            e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
            return e
          })
          this.$refs.complexRef?.setLinearDataList(crptList)
        })
      })
    },
    changeDate(action) {
      // 将输入的日期字符串转换为 Date 对象
      const date = this.currentDate ? new Date(this.currentDate) : new Date()

      // 将日期设为该月的1号
      date.setDate(1)

      // 根据动作类型调整日期
      switch (action) {
        case 'lastYear':
          date.setFullYear(date.getFullYear() - 1) // 调整为上一年
          break
        case 'lastMonth':
          date.setMonth(date.getMonth() - 1) // 调整为上一个月
          break
        case 'nextMonth':
          date.setMonth(date.getMonth() + 1) // 调整为下一个月
          break
        case 'nextYear':
          date.setFullYear(date.getFullYear() + 1) // 调整为下一年
          break
        default:
          throw new Error("Invalid action type. Use 'lastYear', 'lastMonth', 'nextMonth', or 'nextYear'.")
      }

      this.currentDate = date
    },
    hasData(day) {
      const index = this.dayList.findIndex(e => e.date == day)
      return index !== -1
    },
    dateValue(day) {
      const result = this.dayList.find(e => e.date == day)
      return result ? result.value : ''
    },
    pljh() {
      this.ifHasSameSickness(1)
    },
    sf() {
      this.ifShow = false
      this.$refs.detail.setShow(this.selectRow.rid, this.selectRow.fkByEmpId.rid, this.selectRow.fkByBhkId.rid)
      this.$refs.detail.searchAllPersonList(this.searchForm)
      this.$refs.detail.personList = this.collDocList
    },
    wxsf() {
      this.interviewRmk = ''
      this.wxsfDialogVisible = true
    },
    chex() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认撤销该批次人员的无需随访处理，随访中和已完成的人员不能进行撤销', '信息提示', {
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
          const rids = this.checkedList.map(el => el.rid)
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/batchUpdateTdTjInterviewEmpDealState-1',
            {
              dealState: 0,
              rids: rids,
              interviewRmk: ''
            },
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
              this.$msSystem.message('撤销成功', 'success')
              this.searchTableList(1, true)
            },
            () => {
              this.$store.commit('ROUTER_LOADING', false)
              this.$msSystem.message('系统错误，请稍后再试', 'error')
            }
          )
        })
        .catch(() => {})
    },
    plsf() {
      this.ifHasSameSickness(2)
    },
    eventPlandatChange() {
      this.msForm.planDateStart = this.$refs.planDateRange.getDateStart()
      this.msForm.planDateEnd = this.$refs.planDateRange.getDateEnd()
    },
    // 主检日期选择
    eventJdgdatChange() {
      this.msForm.jdgdatStart = this.$refs.jdgdatDateRange.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.jdgdatDateRange.getDateEnd()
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
    // 获取机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.checkUnitList = result.unitList
        this.msForm.innerId = this.users && this.users.fkByUnitId && this.users.fkByUnitId.uid
        this.searchTableList(1, true)
      })
    },
    getCollDocList() {
      this.$msSystem.get(
        this.api + '/npe/getUserInfoListByUnitUidAndMenuCode-1',
        { menuCode: '886b426b3c3224b8' },
        true,
        true,
        data => {
          if (data.type !== '00') {
            return this.$msSystem.message(`获取随访人列表失败`, 'error')
          }
          this.collDocList = data.userInfoList
        },
        () => {
          this.$msSystem.message(`获取随访人列表失败`, 'error')
        }
      )
    },

    cx() {
      this.searchTableList(1, true)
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
      this.msForm.planDateStart = this.msForm.planDateStart ? this.$msSystem.formatDate(new Date(this.msForm.planDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.planDateEnd = this.msForm.planDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.planDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.rcdDateStart = this.msForm.rcdDateStart ? this.$msSystem.formatDate(new Date(this.msForm.rcdDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.rcdDateEnd = this.msForm.rcdDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.rcdDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.peDateStart = this.msForm.peDateStart ? this.$msSystem.formatDate(new Date(this.msForm.peDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.peDateEnd = this.msForm.peDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.peDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.searchForm = { ...this.msForm }
      if (this.ifFirst) {
        this.searchForm.interviewStateList = []
        this.msForm.interviewStateList = []
      }
      // return
      this.$msSystem.postJson(this.api + '/npe/getTdTjInterviewEmpList-1', { currentPage: this.currentPage, ...this.msForm }, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        // this.selectRow = null
        this.ifFirst = false
        data.tdTjInterviewEmpList.forEach(itm => {
          itm.idcTm = Tools.baseIdcDesensitization(itm.idc)
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.tdTjInterviewEmpList, data.tdTjInterviewEmpCount, clear)
        this.pageSize = data.pageSize
        this.total = data.tdTjInterviewEmpCount
        this.currentPeType = this.msForm.peTypeList
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.tdTjInterviewEmpList.find(e => e.rid === this.selectRow.rid)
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
      this.msForm.planDateStart = this.msForm.planDateStart ? this.$msSystem.formatDate(new Date(this.msForm.planDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.planDateEnd = this.msForm.planDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.planDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.rcdDateStart = this.msForm.rcdDateStart ? this.$msSystem.formatDate(new Date(this.msForm.rcdDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.rcdDateEnd = this.msForm.rcdDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.rcdDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.peDateStart = this.msForm.peDateStart ? this.$msSystem.formatDate(new Date(this.msForm.peDateStart).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm') : ''
      this.msForm.peDateEnd = this.msForm.peDateEnd ? this.$msSystem.formatDate(new Date(this.msForm.peDateEnd).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm') : ''
      this.$msSystem.postJson(this.api + '/npe/getTdTjInterviewEmpList-1', { ...this.msForm }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllSelectedTableList() {
      // const checkList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      // const bhkCodeList = checkList.map(item => item.bhkCode)
      let bhkCode = ''
      if (this.msForm.bhkCodeStart) {
        // bhkCodeList.push(this.msForm.bhkCodeStart)
        bhkCode = this.msForm.bhkCodeStart
      } else {
        bhkCode = this.msForm.bhkCodeEnd
        // bhkCodeList.push(this.msForm.bhkCodeEnd)
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.searchForm = { bhkCode }
      this.$msSystem.postJson(this.api + '/npe/getTdTjInterviewEmpList-1', { bhkCode, pageSize: 1000, currentPage: 1 }, true, true, this.searchAllSelectedTableListSuccess, this.error)
    },
    searchAllSelectedTableListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        data.tdTjInterviewEmpList.forEach(itm => {
          itm.idcTm = Tools.baseIdcDesensitization(itm.idc)
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.tdTjInterviewEmpList, data.tdTjInterviewEmpCount, true)
        this.pageSize = 1000
        this.total = data.tdTjInterviewEmpList.length
        this.currentPeType = this.msForm.peTypeList
        // if (JSON.stringify(this.selectRow) === 'null') return
        // const res = data.tdTjInterviewEmpList.find(e => e.rid === this.selectRow.rid)
        // if (!res) {
        //   this.selectRow = null
        // }
        // this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tdTjInterviewEmpList)
        //this.searchAllTableList()
        // this.getCheckDataList()
        // this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tdTjInterviewEmpList)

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
        data.tdTjInterviewEmpList.forEach(itm => {
          itm.idcTm = Tools.baseIdcDesensitization(itm.idc)
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tdTjInterviewEmpList)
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
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-container {
    display: flex;
    flex: 1;
    height: 0;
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
  /deep/ .el-calendar__body {
    padding: 0 !important;
  }
  /deep/ .el-calendar-table td.is-today {
    position: relative;
    border: 1px solid #0e28ff !important;
    border-radius: 7px;
    .today {
      position: absolute;
      top: 3px;
      right: 2px;
      display: block;
      width: 16px;
      height: 16px;
      font-size: 12px;
      color: #fff;
      text-align: center;
      background: #0e28ff;
      border-radius: 50%;
    }
  }
  /deep/ .el-calendar-table td.is-selected {
    background-color: #ffd479 !important;
    border: none !important;
  }
  /deep/ .el-calendar .el-calendar__header {
    display: none;
  }
  /deep/ .el-calendar-table {
    border-spacing: 6px;
    border-collapse: separate;
    .today {
      display: none;
    }
    td {
      border: 1px solid #ebeef5 !important;
      border-radius: 7px;
    }
    thead th {
      font-weight: bold !important;
    }
    .el-calendar-day {
      height: 45px !important;
      padding: 4px !important;
      p {
        font-size: 12px !important;
      }
      .bg1 {
        width: 19px;
        height: 22px;
        margin: 3px 0 0 9px;
        line-height: 22px;
        color: #fff;
        text-align: center;
        background: url('../../assets/images/img_numberBg.png') no-repeat;
      }
      .bg2 {
        width: 19px;
        height: 22px;
        margin: 3px 0 0 9px;
        line-height: 22px;
        color: #fff;
        text-align: center;
        background: url('../../assets/images/img_numberBg2.png') no-repeat;
      }
    }
  }
  .change-date {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px 0;
    background: #fff;
    border-bottom: 2px solid rgba(0, 0, 0, 0.06);
    span {
      color: rgba(0, 0, 0, 0.45);
      cursor: pointer;
      &.span2::before,
      &.span3::before {
        margin: 0 20px;
        font-size: 14px !important;
      }
    }
    div {
      padding-top: 3px;
      font-size: 14px;
      font-weight: bold;
      color: rgba(0, 0, 0, 0.85);
    }
  }
  .copyclipboard {
    margin-left: 10px;
    color: #2683eb;
    cursor: pointer;
  }
}
</style>
