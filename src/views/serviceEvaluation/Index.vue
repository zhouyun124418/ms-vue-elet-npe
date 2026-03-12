<template>
  <!-- 服务评价统计 -->
  <div class="static-condition-index">
    <div class="statis-condition-index-tool">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @cx="eventSearch" @dc="eventExport" @eventExit="eventExit"></action-index>
    </div>
    <div class="statis-condition-index-main">
      <div class="statis-condition-index-main-left">
        <ms-headline title="检索条件" slotLayout="right" v-if="ifPanelShow">
          <div class="statis-condition-index-main-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="statis-condition-index-main-left-search" v-show="ifPanelShow">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" label-width="70px" label-position="right" style="padding:8px 0">
            <el-form-item label="查询维度">
              <el-radio class="ms-radio" v-model="msForm.staticType" label="1">按现场环节</el-radio>
              <el-radio class="ms-radio" v-model="msForm.staticType" label="2">按医生</el-radio>
              <el-radio class="ms-radio" v-model="msForm.staticType" label="3">按体检记录</el-radio>
            </el-form-item>
            <el-form-item label="现场环节" v-if="msForm.staticType === '1'">
              <el-select class="ms-select" style="width:256px !important" v-model="msForm.deptNameList" placeholder="请选择" multiple filterable clearable popper-class="ms-select-popper">
                <el-option v-for="it in onSiteOpts" :key="it.myId" :label="it.label" :value="it.value"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="服务类型" v-if="msForm.staticType === '1'">
              <el-checkbox-group v-model="msForm.serviceType">
                <el-checkbox class="ms-checkbox" :label="1">体检服务</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">其他服务</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="体检日期">
              <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>

            <el-form-item label="医生姓名" v-if="msForm.staticType === '2'">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.doctorNameLike" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="体检编号" v-if="msForm.staticType === '3'">
              <el-input class="ms-input" v-model="msForm.bhkCode" placeholder="请输入" style="width:256px !important" clearable></el-input>
            </el-form-item>

            <el-form-item label="回访日期" v-if="msForm.staticType === '3'">
              <ms-date-range @eventDateChange="eventReturnChange" ref="returnDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
            </el-form-item>
            <el-form-item label="回访人" v-if="msForm.staticType === '3'">
              <el-select class="ms-select" v-model="msForm.visitUserUidList" placeholder="请选择" filterable clearable popper-class="ms-select-popper" multiple style="width:256px !important">
                <el-option v-for="it in returnUserOpts" :key="it.uid" :label="it.userName" :value="it.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="姓名" v-if="msForm.staticType === '3'">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="留言" v-if="msForm.staticType === '3'">
              <el-checkbox-group v-model="msForm.ifEval">
                <el-checkbox class="ms-checkbox" :label="1">有留言</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="0">无留言</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="评价分低于" v-if="msForm.staticType === '3'">
              <el-input class="ms-input" style="width: 235px !important;" v-model="msForm.lowerScore" @input="rateIpt" placeholder="请输入" clearable maxlength="5"></el-input>
              分
            </el-form-item>
            <el-form-item label="状态" v-if="msForm.staticType === '3'">
              <el-checkbox-group v-model="msForm.ifVisit">
                <el-checkbox class="ms-checkbox" :label="1">已回访</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="0">未回访</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item label="统计内容" v-if="msForm.staticType !== '3'">
              <el-radio class="ms-radio" v-model="msForm.groupType" label="2">按月</el-radio>
              <el-radio class="ms-radio" v-model="msForm.groupType" label="1">按年</el-radio>
            </el-form-item>
          </el-form>
          <div style="display:flex; align-items: center;justify-content: center;margin-bottom:10px">
            <el-button style="margin-top:0 !important;margin-left:0" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventSearch">检索</el-button>
          </div>
          <div class="chart-container" v-if="msForm.staticType !== '3'">
            <EvaluationChart :graphObj="graphData" />
            <EvaluationRanking :graphObj="graphData" />
          </div>
        </div>
        <!-- 展开查询条件 -->
        <div class="statis-condition-index-main-left-lefthide" v-show="!ifPanelShow">
          <div class="statis-condition-index-main-left-lefthide-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="statis-condition-index-main-left-lefthide-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <div class="statis-condition-index-main-right">
        <div class="statis-condition-index-main-right-table">
          <ms-headline title="检索结果" slotLayout="left">
            <el-checkbox v-if="msForm.staticType === '3'" class="ms-checkbox" style="margin-left:10px" v-model="selectcurrentpage" @change="eventChangePage">全选当前页</el-checkbox>
          </ms-headline>
          <div class="table-box">
            <el-table class="ms-table" ref="msTable" height="100%" :key="tableKey" style="width: 100%;" row-key="rid" :data="tableDataList" border stripe highlight-current-row @current-change="currentRowChange" @row-click="eventRowSingleClick">
              <template slot="empty">
                <empty-index style="margin-top:50px" :type="2"></empty-index>
              </template>
              <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column v-for="(header, index) in tableHeaderList" :sortable="header.sortable" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'mobileTel'">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'deptName'">
                    <div class="keshi-trend">
                      <el-tooltip :content="scope.row.keshi" placement="top-start" :disabled="false">
                        <span class="keshi-trend-text">{{ scope.row.deptName }}</span>
                      </el-tooltip>
                      <img src="@/assets/images/service_evaluation/ic_green.png" height="18" width="18" v-if="scope.row.tendency == '1'" />
                      <img src="@/assets/images/service_evaluation/ic_blue.png" height="18" width="18" v-if="scope.row.tendency == '3'" />
                      <img src="@/assets/images/service_evaluation/ic_red.png" height="18" width="18" v-if="scope.row.tendency == '2'" />
                    </div>
                  </template>
                  <template v-else-if="header.prop === 'mobileTel'">
                    <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false">
                      <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                    </el-tooltip>
                    <span v-if="scope.row.mobileTel" class="copyclipboard" @click="copyMobileTel($msSm.sm4JsDecrypt(scope.row.mobileTel))">复制</span>
                  </template>
                  <template v-else-if="header.prop === 'ifVisit'">
                    <div>{{ scope.row.ifVisit ? '已回访' : '未回访' }}</div>
                  </template>
                  <template v-else>
                    <div v-if="scope.row[header.prop]" style="width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
                  </template>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <el-pagination v-if="msForm.staticType === '3'" class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size="Number(pageSize) || 30" :current-page.sync="msForm.currentPage" :total="total" :key="pageIndex">
            <span>查询到 {{ total }} 条记录&nbsp;&nbsp;&nbsp; 每页条数&nbsp;&nbsp;&nbsp;</span>
            <el-input style="width:40px !important;" class="ms-input" v-model="pageSize" placeholder="" @blur="handleSizeChange" @input="pagesizeInput" maxlength="3"></el-input>
          </el-pagination>
        </div>
        <div class="statis-condition-index-main-right-detail" v-show="msForm.staticType === '3' && selectRow && selectRow.rid" :class="{ _show: ifPanelRightShow }">
          <ms-headline title="详细信息" v-if="ifPanelRightShow">
            <div class="statis-condition-index-main-left-btnbox" @click="ifPanelRightShow = false">
              <i :class="ifShowRightIcon" />
            </div>
          </ms-headline>
          <div class="content" v-if="ifPanelRightShow">
            <div class="aside">
              <ms-tab-two leftContent="评价详情" rightContent="回访情况" @eventActive="eventActive" :active="activeIndex"></ms-tab-two>
              <div style="flex:1;height:0;background: #fff;">
                <div v-if="activeIndex == 0">
                  <div class="evaluation-body-step-title">
                    各个环节评价情况
                  </div>
                  <ms-scrollbar-y style="width: 100%; height: 400px;">
                    <div class="evaluation-body-step-list-index" v-for="item in selectRow.serviceEvaList" :key="item.myId">
                      <div class="step-top">
                        <div class="step-top-left">
                          <el-avatar v-if="item.doctorAvatar" :size="46" :src="getAvatar(item)"></el-avatar>
                          <img v-if="!item.doctorAvatar" src="@/assets/images/service_evaluation/doctor.png" height="46" width="46" />
                          <div class="keshi-box">
                            <span class="txt1">{{ item.doctor }}</span>
                            <span class="txt2">{{ item.deptName }}</span>
                          </div>
                        </div>
                        <div class="step-top-right">
                          <span class="rateNum">{{ Number(item.score).toFixed(1) }}</span>
                        </div>
                      </div>
                      <div class="step-bottom">
                        <span class="txt">服务评价</span>
                        <el-rate v-model="item.score" :allow-half="true" disabled></el-rate>
                      </div>
                    </div>
                  </ms-scrollbar-y>
                  <div class="evaluation-body-other-title">
                    其他服务评价情况
                  </div>
                  <ms-scrollbar-y style="width: 100%; height: 230px;">
                    <div class="evaluation-body-other-list-index" v-for="item in selectRow.otherServiceEvaList" :key="item.myId">
                      <div class="serve-box">
                        <span class="txt">{{ item.deptName }}</span>
                      </div>
                      <div class="rate-box">
                        <el-rate v-model="item.score" :allow-half="true" disabled></el-rate>
                        <span class="rateNum">{{ Number(item.score).toFixed(1) }}</span>
                      </div>
                    </div>
                    <div class="evaluation-body-other-list-desc">
                      <el-input class="ms-textarea" maxlength="150" :autosize="{ minRows: 5 }" style="width: 100%!important;" type="textarea" v-model="selectRow.evalContent" placeholder="" disabled></el-input>
                    </div>
                  </ms-scrollbar-y>
                </div>
                <div v-if="activeIndex == 1" style=" position: relative;height: 100%;">
                  <ms-scrollbar-y style="width: 100%; height: 650px;">
                    <el-form class="ms-form formstyle" key="returnForm" :rules="rules" ref="returnFormRef" :model="returnForm" label-width="70px" label-position="right" style="padding: 10px 12px">
                      <el-row>
                        <el-col :span="10">
                          <el-form-item label="回访人：" prop="visitUserUid">
                            <el-select class="ms-select" v-model="returnForm.visitUserUid" :disabled="!canEditReturn" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
                              <el-option v-for="it in returnUserOpts" :key="it.uid" :label="it.userName" :value="it.uid"></el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col :span="14">
                          <el-form-item label="回访时间：" label-width="80px" prop="visitDate" style="width: 100%;">
                            <el-date-picker class="ms-date-picker" v-model="returnForm.visitDate" :disabled="!canEditReturn" type="date" placeholder="选择日期时间" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="pickerOptions" style="width: 100%!important"></el-date-picker>
                          </el-form-item>
                        </el-col>
                      </el-row>
                      <el-form-item label="回访记录：" style="width: 100%;">
                        <el-input class="ms-textarea" v-model="returnForm.visitContent" :disabled="!canEditReturn" maxlength="500" :autosize="{ minRows: 10, maxRows: 20 }" style="width: 100%!important;" type="textarea" show-word-limit placeholder="请输入"></el-input>
                      </el-form-item>
                    </el-form>
                  </ms-scrollbar-y>
                  <div class="return-btns">
                    <el-button v-if="selectRow.ifVisit && !canEditReturn" @click="editReturnFormFn" class="ms-button ms-button-secondary-28">修改</el-button>
                    <el-button v-if="canEditReturn" @click="cancelEditFormFn" class="ms-button ms-button-secondary-28">取消</el-button>
                    <el-button v-if="canEditReturn" class="ms-button ms-button-primary-28" type="primary" @click="saveReturnForm">保存</el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 详细信息 -->
          <div class="statis-condition-index-main-left-lefthide" v-show="!ifPanelRightShow">
            <div class="statis-condition-index-main-left-lefthide-btnbox" @click="ifPanelRightShow = true">
              <i :class="ifShowRightIcon" />
            </div>
            <div class="statis-condition-index-main-left-lefthide-textbox">
              详细信息
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import EvaluationChart from './EvaluationChart.vue'
import EvaluationRanking from './EvaluationRanking.vue'

