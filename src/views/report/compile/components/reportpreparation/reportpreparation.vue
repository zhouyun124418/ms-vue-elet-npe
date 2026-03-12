<template>
  <!-- 报告编制 -->
  <div class="reportpreparation-index">
    <el-form class="ms-form" ref="msForm" label-position="left" :model="msform" :rules="rules" :inline="true">
      <ms-subtitle title="基本情况"></ms-subtitle>
      <div class="reportpreparation-index-container">
        <div class="basicinformation">
          <div style="display:flex;flex:1;">
            <el-form-item label="报告编号" prop="reportCode">
              <el-input class="ms-input" v-model="msform.reportCode" disabled></el-input>
            </el-form-item>
            <div class="date" style="flex:1;">
              <el-form-item label="体检日期" style="width:100%!important">
                <div style="display:flex;width:100%;">
                  <div style="flex:1;margin-right:13px;">
                    <el-tooltip :content="msform.peDateStart" placement="top-start" :disabled="msform.peDateStart == ''">
                      <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msform.peDateStart" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" disabled style="width:100%!important;"></el-date-picker>
                    </el-tooltip>
                  </div>
                  <div style="flex:1;">
                    <el-tooltip :content="msform.peDateEnd" placement="top-start" :disabled="msform.peDateEnd == ''">
                      <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msform.peDateEnd" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" disabled style="width:100%!important;"></el-date-picker>
                    </el-tooltip>
                  </div>
                </div>
              </el-form-item>
            </div>
          </div>
          <div style="flex:1;">
            <el-form-item label="检查地点" style="width:100%!important;padding-left:17px;" prop="insUnitAddr">
              <el-input class="ms-input report-compile-components-style" style="width: 100%!important;" v-model="msform.insUnitAddr" clearable></el-input>
            </el-form-item>
          </div>
        </div>
        <div style="display:flex;">
          <div style="flex:1;">
            <el-form-item label="受检单位" style="width:100%!important;" prop="accUnitName">
              <el-tooltip :content="msform.accUnitName" placement="top-start" :disabled="false">
                <el-input ref="accunitnameref" class="ms-input report-compile-components-style" style="width: 100%!important;overflow:hidden; text-overflow:ellipsis; white-space:nowrap" v-model="msform.accUnitName" disabled></el-input>
              </el-tooltip>
            </el-form-item>
          </div>
          <div style="flex:1;">
            <el-form-item label="委托单位" style="width:100%!important;padding-left:17px;" prop="entUnitName">
              <el-tooltip :content="msform.entUnitName" placement="top-start" :disabled="false">
                <el-input class="ms-input report-compile-components-style" style="width: 100%!important;" v-model="msform.entUnitName" clearable></el-input>
              </el-tooltip>
            </el-form-item>
          </div>
        </div>
        <div style="display:flex;">
          <div style="flex:1;">
            <el-form-item label="检查机构" style="width:100%!important;" prop="insUnitName">
              <el-input class="ms-input report-compile-components-style" style="width: 100%!important;" v-model="msform.insUnitName" disabled></el-input>
            </el-form-item>
          </div>
          <div style="flex:1;">
            <el-form-item label="统计单位" style="width:100%!important;padding-left:17px;" prop="staUnitName">
              <el-input class="ms-input report-compile-components-style" style="width: 100%!important;" v-model="msform.staUnitName" clearable></el-input>
            </el-form-item>
          </div>
        </div>
        <div class="textarea" style="display:flex;">
          <div style="flex:1;">
            <el-form-item label="职业病诊断标准" style="width:100%!important;">
              <el-input class="ms-textarea" style="width:100%!important;white-space: pre-line;" type="textarea" :rows="rows" v-model="msform.stndnam"></el-input>
            </el-form-item>
          </div>
          <div style="flex:1;">
            <span style="padding-left:17px;">
              检查及评价依据
            </span>
            <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Edit-F" style="margin-top:-2px;margin-bottom:2px;" @click="opendialog">
              选择
            </el-button>
            <el-form-item label="" style="width:100%!important;padding-left:17px;" prop="insEvalBas">
              <el-input class="ms-textarea" style="width:100%!important;" type="textarea" :rows="rows" v-model="msform.insEvalBas" :validate-event="false"></el-input>
            </el-form-item>
          </div>
        </div>
      </div>
      <div class="boxstyle">
        <ms-subtitle class="subtitlestyle" title="一览表配置" slotLayout="left">
          <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-AddLine-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="addOrderRule">
            人员一览表排序
          </el-button>
          <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-AddLine-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="addReInspection">
            复检一览表配置
          </el-button>
          <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-AddLine-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="addMiss">
            缺项一览表配置
          </el-button>
          <!-- <el-button v-if="msform.empSort" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Deireadh-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="ClearOrderRule">
            清空
          </el-button> -->
        </ms-subtitle>
      </div>
      <div style="padding: 15px 0 0 20px;">
        <p>{{ msform.empSort ? '人员一览表排序规则 【' + currentOrder + '】' : '人员一览表排序规则：暂无规则' }}</p>
        <p>{{ reInspectionRule }}</p>
        <p>{{ missRule }}</p>
      </div>
      <!-- 人员一览表配置  -->
      <AddRule ref="addRule" @getData="getRule"></AddRule>
      <!-- 复检人员配置 -->
      <AddReInspectionSetting ref="addReInspectionSetting" @getData="getReInspectionSetting"></AddReInspectionSetting>
      <AddMissSetting ref="addMissSetting" @getData="getMissSetting"></AddMissSetting>

      <!-- 委托体检类别及人次 -->
      <div class="boxstyle">
        <ms-subtitle class="subtitlestyle" title="委托体检类别及人次"></ms-subtitle>
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="reportCatTimes" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderList1, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList1" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderList1, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort>
      </div>

      <!-- 危害因素接触情况 -->
      <div class="boxstyle">
        <ms-subtitle class="subtitlestyle" title="危害因素接触情况"></ms-subtitle>
        <div v-if="msform.peType === 3">
          <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="reportExpoHazardsList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef4], tableHeaderList4, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef4] && $refs[tableSortRef4].eventShowTh(event)">
            <el-table-column v-for="(header, index) in tableHeaderList4" :key="tableKey4 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.child">
                <el-table-column v-for="(header1, index1) in header.child" :key="tableKey4 + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <template>{{ getpeoNum(header1.prop == 'persontime' ? 1 : 2, scope, header.label) }}</template>
                  </template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef4" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef4], tableHeaderList4, () => (tableKey4 = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <div v-if="msform.peType === 4">
          <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="reportExpoHazardsList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef5], tableHeaderList5, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef5] && $refs[tableSortRef5].eventShowTh(event)">
            <el-table-column v-for="(header, index) in tableHeaderList5" :key="tableKey5 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.child">
                <el-table-column v-for="(header1, index1) in header.child" :key="tableKey5 + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <template>{{ getpeoNum(header1.prop == 'persontime' ? 1 : 2, scope, header.label) }}</template>
                  </template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <!-- <ms-table-sort :ref="tableSortRef5" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef5], tableHeaderList5, () => (tableKey5 = $msSystem.uuid()))"></ms-table-sort> -->
        </div>
      </div>

      <!-- 危害因素独立统计项 -->
      <div v-if="msform.peType === 3" class="boxstyle">
        <ms-subtitle class="subtitlestyle" title="危害因素独立统计项">
          <div style="cursor:pointer;">
            <i class="iconfont icon_fr-DoubleUp-L" style="color:rgba(118, 133, 159, 1);" @click="isShowStatistical" v-show="!showstatistical"></i>
            <i class="iconfont icon_fr-DoubleDown-L" style="color:rgba(118, 133, 159, 1);" @click="isShowStatistical" v-show="showstatistical"></i>
          </div>
        </ms-subtitle>
      </div>
      <div class="transfer" v-show="showstatistical" style="width:100%;">
        <Transfer ref="transfer" @reportList="reportList" />
      </div>

      <!-- 体检结果总述 -->
      <div class="boxstyle">
        <ms-subtitle class="subtitlestyle" title="体检结果总述" slotLayout="left">
          <el-button v-if="!fjSettingIsChange" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Import-F" style="margin-left:10px;background:transparent!important;" @click="getReportAnalysisResult">
            一键分析
          </el-button>
          <el-button v-else class="ms-button ms-button-text-icon-28 reset-btn" icon="iconfont icon_op-Replace-F" style="margin-left:10px;background:transparent!important;" @click="getReportAnalysisResult">
            <span style="color: rgb(255, 141, 26);">可重新生成</span>
          </el-button>
        </ms-subtitle>
        <div>
          <el-form-item label="" style="width:100%!important;padding-left:17px;" prop="sumPhyExamRes">
            <el-input class="ms-textarea" style="width: 100%!important;padding: 7px 0;" type="textarea" autosize v-model="msform.sumPhyExamRes"></el-input>
          </el-form-item>
        </div>
      </div>
      <!-- 处理意见及建议 -->
      <ms-subtitle class="subtitlestyle" title="处理意见及建议"></ms-subtitle>
      <div class="boxstyle">
        <el-form-item label="" style="width:100%!important;padding-left:17px;" prop="handOpinSugg">
          <el-input class="ms-textarea" style="width: 100%!important;padding: 7px 0;" type="textarea" autosize v-model="msform.handOpinSugg"></el-input>
        </el-form-item>
      </div>
    </el-form>

    <el-dialog class="dialog" custom-class="ms-dialog" title="检查及评价依据" width="60%" :visible.sync="itemVisible" :close-on-click-modal="false" append-to-body>
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <div>
            <el-table class="ms-table" style="width: 100%;" height="480" row-key="rid" :data="searchList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="选择" width="54" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="codeName" label="名称" header-align="center" align="left" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Transfer from './components/transfer.vue'
