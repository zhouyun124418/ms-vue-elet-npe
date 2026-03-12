<template>
  <!-- 体检开展统计 -->
  <div class="statis-medical-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @dcmx="dcmx" @eventExit="eventExit"></action-index>

    <div class="statis-medical-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 统计模式 -->
          <el-col style="width:362px!important;">
            <el-form-item label="统计模式" style="width:100%;">
              <el-radio-group class="ms-radio-group" style="display:flex;min-width:291px!important" v-model="msForm.statisticsType">
                <el-radio class="ms-radio" :label="1" border>按企业</el-radio>
                <el-radio class="ms-radio" :label="2" border>按项目组合</el-radio>
                <el-radio class="ms-radio" :label="3" border>按体检项目</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 体检机构 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检机构" style="width:100%;">
              <el-select class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="msForm.insUnitUid" placeholder="请选择" style="width:100% !important">
                <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 企业名称-->
          <el-col style="width:362px!important;">
            <el-form-item label="企业名称" style="width:100%;">
              <!-- <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.crptIdList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in chgTypeList" :key="item.rid" :label="item.crptName" :value="item.rid"></el-option>
              </el-select> -->
              <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>
          </el-col>

          <!-- 登记日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="登记日期" style="width:100%!important;">
              <ms-date-range ref="rcdDateChange" innerWidth="138" @eventDateChange="rcdDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 体检类型-->
          <el-col style="width:362px!important;">
            <el-form-item label="体检类型" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-show="[2, 3].indexOf(msForm.statisticsType) !== -1" style="width:100%;">
          <!-- 体检项目 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检项目" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.bhkitmIdList" placeholder="请选择" clearable multiple filterable>
                <el-option v-for="item in bhkitmList" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 项目组合 -->
          <el-col style="width:362px!important;">
            <el-form-item label="项目组合" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.bhkitmCombiIdList" placeholder="请选择" clearable multiple filterable>
                <el-option v-for="item in bhkitmAndChgitmList" :key="item.rid" :label="item.bhkitmcombiName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 体检科室-->
          <el-col style="width:362px!important;">
            <el-form-item label="体检科室" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in deptlsit" :key="item.rid" :label="item.name" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="statis-medical-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-medical-index-result-table">
        <div class="tableBox">
          <Table ref="table1" v-show="this.msForm.statisticsType == 1" :tableHeaderList="tableHeaderList1" :dataList="dataList" />
          <Table2 ref="table2" v-show="this.msForm.statisticsType == 2" :tableHeaderList="tableHeaderList2" :dataList="dataList" />
          <Table3 ref="table3" v-show="this.msForm.statisticsType == 3" :tableHeaderList="tableHeaderList3" :dataList="dataList" />
        </div>
        <div class="page-box">
          <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Table from './components/table.vue'