export default {
  name: 'ServiceEvaluation',
  components: {
    EvaluationChart,
    EvaluationRanking
  },
  data() {
    return {
      onSiteOpts: [], // 现场环节opts
      menuCode: '03552f94e2006432',
      pageIndex: 0,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: true }
      ],
      tools: Tools,
      msForm: {
        staticType: '1',
        deptNameList: [],
        serviceType: [1],
        peDateStart: '',
        peDateEnd: '',
        groupType: '2', //  1：按年 ; 2：按月；
        doctorNameLike: '',
        bhkCode: '',
        visitDateStart: '',
        visitDateEnd: '',
        visitUserUidList: [],
        personNameLike: '',
        ifEval: [1, 0],
        lowerScore: '',
        ifVisit: [0],
        currentPage: 1
      },
      total: 0,
      pageSize: 30,
      // 列选项数组
      tableHeaderList: [{ prop: 'deptName', label: '现场环节', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true }],
      // 行数组
      tableDataList: [],
      selectRow: {
        serviceEvaList: [],
        otherServiceEvaList: []
      }, //选中的行
      ifPanelShow: true,
      ifPanelRightShow: true,
      activeIndex: 0,
      returnForm: {
        visitUserUid: '',
        visitDate: '',
        visitContent: ''
      },
      rules: {
        visitUserUid: [{ required: true, message: '请选择回访人', trigger: 'change' }],
        visitDate: [{ required: true, message: '请选择回访时间', trigger: 'change' }]
      },
      pickerOptions: {
        disabledDate: time => {
          return time.getTime() > Date.now()
        }
      },
      returnUserOpts: [], // 回访人下拉框选项
      canEditReturn: false, // 是否能编辑回访信息
      graphData: {}, // 按现场环节，按医生图表数据
      selectcurrentpage: false,
      selectedDataList: [] // 选中的数据列表
    }
  },
  computed: {
    getAvatar() {
      return item => {
        let avatarUrl = ''
        avatarUrl = this.file + item.doctorAvatar
        return avatarUrl
      }
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    ifShowRightIcon() {
      return this.ifPanelRightShow ? 'iconfont icon_fr-DoubleRight-L' : 'iconfont icon_fr-DoubleLeft-L'
    }
  },
  watch: {
    selectRow: {
      handler(obj) {
        this.returnForm = {
          visitUserUid: obj?.visitUserUid || '',
          visitDate: obj?.visitDate || '',
          visitContent: obj?.visitContent || ''
        }
        this.canEditReturn = !obj?.ifVisit ? true : false
        this.$nextTick(() => {
          this.$refs.returnFormRef && this.$refs.returnFormRef.clearValidate()
        })
      },
      deep: true
    },
    'msForm.staticType': {
      handler(val) {
        // 按体检记录查询，跨度默认最近一周
        if (val === '3') {
          this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 7, 'days')
          this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
          this.msForm.visitDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 7, 'days')
          this.msForm.visitDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
          this.$nextTick(() => {
            this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
            this.$refs.returnDateRange && this.$refs.returnDateRange.setDate(this.msForm.visitDateStart, this.msForm.visitDateEnd)
          })
          this.eventSearch()
        } else {
          // 按现场环节，医生查询
          switch (this.msForm.groupType) {
            // 按年统计默认跨度3年
            case '1':
              this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 3, 'years')
              this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
              this.$nextTick(() => {
                this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
              })
              break
            // 按月统计默认跨度12个月
            case '2':
              this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 12, 'months')
              this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
              this.$nextTick(() => {
                this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
              })
              break

            default:
              break
          }
          this.eventSearch()
        }
      },
      deep: true
    },
    'msForm.groupType': {
      handler(val) {
        // 按年
        if (val === '1') {
          this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 3, 'years')
          this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
          this.$nextTick(() => {
            this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
          })
        } else {
          // 按月
          this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 12, 'months')
          this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
          this.$nextTick(() => {
            this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
          })
        }
      },
      deep: true
    },
    selectedDataList: {
      handler(val) {
        if (val && val.length > 0) {
          this.layoutActionList.forEach(item => {
            if (item.name === 'dc') {
              item.disabled = false
            }
          })
        } else {
          this.layoutActionList.forEach(item => {
            if (item.name === 'dc') {
              item.disabled = true
            }
          })
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    this.getEvaluateTypeList()
    this.getReturnUserList()
  },
  mounted() {
    this.msForm.peDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 12, 'months')
    this.msForm.peDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
    this.msForm.visitDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 7, 'days')
    this.msForm.visitDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    this.$refs.returnDateRange && this.$refs.returnDateRange.setDate(this.msForm.visitDateStart, this.msForm.visitDateEnd)
    this.eventSearch()
  },
  methods: {
    eventChangePage() {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, false)
      this.getCheckDataList()
      if (this.selectcurrentpage) {
        this.searchAllTableList()
      }
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      if (checkType == '2') {
        this.searchAllTableList()
      } else if (checkType == '0') {
        if (this.msForm.staticType === '3') {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)
          this.getCheckDataList()
        } else {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.tableDataList.length, this.tableDataList, checkType)
          this.getCheckDataList()
        }
      }
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    //获取选中的项
    getCheckDataList() {
      this.selectedDataList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      if (this.msForm.staticType !== '3') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, this.tableDataList || [])
        this.getCheckDataList()
      } else {
        this.$store.commit('ROUTER_LOADING', true)
        const params = {
          staticType: this.msForm.staticType,
          peDateStart: this.msForm.peDateStart,
          peDateEnd: this.msForm.peDateEnd,
          bhkCode: this.msForm.bhkCode,
          visitDateStart: this.msForm.visitDateStart,
          visitDateEnd: this.msForm.visitDateEnd,
          visitUserUidList: this.msForm.visitUserUidList,
          personNameLike: this.msForm.personNameLike,
          ifEval: this.msForm.ifEval && this.msForm.ifEval.length === 1 ? this.msForm.ifEval[0] : null,
          lowerScore: this.msForm.lowerScore,
          ifVisit: this.msForm.ifVisit && this.msForm.ifVisit.length === 1 ? this.msForm.ifVisit[0] : null,
          pageSize: Number(this.pageSize) || 30
        }
        if (this.selectcurrentpage) {
          params.currentPage = this.msForm.currentPage
        }
        const apiUrl = '/npe/getTjServiceMainList-1'
        this.$msSystem.postJson(this.api + apiUrl, params, true, true, this.searchAllTableListSuccess, err => {
          console.error(err)
          this.$store.commit('ROUTER_LOADING', false)
        })
      }
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, data.serviceEvaList || [])
        this.getCheckDataList()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 现场环节opts
    getEvaluateTypeList() {
      this.$msSystem.get(this.api + '/npe/getEvaluateTypeList-1', {}, true, true, res => {
        if (res && res.type === '00' && res.resultList && res.resultList.length > 0) {
          this.onSiteOpts =
            res.resultList.map(d => {
              return {
                myId: this.$msSystem.uuid(),
                label: d.value,
                value: d.key
              }
            }) || []
        }
      })
    },
    // 修改回访form
    editReturnFormFn() {
      this.canEditReturn = !this.canEditReturn
    },
    // 取消编辑回访form
    cancelEditFormFn() {
      if (this.selectRow.ifVisit) {
        this.canEditReturn = !this.canEditReturn
        this.returnForm = {
          visitUserUid: this.selectRow.visitUserUid || '',
          visitDate: this.selectRow.visitDate || '',
          visitContent: this.selectRow.visitContent || ''
        }
      } else {
        this.returnForm = {
          visitUserUid: this.selectRow.visitUserUid || '',
          visitDate: this.selectRow.visitDate || '',
          visitContent: this.selectRow.visitContent || ''
        }
      }
    },
    // 保存回访详情
    saveReturnForm() {
      this.$refs.returnFormRef.validate(valid => {
        if (!valid) return
        const visitUser = this.returnUserOpts.find(it => it.uid === this.returnForm.visitUserUid)?.userName || ''
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyTjServiceMain-1',
          {
            rid: this.selectRow.rid,
            ...this.returnForm,
            visitUser
          },
          true,
          true,
          res => {
            if (res && res.type === '00') {
              this.$msSystem.message('回访情况保存成功', 'success')
              this.eventSearch(false)
              this.$nextTick(() => {
                this.$refs.returnFormRef && this.$refs.returnFormRef.clearValidate()
              })
            }
          }
        )
      })
    },
    // 获取回访人列表
    getReturnUserList() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: this.menuCode }, true, true, res => {
        if (res && res.type === '00' && res.userInfoList && res.userInfoList.length > 0) {
          this.returnUserOpts = res.userInfoList || []
          this.returnForm.visitUserUid = this.users?.uid || ''
        }
      })
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.msForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    // 回访日期选择
    eventReturnChange() {
      this.msForm.visitDateStart = this.$refs.returnDateRange.getDateStart()
      this.msForm.visitDateEnd = this.$refs.returnDateRange.getDateEnd()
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
    eventExport() {
      if (this.msForm.staticType !== '3') {
        const exportarr = []
        const headarr = []
        const headarrprop = []
        this.tableHeaderList.forEach(obj => {
          headarr.push(obj.label)
          headarrprop.push(obj.prop)
        })
        exportarr.push(headarr)
        const selectArr = this.tableDataList.filter(it => it.checked) || []
        if (selectArr.length === 0) return this.$msSystem.message('请先选择要导出的数据', 'warning')
        selectArr.map(obj => {
          const arr = []
          headarrprop.forEach(item => {
            if (obj[item] == null || obj[item] == undefined) {
              arr.push('无')
            } else {
              arr.push(obj[item])
            }
          })
          exportarr.push(arr)
        })
        const tit = {
          '1': '按现场环节',
          '2': '按医生'
        }[this.msForm.staticType]
        this.$msSystem.excelAoaTo(`服务评价统计_${tit}${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportarr, [], [], true, 0, 0)
      } else {
        this.$store.commit('ROUTER_LOADING', true)
        const params = {
          staticType: this.msForm.staticType,
          peDateStart: this.msForm.peDateStart,
          peDateEnd: this.msForm.peDateEnd,
          bhkCode: this.msForm.bhkCode,
          visitDateStart: this.msForm.visitDateStart,
          visitDateEnd: this.msForm.visitDateEnd,
          visitUserUidList: this.msForm.visitUserUidList,
          personNameLike: this.msForm.personNameLike,
          ifEval: this.msForm.ifEval && this.msForm.ifEval.length === 1 ? this.msForm.ifEval[0] : null,
          lowerScore: this.msForm.lowerScore,
          ifVisit: this.msForm.ifVisit && this.msForm.ifVisit.length === 1 ? this.msForm.ifVisit[0] : null,
          ridList: this.selectedDataList.map(it => it.rid)
        }
        this.$msSystem.postJson(
          this.api + '/npe/generateServiceEvaStaticBhkExportUid-1',
          params,
          true,
          true,
          data => {
            if (data.type == '00' && data.uid) {
              const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
              this.downloadXlsxFile(this.api + '/npe/getServiceEvaStaticBhkExportExcel-0?uid=' + data.uid, `服务评价统计_按体检记录${time}.xlsx`)
            } else {
              this.$msSystem.message(data.mess || '生成导出UUID失败', 'error')
              this.$store.commit('ROUTER_LOADING', false)
            }
          },
          this.error
        )
      }
    },
    eventActive(index) {
      this.activeIndex = index
    },
    eventRowSingleClick(row) {
      this.selectRow = row
    },
    rateIpt(v) {
      // 获取输入框的值
      let value = v
      // 使用正则表达式匹配正整数
      value = value.replace(/[^\d.]|\.(?=.*\.)/g, '') // 保留数字和第一个小数点
      // 更新输入框的值
      this.msForm.lowerScore = value
    },
    pagesizeInput(v) {
      // 获取输入框的值
      let value = v
      // 使用正则表达式匹配正整数
      value = value.replace(/[^\d]/g, '') // 只保留数字
      // 更新输入框的值
      this.pageSize = value
    },
    handleSizeChange() {
      if (this.pageSize == 0 || this.pageSize == '') {
        this.pageSize = 30
      }
      if (this.selectcurrentpage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
        this.getCheckDataList()
      }
      this.selectcurrentpage = false
      this.eventSearch()
    },

    copyMobileTel(mobileTel) {
      this.$msSystem.copy(mobileTel)
    },
    // 查询列表
    eventSearch(clear = true) {
      this.$store.commit('ROUTER_LOADING', true)
      this.tableDataList = []
      if (this.msForm.staticType === '3') {
        this.tableHeaderList = [
          { prop: 'bhkCode', label: '体检编号', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
          { prop: 'personName', label: '姓名', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
          { prop: 'mobileTel', label: '联系电话', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
          { prop: 'mainAvgScore', label: '流程平均分', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
          { prop: 'otherAvgScore', label: '其他服务平均分', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
          { prop: 'ifVisit', label: '回访状态', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
          { prop: 'evalContent', label: '意见与建议', minWidth: '250', headerAlign: 'center', align: 'left', resizable: true }
        ]
        this.selectRow = {
          serviceEvaList: [],
          otherServiceEvaList: []
        }
        this.returnForm = {
          visitUserUid: this.users?.uid || '',
          visitDate: '',
          visitContent: ''
        }
        this.$nextTick(() => {
          this.$refs.returnFormRef && this.$refs.returnFormRef.clearValidate()
        })
      } else {
        this.tableHeaderList = [{ prop: 'deptName', label: '现场环节', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true }]
      }
      if (clear && this.msForm.staticType === '3') {
        this.msForm.currentPage = 1
      }
      const params1 = {
        staticType: this.msForm.staticType,
        peDateStart: this.msForm.peDateStart,
        peDateEnd: this.msForm.peDateEnd,
        groupType: this.msForm.groupType,
        deptNameList: this.msForm.deptNameList,
        serviceType: this.msForm.serviceType && this.msForm.serviceType.length === 1 ? this.msForm.serviceType[0] : null
      }
      const params2 = {
        staticType: this.msForm.staticType,
        peDateStart: this.msForm.peDateStart,
        peDateEnd: this.msForm.peDateEnd,
        groupType: this.msForm.groupType,
        doctorNameLike: this.msForm.doctorNameLike
      }
      const params3 = {
        staticType: this.msForm.staticType,
        peDateStart: this.msForm.peDateStart,
        peDateEnd: this.msForm.peDateEnd,
        bhkCode: this.msForm.bhkCode,
        visitDateStart: this.msForm.visitDateStart,
        visitDateEnd: this.msForm.visitDateEnd,
        visitUserUidList: this.msForm.visitUserUidList,
        personNameLike: this.msForm.personNameLike,
        ifEval: this.msForm.ifEval && this.msForm.ifEval.length === 1 ? this.msForm.ifEval[0] : null,
        lowerScore: this.msForm.lowerScore,
        ifVisit: this.msForm.ifVisit && this.msForm.ifVisit.length === 1 ? this.msForm.ifVisit[0] : null,
        currentPage: this.msForm.currentPage,
        pageSize: Number(this.pageSize) || 30
      }
      const apiUrl = this.msForm.staticType !== '3' ? '/npe/getServiceEvaStaticList-1' : '/npe/getTjServiceMainList-1'
      this.$msSystem.postJson(
        this.api + apiUrl,
        { '1': params1, '2': params2, '3': params3 }[this.msForm.staticType],
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type != '00') return this.$msSystem.message(res.mess || '系统异常', 'error')
          if (this.msForm.staticType !== '3') {
            this.graphData = res.graphData || {}
          }
          if (res.segmentedHeadData && res.segmentedHeadData.length > 0) {
            const headerList = []
            res.segmentedHeadData.map(item => {
              headerList.push({
                prop: item,
                label: item,
                width: '150',
                minWidth: '250',
                headerAlign: 'center',
                align: 'left',
                resizable: true,
                sortable: true
              })
            })
            switch (this.msForm.staticType) {
              case '1':
                this.tableHeaderList = [{ prop: 'deptName', label: '现场环节', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }, ...headerList]
                break
              case '2':
                this.tableHeaderList = [{ prop: 'doctor', label: '医生姓名', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true }, { prop: 'deptName', label: '现场环节', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }, ...headerList]
                break
              default:
                break
            }
          }
          if (res.serviceEvaSegmentedStatisticsList && res.serviceEvaSegmentedStatisticsList.length > 0) {
            const dataArr = []
            res.serviceEvaSegmentedStatisticsList.map(item => {
              const rowObj = {
                deptName: item.deptName,
                doctor: item.doctor || '',
                tendency: item.tendency,
                rid: this.$msSystem.uuid() // 按现场环节、医生、没有rid，前端构造唯一键，避免checkbox报错
              }
              if (item.segmentedStatisticsList && item.segmentedStatisticsList.length > 0) {
                item.segmentedStatisticsList.map(segItem => {
                  rowObj[segItem.dateSegmentedDesc] = segItem.scoreStr
                })
              }
              dataArr.push(rowObj)
            })
            this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, dataArr, dataArr.length, clear)
          }
          if (res.serviceEvaList && res.serviceEvaList.length > 0) {
            this.total = res.serviceEvaCount || 0
            this.tableHeaderList = [
              { prop: 'bhkCode', label: '体检编号', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
              { prop: 'personName', label: '姓名', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'mobileTel', label: '联系电话', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'mainAvgScore', label: '流程平均分', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
              { prop: 'otherAvgScore', label: '其他服务平均分', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: true },
              { prop: 'ifVisit', label: '回访状态', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
              { prop: 'evalContent', label: '意见与建议', minWidth: '250', headerAlign: 'center', align: 'left', resizable: true }
            ]
            const { serviceEvaList } = res
            serviceEvaList.forEach(d => {
              if (d.serviceEvaList && d.serviceEvaList.length) {
                d.serviceEvaList.forEach(item => {
                  item.score = item.score ? Number(item.score) : '0.0'
                })
              }
              if (d.otherServiceEvaList && d.otherServiceEvaList.length) {
                d.otherServiceEvaList.forEach(item => {
                  item.score = item.score ? Number(item.score) : '0.0'
                })
              }
            })
            const newServiceEvaList = JSON.parse(JSON.stringify(serviceEvaList)) || []
            this.$nextTick(() => {
              this.$refs.msTable.setCurrentRow(this.tableDataList[0])
            })
            this.selectRow = this.tableDataList[0]?.serviceEvaList
              ? this.tableDataList[0]
              : {
                  serviceEvaList: [],
                  otherServiceEvaList: []
                }
            this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, newServiceEvaList, res.serviceEvaCount, clear)
          } else {
            this.total = 0
            this.$nextTick(() => {
              this.$refs.msTable.setCurrentRow({})
              this.returnForm = {
                visitUserUid: this.users?.uid || '',
                visitDate: '',
                visitContent: ''
              }
            })
          }
        },
        err => {
          console.error(err)
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch(false)
    },
    currentRowChange(row) {
      this.selectRow = row
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.static-condition-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .statis-condition-index-main {
    display: flex;
    flex: 1;
    height: 0;
    &-left {
      display: flex;
      flex-direction: column;
      height: 100%;
      &-search {
        width: 344px;
        height: 100%;
        overflow: auto;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
        .chart-container {
          padding: 0 12px;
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
    &-right {
      display: flex;
      flex: 1;
      width: 0;
      height: 100%;
      &-table {
        display: flex;
        flex: 1;
        flex-direction: column;
        width: 0;
        height: 100%;
        border-left: 1px solid #d1d6df;
        .tip-info {
          font-size: 12px;
        }
        .table-box {
          flex: 1;
          width: 100%;
          height: 0;
          /deep/ .el-table__body tr:last-child td {
            // border-bottom: 1px solid #d1d6df !important;
          }
          /deep/.el-table__body {
            overflow: hidden !important;
          }
        }
        .page-box {
          display: flex;
          justify-content: center;
          border-top: 1px solid #d1d6df;
        }
        .keshi-trend {
          display: flex;
          align-items: center;
          &-text {
            margin-right: 10px;
          }
        }
      }
      &-detail {
        display: flex;
        flex-direction: column;
        height: 100%;
        border-left: 1px solid #c6cfde;
        .content {
          flex: 1;
          height: 0;
          .aside {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100%;
            border-right: 1px solid #c6cfde;
            // 回访情况
            .evaluation-body-step-title,
            .evaluation-body-other-title {
              padding: 5px 12px;
              font-family: 'PingFang SC', 'PingFang SC-Semibold';
              font-size: 16px;
              font-weight: 600;
              color: #4a4a4a;
              border-bottom: 1px solid #ecf0f5;
            }
            .evaluation-body-step-list-index {
              padding: 10px 12px;
              border-bottom: 1px dashed #ecf0f5;
              &:last-child {
                border-bottom: none;
              }
              .step-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                .step-top-left {
                  display: flex;
                  .keshi-box {
                    display: flex;
                    flex-direction: column;
                    margin-left: 10px;
                    .txt1 {
                      margin-bottom: 5px;
                      font-size: 16px;
                      font-weight: 600;
                      color: #4a4a4a;
                    }
                    .txt2 {
                      font-size: 14px;
                      color: #666;
                    }
                  }
                }
                .step-top-right {
                  .rateNum {
                    font-size: 18px;
                    font-weight: 500;
                    color: #ff8327;
                  }
                }
              }
              .step-bottom {
                display: flex;
                align-items: center;
                margin-top: 5px;
                .txt {
                  margin-right: 15px;
                  font-size: 14px;
                  color: #666;
                }
              }
            }
            .evaluation-body-other-title {
              border-top: 1px solid #ecf0f5;
            }
            .evaluation-body-other-list-index {
              display: flex;
              align-items: center;
              padding: 10px 12px;
              border-bottom: 1px dashed #ecf0f5;
              &:last-child {
                border-bottom: none;
              }
              .serve-box {
                margin-right: 15px;
                .txt {
                  font-size: 14px;
                  color: #666;
                }
              }
              .rate-box {
                display: flex;
                flex: 1;
                align-items: center;
                justify-content: space-between;
                .rateNum {
                  margin-left: 10px;
                  font-size: 18px;
                  font-weight: 500;
                  color: #ff8327;
                }
              }
            }
            .evaluation-body-other-list-desc {
              padding: 10px 12px;
            }
            // 评价详情
            .return-btns {
              position: absolute;
              bottom: 0;
              left: 0;
              width: 100%;
              padding: 12px 0;
              text-align: center;
              border-top: 1px solid #ecf0f5;
            }
            /deep/ .ms-select {
              width: 100px !important;
            }
          }
          .wrap {
            box-sizing: border-box;
            flex: 1;
            width: 0;
            height: 100%;
            padding-top: 20px;
            background: rgba(242, 247, 249, 1);
          }
        }
        &._show {
          width: 440px;
        }
      }
    }
  }
  .ms-button.ms-button-text-icon-28 {
    width: 307px;
    margin-top: 16px;
  }
}
.copyclipboard {
  margin-left: 10px;
  color: #2683eb;
  cursor: pointer;
}
.history-inspe-record-index-content-img {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin: 0 5px -2px;
  background-size: 100% 100% !important;
}
</style>