import AddRule from './components/orderRule.vue'
import AddReInspectionSetting from './components/reInspectionSetting.vue'
import AddMissSetting from './components/missSetting.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'ReportCompileCpmponentsReportpreparation',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msform: {
        peType: '',
        stndnam: '',
        reportCode: '',
        peDateStart: '',
        peDateEnd: '',
        insUnitAddr: '',
        accUnitName: '',
        entUnitName: '',
        insUnitName: '',
        staUnitName: '',
        insEvalBas: '',
        sumPhyExamRes: '',
        handOpinSugg: '',
        empSort: '',
        fcType: 2,
        missType: 1
      },
      reportId: '',
      rid: null,
      startvalue: '',
      endvalue: '',
      report: {},
      reportlist: [],
      dgnstndList: [], //职业病诊断标准
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList1: [
        { prop: 'wrksta', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'badrsnName', label: '职业病危害因素', width: '300', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkitmcombiName', label: '检查项目', width: '400', minWidth: '400', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'peoNum', label: '人次', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      reportCatTimes: [], //委托体检类别及人次
      tableSortRef4: 'tableSort_' + this.$msSystem.uuid(),
      tableKey4: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList4: [],
      tableSortRef5: 'tableSort_' + this.$msSystem.uuid(),
      tableKey5: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList5: [],
      tableHeaderList2Copy: [
        { prop: 'wrksta', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'badrsnName', label: '危害因素', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoPeoNum', label: '接触人次', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      reportExpoHazardsList: [], //危害因素接触情况
      sumPhyExamRes: [], //体检结果总述
      reportHazardsIndList: [], //危害因素独立统计项
      handOpinSugg: '', //处理意见及建议
      showstatistical: false,
      rules: {
        reportCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入报告编号')
            },
            trigger: ['change', 'blur']
          }
        ],
        insUnitAddr: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查地点')
            },
            trigger: ['change', 'blur']
          }
        ],
        entUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入委托单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        staUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入统计单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        insEvalBas: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查及评价依据')
            },
            trigger: ['change', 'blur']
          }
        ],
        accUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入受检单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        insUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查机构')
            },
            trigger: ['change', 'blur']
          }
        ],
        sumPhyExamRes: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '体检结果总述不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        handOpinSugg: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '处理意见及建议不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      },

      itemVisible: false,
      itemNameSearch: '',
      searchList: [],
      rows: 5,
      occupationHeaderList: ['未见异常', '复查', '职业禁忌证', '疑似职业病', '其他疾病或异常', '不予评价'],
      radiationHeaderList: ['可从事', '可以离岗', '复查', '暂时脱离', '限制条件下从事', '不宜从事', '不予评价'],
      suggestionskey: CodeEnum.CODE_SUGGESTIONS.key,
      evaluationbasiskey: CodeEnum.CODE_EVALUATION_BASIS.key,
      wrkstaList: [],
      ruleList: [],
      fjSettingIsChange: false //复检配置是否变更提示重新生成
    }
  },
  components: {
    Transfer,
    AddRule,
    AddReInspectionSetting,
    AddMissSetting
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },

    getpeoNum() {
      return (type, scope, label) => {
        const arr = scope.row.mhkTypeList.filter(obj => {
          return obj.mhkTypeName == label
        })
        if (type == 1) {
          return arr[0]?.peoNum
        }
        if (type == 2) {
          return arr[0]?.peoNumProp
        }
      }
    },
    currentOrder() {
      let result = this.msform.empSort
      if (result) {
        result = this.replaceIdentifiersWithNames(result, this.ruleList)
      }
      return result
    },
    reInspectionRule() {
      const val = this.msform.fcType || 2
      const list = [
        {
          name: '全部复查记录',
          value: 1,
          content: '初次判断为复检的人员和历次复检体检记录'
        },
        {
          name: '仍需复查人员',
          value: 2,
          content: '最后一次主检结论仍需复检的人员'
        },
        {
          name: '初检复查人员',
          value: 3,
          content: '初检判断为复检的初检记录'
        }
      ]
      const result = list.find(obj => {
        return obj.value == val
      })
      return `复检一览表内容配置：${result.name}(${result.content})`
    },
    missRule() {
      const val = this.msform.missType
      const list = [
        {
          name: '全部人员',
          value: 1,
          content: ''
        },
        {
          name: '不包含主检正常人员',
          value: 2,
          content: '主检结论为未见异常的人员不计入缺项表'
        }
      ]
      const result = list.find(obj => {
        return obj.value == val
      })
      return val == 1 ? `缺项一览表内容配置：${result.name}` : `缺项一览表内容配置：${result.name}(${result.content})`
    }
  },
  methods: {
    getRuleList() {
      this.$msSystem.get(this.api + '/npe/getReportOrderList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.ruleList = res.orderList
      })
    },
    replaceIdentifiersWithNames(str, mappingArray) {
      // 将字符串分割成数组
      const identifiers = str.split(',')

      // 遍历标识符数组并替换为对应的 `name` 属性值
      const replacedNames = identifiers.map(identifier => {
        const mapping = mappingArray.find(item => item.value === identifier.trim())
        return mapping ? mapping.name : identifier
      })

      // 将数组重新组合成字符串
      return replacedNames.join(',')
    },
    getRule(val) {
      this.msform.empSort = val
    },
    ClearOrderRule() {
      this.msform.empSort = ''
    },
    addOrderRule() {
      let tableData = []
      if (this.msform.empSort) {
        const data = this.msform.empSort.split(',')
        tableData = data.map(item => {
          return {
            value: item
          }
        })
      }
      this.$refs.addRule.setShow(tableData)
    },

    addReInspection() {
      this.$refs.addReInspectionSetting.setShow(this.msform.fcType)
    },
    addMiss() {
      this.$refs.addMissSetting.setShow(this.msform.missType)
    },
    getReInspectionSetting(val) {
      this.msform.fcType = val
    },
    getMissSetting(val) {
      this.msform.missType = val
    },
    isshowTooltip() {
      return false
    },

    resetData() {
      // 避免ruleList重置
      const { ruleList, ...rest } = this.$options.data.call(this)
      Object.assign(this.$data, rest)
      this.$refs.transfer.resetData()
    },
    // 清除数据
    cleardata() {
      // this.$set(this.msform, 'sumPhyExamRes', '')
      // this.$set(this.msform, 'handOpinSugg', '')
      this.reportHazardsIndList = []
      this.showstatistical = false
      this.$refs.transfer.cleardata()
    },
    // 职业病诊断标准
    stndnamOne() {
      let dgnstndstr = ''
      this.dgnstndList.length > 0 &&
        this.dgnstndList.forEach(obj => {
          if (obj) dgnstndstr += '《' + obj.stndnam + '》' + '(' + obj.stndcod + ')\n'
        })
      return dgnstndstr && dgnstndstr.trim()
    },
    //数据回显
    setDataList(rid) {
      this.$refs.msForm.clearValidate()
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey1 = this.$msSystem.uuid()))
      this.$msSystem.tableHeaderInit(this, this.tableSortRef4, 'tableHeaderList4', () => (this.tableKey4 = this.$msSystem.uuid()))
      this.$msSystem.tableHeaderInit(this, this.tableSortRef5, 'tableHeaderList5', () => (this.tableKey5 = this.$msSystem.uuid()))

      // this.cleardata()
      this.rid = rid
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/reportAnalysis-1', { rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          const { report, dgnstndList, reportCatTimes, reportExpoHazardsList, reportHazardsInd } = data
          reportExpoHazardsList.forEach(obj => {
            this.wrkstaList.push(obj.wrksta)
          })
          this.wrkstaList = [...new Set(this.wrkstaList)]
          // this.report = report
          this.dgnstndList = dgnstndList
          this.reportCatTimes = reportCatTimes
          this.reportExpoHazardsList = reportExpoHazardsList
          this.reportHazardsIndList = reportHazardsInd
          this.msform = { ...this.msform, ...report }
          this.msform.peDateStart = this.msform.peDateStart?.slice(0, 11)
          this.msform.peDateEnd = this.msform.peDateEnd?.slice(0, 11)
          if (!report.stndnam) {
            this.msform.stndnam = this.stndnamOne()
          } else {
            this.msform.stndnam = report.stndnam
          }

          if (this.dgnstndList.length > this.rows) {
            this.rows = this.dgnstndList.length
          }
          this.setHeaderList2()
          this.suggestionskey = this.msform.peType === 3 ? CodeEnum.CODE_SUGGESTIONS.key : CodeEnum.CODE_SUGGESTIONS_FANGSHE.key
          this.evaluationbasiskey = this.msform.peType === 3 ? CodeEnum.CODE_EVALUATION_BASIS.key : CodeEnum.CODE_EVALUATION_BASIS_FANGSHE.key
          if (!this.msform.insEvalBas) {
            this.$msApiCache.simpleCodeCacheValue(this, this.evaluationbasiskey, success => {
              let insEvalBas = ''
              success.forEach(obj => {
                insEvalBas += obj.codeName + '\n'
                this.$set(this.msform, 'insEvalBas', insEvalBas.trim())
              })
            })
          }
          this.$refs.transfer.settableData(report.reportHazardsIndList)
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    // 是否展开危害因素独立统计项
    isShowStatistical() {
      this.showstatistical = !this.showstatistical
      this.$refs.transfer.setDataList(this.reportHazardsIndList)
    },
    // 一键分析
    getReportAnalysisResult() {
      const reporArr = []
      this.reportlist.forEach(item => {
        reporArr.push({
          workState: item.workState,
          hazards: item.hazards,
          bhkitmcombiName: item.bhkitmcombiName,
          abnPeoNum: item.abnPeoNum,
          personNames: item.abnormalPersonNames
        })
      })
      const argument = {
        rid: this.rid,
        reportHazardsIndList: reporArr,
        fcType: this.msform.fcType,
        missType: this.msform.missType
      }
      // 体检结果总述
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/reportAnalysisResult-1', argument, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          const { sumPhyExamRes, hazardsAya } = data
          const str = hazardsAya.join('\n')
          this.sumPhyExamRes = sumPhyExamRes + '\n' + str
          this.$set(this.msform, 'sumPhyExamRes', this.sumPhyExamRes)
          this.fjSettingIsChange = false
          this.reportAnalysis()
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
      // 处理意见及建议
      this.$msApiCache.simpleCodeCacheValue(this, this.suggestionskey, success => {
        const arr = []
        success.forEach(obj => {
          arr.push(obj.codeName)
          this.handOpinSugg = arr.join('\n')
        })
        this.$set(this.msform, 'handOpinSugg', this.handOpinSugg)
      })
    },
    reportAnalysis() {
      this.$msSystem.postJson(this.api + '/npe/reportAnalysis-1', { rid: this.rid, fcType: this.msform.fcType }, true, true, data => {
        if (data.type == '00') {
          const { reportExpoHazardsList } = data
          this.reportExpoHazardsList = reportExpoHazardsList
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    //提交
    submit(ifCommit, isNext) {
      if (ifCommit) {
        this.$refs.msForm.validate(val => {
          if (val) {
            this.saveReportAnalysis(ifCommit, isNext)
          }
        })
      } else {
        if (isNext == 'isnext') {
          this.$refs.msForm.validate(val => {
            if (val) {
              this.saveReportAnalysis(ifCommit, isNext)
            }
          })
        } else {
          this.saveReportAnalysis(ifCommit, isNext)
        }
      }
    },
    // 发送请求
    saveReportAnalysis(ifCommit, isNext) {
      const argument = {
        ifCommit,
        rid: this.rid,
        ...this.msform,
        reportCatTimesList: this.reportCatTimes,
        reportExpoHazardsList: this.reportExpoHazardsList,
        reportHazardsIndList: this.reportlist
      }
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.postJson(this.api + '/npe/saveReportAnalysis-1', argument, true, true, async data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          // 点击提交关闭弹窗
          if (ifCommit) {
            const bool = await new Promise(resolve => {
              this.$msSystem.message(data.mess, 'success')
              resolve(true)
            })
            if (bool) {
              const msLocalStorage = this.$msLocalStorage.getLocalStorage('name')
              this.$emit('closeDialog')
            }
            return
          }
          //点击下一步不提示
          if (isNext !== 'isnext') this.$msSystem.message(data.mess, 'success')
          // 点击下一步跳转到下一个页面
          if (isNext == 'isnext') this.$emit('addActive')
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    nextStep() {
      return new Promise(resolve => {
        this.$refs.msForm.validate(val => {
          if (val) {
            return resolve(true)
          }
        })
      })
    },
    // 危害因素独立统计项回调
    reportList(data) {
      this.reportlist = data
    },
    cellstyle() {
      return 'font-size:14px;'
    },
    // 检查及评价依据
    opendialog() {
      this.itemVisible = true
      this.$msApiCache.simpleCodeCacheValue(this, this.evaluationbasiskey, success => {
        success.forEach(obj => {
          // obj.codeName = obj.codeName.replace(obj.codeName.substring(obj.codeName.indexOf('\n') + 1), '')
          obj.codeName = obj.codeName + '\n'
          const str = this.msform.insEvalBas + '\n'
          if (str.indexOf(obj.codeName) !== -1) obj.checked = true
        })
        this.searchList = success
      })
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 确认
    bhkItmConfirm() {
      this.itemVisible = false
      let insEvalBas = ''
      let count = 0
      this.searchList.forEach(obj => {
        if (obj.checked) {
          count++
          insEvalBas += obj.codeName
          this.$set(this.msform, 'insEvalBas', insEvalBas.trim())
        }
      })
      if (count == 0) this.$set(this.msform, 'insEvalBas', '')
      // if (count > this.rows) {
      //   this.rows = count
      // }
    },
    setHeaderList2() {
      const arr = []
      if (this.msform.peType === 3) {
        this.occupationHeaderList.forEach(obj => {
          arr.push({
            label: obj,
            width: '300',
            minWidth: '300',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'persontime', label: '人次', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'proportion', label: '占比（%）', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          })
        })
        this.tableHeaderList4 = [...this.tableHeaderList2Copy, ...arr]
        this.$msSystem.tableHeaderInit(this, this.tableSortRef4, 'tableHeaderList4', () => (this.tableKey4 = this.$msSystem.uuid()))
      }
      if (this.msform.peType === 4) {
        const wrksta1 = ['复查', '可从事', '限制条件下从事', '不宜从事']
        const wrksta2 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        const wrksta3 = ['可以离岗', '复查', '转医疗机构']
        const wrksta4 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        const wrksta5 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        let list = []
        this.wrkstaList.forEach(obj => {
          switch (obj) {
            case '上岗前':
              list = list.concat(wrksta1)
              break
            case '在岗期间':
              list = list.concat(wrksta2)
              break
            case '离岗时':
              list = list.concat(wrksta3)
              break
            case '应急照射':
              list = list.concat(wrksta4)
              break
            case '事故照射':
              list = list.concat(wrksta5)
              break
          }
        })
        this.radiationHeaderList = [...new Set(list), '不予评价']
        this.radiationHeaderList.forEach(obj => {
          arr.push({
            label: obj,
            width: '300',
            minWidth: '300',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'persontime', label: '人次', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'proportion', label: '占比（%）', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          })
        })
        this.tableHeaderList5 = [...this.tableHeaderList2Copy, ...arr]
        this.$msSystem.tableHeaderInit(this, this.tableSortRef5, 'tableHeaderList5', () => (this.tableKey5 = this.$msSystem.uuid()))
      }
    }
  },
  watch: {
    msform: {
      handler(newV) {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector(`.reportpreparation-index`))
        })
      },
      deep: true
    },
    'msform.peType': {
      handler(newV) {
        this.$emit('peType', newV)
      }
    },
    'msform.fcType': {
      handler(newV) {
        this.fjSettingIsChange = true
      }
    }
  },
  mounted() {
    this.getRuleList()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey1 = this.$msSystem.uuid()))
    this.$msSystem.tableHeaderInit(this, this.tableSortRef4, 'tableHeaderList4', () => (this.tableKey4 = this.$msSystem.uuid()))
    this.$msSystem.tableHeaderInit(this, this.tableSortRef5, 'tableHeaderList5', () => (this.tableKey5 = this.$msSystem.uuid()))

    if (this.$parent.rid) this.setDataList(this.$parent.rid)
  }
}
</script>