import Table2 from './components/table.vue'
import Table3 from './components/table.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'StatisMedicalIndex',
  components: { Table, Table2, Table3 },
  // 定义属性
  data() {
    return {
      menuCode: 'bb3ef88e64417c4b',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false, btncode: 'd2c4a9fbd98f2a2b' }
      ],
      msForm: { statisticsType: 1, insUnitUid: '', peTypeList: [], crptIdList: [], bhkitmCombiIdList: [], deptIdList: [] },
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [], //企业名称
      peTypeList: [], //体检类型
      bhkitmList: [], //体检项目
      bhkitmAndChgitmList: [], //项目组合
      deptlsit: [], //体检科室
      // 列选项数组
      tableHeaderList1: [
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'crptAllCount', label: '企业总人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settMethodCount1', label: '预付费人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settMethodCount2', label: '后付费人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount1', label: '未检数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount2', label: '检中数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount3', label: '检毕数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'missItemCount', label: '缺项数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'delayCount', label: '延期数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'allCount1',
          label: '登记人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'sexCount1', label: '男', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'sexCount2', label: '女', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'allCount', label: '总计', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderListcopy: [
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'crptAllCount', label: '企业总人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settMethodCount1', label: '预付费人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settMethodCount2', label: '后付费人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount1', label: '未检数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount2', label: '检中数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount3', label: '检毕数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'missItemCount', label: '缺项数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'delayCount', label: '延期数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'allCount1',
          label: '登记人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'sexCount1', label: '男', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'sexCount2', label: '女', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'allCount', label: '总计', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList2: [
        { prop: 'deptName', label: '体检科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'bhkitmcombiName', label: '项目组合', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        {
          prop: 'allCount2',
          label: '登记人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'sexCount1', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'sexCount2', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'allCount', label: '总计', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'completeCount1_2',
          label: '完成体检数',
          width: '120',
          minWidth: '120',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'completeCount2', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'completeCount3', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'completeCount1', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'unCompleteCount1_2',
          label: '未完成体检数',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'unCompleteCount2', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unCompleteCount3', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unCompleteCount1', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'missItemCount1_1',
          label: '缺项体检数',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'missItemCount1', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'missItemCount2', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'missItemCount', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'delayCount1_1',
          label: '延期体检数',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'delayCount1', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'delayCount2', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'delayCount', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'resultRate_2',
          label: '异常率',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'resultCount1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'resultCount2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'resultRate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList3: [
        { prop: 'deptName', label: '体检科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'bhkitmName', label: '体检项目', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        {
          prop: 'allCount3',
          label: '登记人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'sexCount1', label: '男', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'sexCount2', label: '女', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'allCount', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'completeCount1_3',
          label: '完成体检数',
          width: '110',
          minWidth: '110',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'completeCount2', label: '男', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'completeCount3', label: '女', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'completeCount1', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'unCompleteCount1_3',
          label: '未完成体检数',
          width: '110',
          minWidth: '110',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'unCompleteCount2', label: '男', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unCompleteCount3', label: '女', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unCompleteCount1', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'missItemCount1_2',
          label: '缺项体检数',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'missItemCount1', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'missItemCount2', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'missItemCount', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'delayCount1_1',
          label: '延期体检数',
          width: '200',
          minWidth: '200',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'delayCount1', label: '男', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'delayCount2', label: '女', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'delayCount', label: '总计', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'resultRate_3',
          label: '异常率',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'resultCount1', label: '合格人数', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'resultCount2', label: '异常人数', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'resultRate', label: '异常率（%）', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 30,
      total: 0
    }
  },
  // 方法集合
  methods: {
    // tableHeaderWidth(ref, list, index, width, label) {
    //   list.some((obj, ind) => {
    //     if (obj.label == label) {
    //       ref && ref.eventSetWidth(list[index].prop, width)
    //       return true
    //     } else if (obj.child) {
    //       return obj.child.some(item => {
    //         if (item.label == label) {
    //           ref && ref.eventSetWidth(list[ind].child[index].prop, width)
    //           return true
    //         }
    //       })
    //     }
    //   })
    // },
    dcmx() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/generateStatisticsBhkcombiExportUid-1',
        {
          ...this.msForm
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`${time}.zip`, this.api + '/npe/getStatisticsBhkcombiExportExcel-0?uid=' + data.uid)
          }
        }
      )
    },
    // 查询
    cx() {
      this.currentPage = 1
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/statisticsBhkCount-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.total = data.bhkCountList.length
        this.pageData = JSON.parse(JSON.stringify(data.bhkCountList))
        this.getCurrentPageData()
      })
    },
    // 导出
    dc() {
      const exportarr = []
      const headarr = []
      const headarr1 = []
      const merges = []
      const headarrprop = []
      this['tableHeaderList' + this.msForm.statisticsType].forEach(obj => {
        if (obj.child) {
          headarr.push(obj.label)
          obj.child.forEach((item, index) => {
            headarrprop.push(item.prop)
            if (index < obj.child.length - 1) {
              headarr.push('')
            }
            headarr1.push(item.label)
          })
        } else {
          headarr.push(obj.label)
          headarr1.push('')
          headarrprop.push(obj.prop)
        }
      })
      let ind = 0
      let bool = false //是否有空串
      headarr.forEach((obj, index) => {
        if (obj && index > 0) {
          if (bool) {
            merges.push({ s: { r: 0, c: ind }, e: { r: 0, c: index - 1 } })
            ind = index
            bool = false
            if (index == headarr.length - 1) {
              merges.push({ s: { r: 0, c: ind }, e: { r: 1, c: index } })
            }
            return
          } else {
            merges.push({ s: { r: 0, c: ind }, e: { r: 1, c: index - 1 } })
            ind = index
            bool = false
            if (index == headarr.length - 1) {
              merges.push({ s: { r: 0, c: ind }, e: { r: 1, c: index } })
            }
            return
          }
        }
        if (!obj) {
          bool = true
          if (index == headarr.length - 1) {
            merges.push({ s: { r: 0, c: ind }, e: { r: 0, c: index } })
          }
        }
      })
      exportarr.push(headarr)
      exportarr.push(headarr1)
      this.pageData.map(obj => {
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
      this.$msSystem.excelAoaTo(`体检开展统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportarr, merges, [], true, 0, 1)
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 体检日期
    peDateChange() {
      this.msForm.peDateStart = this.$refs.peDateChange.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateChange.getDateEnd()
    },
    //登记日期
    rcdDateChange() {
      this.msForm.rcdDateStart = this.$refs.rcdDateChange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.rcdDateChange.getDateEnd()
    },
    // 获取体检机构
    getPhysicalDepartmentList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.physicalDepartmentList = res.unitList
        this.physicalDepartmentList.forEach(obj => {
          if (this.users.fkByUnitId?.uid == obj.uid) {
            this.msForm.insUnitUid = obj.uid
          }
        })
        // this.cx()
      })
    },
    // 获取企业名称
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.chgTypeList = res.crptList
        this.$nextTick(() => {
          const crptList = res.crptList.map(e => {
            e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
            return e
          })
          this.$refs.complexRef?.setLinearDataList(crptList)
        })
      })
    },
    getCheckDataList() {
      this.msForm.crptIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.crptIdList.push(obj.rid)
        })
      }
    },
    // 获取项目组合
    getBhkitmAndChgitmList() {
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.get(
        this.api + '/npe/getBhkitmAndChgitmList-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          }
          this.bhkitmAndChgitmList = data.bhkitmcombiList
        },
        this.onError
      )
    },
    // 获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.deptlsit = res.deptList
      })
    },
    // 分页查询
    getCurrentPageData() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dataList: {
      handler(newV) {
        if (newV.length > 0) {
          this.layoutActionList[1].disabled = false
          if (this.msForm.statisticsType == 2) {
            this.layoutActionList[2].disabled = false
          }
        } else {
          this.layoutActionList[1].disabled = true
          if (this.msForm.statisticsType == 2) {
            this.layoutActionList[2].disabled = true
          }
        }
      }
    },
    'msForm.statisticsType': {
      handler(newV) {
        this.dataList = []
        this.cx()
        this.currentPage = 1
        if (newV == 2) {
          this.layoutActionList.push({ name: 'dcmx', disabled: true })
        } else {
          this.layoutActionList = this.layoutActionList.filter(item => item.name !== 'dcmx')
        }
      }
    },
    'msForm.peTypeList': {
      handler(newV) {
        const arr = [
          {
            peType: 6,
            prop: 'resultRate6',
            label: '福利体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result6Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result6Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result6Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          },
          {
            peType: 1,
            prop: 'resultRate1',
            label: '从业体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result1Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result1Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result1Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          },
          {
            peType: 2,
            prop: 'resultRate2',
            label: '招工体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result2Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result2Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result2Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          },
          {
            peType: 3,
            prop: 'resultRate3',
            label: '职业体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result3Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result3Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result3Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          },
          {
            peType: 4,
            prop: 'resultRate4',
            label: '放射体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result4Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result4Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result4Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          },
          {
            peType: 5,
            prop: 'resultRate5',
            label: '公卫体检',
            width: '100',
            minWidth: '100',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'result5Count1', label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result5Count2', label: '异常人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'result5Rate', label: '异常率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          }
        ]
        let newarr = []
        if (newV.length == 0) {
          newarr = arr
        } else {
          arr.forEach(item => {
            if (newV.indexOf(item.peType) !== -1) {
              newarr.push(item)
            }
          })
        }
        this.tableHeaderList1 = this.tableHeaderListcopy.concat(newarr)
        this.$nextTick(() => {
          this.$refs['table' + newV]?.updatetable()
        })
      },
      immediate: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取体检机构
    this.getPhysicalDepartmentList()
    // 获取企业名称
    this.getCrptList()
    // 获取体检科室
    this.getDeptList()
    // 体检项目列表缓存
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
      this.bhkitmList = res
    })
    //获取项目组合
    this.getBhkitmAndChgitmList()
    // 登记日期
    this.$refs.rcdDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.rcdDateChange()
    // 表格列选项初始化
    // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeUpdate() {}
}
</script>

<style lang="less" scoped>
.statis-medical-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    .formstyle {
      padding-top: 10px;
      .ms-input {
        width: 100% !important;
      }
      .ms-date-picker {
        width: 100% !important;
      }
      .ms-select {
        width: 100% !important;
      }
    }
  }
  &-result {
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    &-table {
      position: relative;
      flex: 1;
      height: 0;
      .tableBox {
        position: absolute;
        width: 100%;
        height: calc(100% - 32px);
      }
    }
  }
  .page-box {
    position: fixed;
    bottom: 0;
    width: 100%;
  }
}
</style>