<style lang="less" scoped>
.reportpreparation-index {
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  overflow-y: scroll;
  font-size: 12px;
  &-container {
    padding-left: 12px;
    margin-top: 8px;
    .basicinformation {
      display: flex;
      .date {
        /deep/ .el-form-item__content {
          width: calc(100% - 52px) !important;
        }
      }
    }
    .textarea /deep/.el-form-item__content {
      width: 100% !important;
    }
    .ms-button-text-icon-28 {
      background: white !important;
      border: none !important;
      box-shadow: none !important;
    }
    /deep/.el-form-item__content {
      width: calc(100% - 60px) !important;
    }
  }
  .reportpreparation-title {
    width: 100%;
    height: 34px;
    padding-left: 12px;
    line-height: 34px;
    background: rgba(255, 255, 255, 1);
    box-shadow: inset 0 -1px 0 rgba(211, 220, 230, 1), 0 4px 13px rgba(194, 208, 223, 1);
    mix-blend-mode: normal;
  }
  .choose {
    font-size: 12px !important;
    color: rgba(38, 131, 235, 1) !important;
  }
  .transfer {
    width: 100%;
  }
  .reportpreparation-base {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    width: 50%;
    min-width: 587px;
    margin-right: 17px;
    .setlayout {
      display: flex;
      align-items: center;
      margin-bottom: 7px;
      .marginRight {
        width: 58px;
        margin-right: 5px;
      }
      .report-compile-components-style {
        flex: 1;
        height: 28px !important;
      }
      /deep/.ms-date-picker {
        width: 49% !important;
      }
      /deep/.ms-date-picker.is-disabled .el-input__inner {
        padding-right: 0 !important;
      }
    }
  }
  .subtitlestyle {
    border: 1px solid rgba(198, 207, 222, 1);
  }
  .boxstyle {
    margin-top: 10px;
    .ms-table {
      border-right: 1px solid rgba(211, 220, 230, 1) !important;
    }
    .ms-button-text-icon-28 {
      height: 26px !important;
      background: white !important;
      border: none !important;
      box-shadow: none !important;
    }
    /deep/.el-form-item__content {
      width: 100% !important;
    }
    /deep/.ms-table .el-table__body tr td,
    .ms-table thead tr th {
      // border-bottom: 1px solid rgba(211, 220, 230, 1) !important;
    }
  }
  /deep/.ms-table thead tr th .cell {
    font-size: 12px !important;
  }
  /deep/.ms-textarea .el-textarea__inner {
    overflow-y: auto !important;
    resize: none;
  }
  .reset-btn > :first-child {
    color: rgb(255, 141, 26) !important;
  }
}
</style>

<style lang="less"></style>
