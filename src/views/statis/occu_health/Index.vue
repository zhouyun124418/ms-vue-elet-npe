<template>
  <!-- 体检开展统计 -->
  <div class="statis-medical-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>

    <div class="statis-medical-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 统计模式 -->
          <el-col style="width:362px!important;">
            <el-form-item label="统计模式" style="width:100%;">
              <el-radio-group class="ms-radio-group" style="min-width:291px!important;" v-model="msForm.statisticsType">
                <el-radio class="ms-radio" :label="1" border>按危害因素</el-radio>
                <el-radio class="ms-radio" :label="2" border>按在岗状态</el-radio>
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

          <!-- 体检类型-->
          <el-col style="width:362px!important;">
            <el-form-item label="体检类型" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.peType" placeholder="请选择" @change="peTypeChange">
                <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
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

          <!-- 主检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="主检日期" style="width:100%!important;">
              <ms-date-range ref="jdgDateChange" innerWidth="138" @eventDateChange="jdgDateChange"></ms-date-range>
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
        <el-row v-show="[1].indexOf(msForm.statisticsType) !== -1" style="width:100%;">
          <!-- 在岗状态 -->
          <el-col style="width:362px!important;">
            <el-form-item label="在岗状态" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in workList" :key="item.rid" :label="item.wrksta" :value="item.wrkstaCode"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 危害因素-->
          <el-col style="width:362px!important;">
            <el-form-item label="危害因素" style="width:100%!important;">
              <hazard-index ref="hazardIndexRef" :disabledHide="false" :innerWidth="654" clearable placeholder="请选择" @eventConfirm="eventConfirmHazard" :ifCanSelectAll="true" :ifStrictly="false"></hazard-index>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="statis-medical-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-medical-index-result-table">
        <div class="tableBox">
          <!-- <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth, column.label)" @header-contextmenu="$refs[tableSortRef] && $refs[tableSortRef].eventShowTh()">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.child">
                <el-table-column v-for="(header1, index1) in header.child" :key="tableKey + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <template v-if="header.label == '异常率' && scope.row.deptName == '问诊'">-</template>
                    <template v-else>{{ scope.row[header1.prop] }}</template>
                  </template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort> -->
          <Table1 ref="table1" v-show="this.msForm.statisticsType == 1" :tableHeaderList="msForm.peType == 3 ? tableHeaderList1 : tableHeaderList1_2" :dataList="dataList" />
          <Table2 ref="table2" v-show="this.msForm.statisticsType == 2" :tableHeaderList="msForm.peType == 3 ? tableHeaderList2 : tableHeaderList2_2" :dataList="dataList" />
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
import Table1 from './components/table.vue'
import Table2 from './components/table.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'StatisMedicalIndex',
  components: { Table1, Table2 },
  // 定义属性
  data() {
    return {
      menuCode: '9b2846752160159b',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false }
      ],
      msForm: {
        statisticsType: 1,
        insUnitUid: '',
        peType: '3',
        crptIdList: [],
        deptIdList: [],
        workStateList: '',
        peDateStart: '',
        peDateEnd: '',
        jdgDateStart: '',
        jdgDateEnd: '',
        badrsnCodeList: []
      },
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [], //企业名称
      peTypeList: [], //体检类型
      bhkitmList: [], //体检项目
      bhkitmAndChgitmList: [], //项目组合
      deptlsit: [], //体检科室
      // 列选项数组
      tableHeaderList1: [
        { prop: 'badrsnName', label: '职业病危害因素分类', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'wrksta', label: '体检类别', width: '140', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'companyCount', label: '厂数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'allCount8',
          label: '接触人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'touchTotalNum', label: '总数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'touchLaborerNum', label: '民工数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount7',
          label: '体检人数',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'peTotalNum', label: '总数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'peLaborerNum', label: '民工数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount4',
          label: '最终检查结果',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'noAbnormalityNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationNum', label: '职业禁忌证人数', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedNum', label: '疑似职业病人数', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseNum', label: '不予评价人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount5',
          label: '复查工作情况统计',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'needRecheckNum', label: '需复查数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'actualRecheckNum', label: '实复查数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList1_2: [
        { prop: 'badrsnName', label: '职业病危害因素分类', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'wrksta', label: '体检类别', width: '140', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'companyCount', label: '厂数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'allCount8',
          label: '接触人数',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'touchTotalNum', label: '总数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'touchLaborerNum', label: '民工数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount7',
          label: '体检人数',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'peTotalNum', label: '总数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'peLaborerNum', label: '民工数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount4',
          label: '最终检查结果',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'availableNum', label: '可从事人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitNum', label: '可以离岗人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachNum', label: '暂时脱离人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictNum', label: '限制条件下从事人数', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForNum', label: '不宜从事人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsNum', label: '不予评价人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount5',
          label: '复查工作情况统计',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'needRecheckFsNum', label: '需复查数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'actualRecheckNum', label: '实复查数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList2: [
        { prop: 'crptName', label: '体检单位名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        {
          prop: 'allCount2',
          label: '上岗前',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalZySgqNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'noAbnormalityZySgqNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationZySgqNum', label: '职业禁忌证人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedZySgqNum', label: '疑似职业病人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageZySgqNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckZySgqNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseZySgqNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount3',
          label: '在岗期间',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalZyZgqjNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'noAbnormalityZyZgqjNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationZyZgqjNum', label: '职业禁忌证人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedZyZgqjNum', label: '疑似职业病人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageZyZgqjNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckZyZgqjNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseZyZgqjNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount4',
          label: '离岗时',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalZyLgsjNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'noAbnormalityZyLgsjNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationZyLgsjNum', label: '职业禁忌证人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedZyLgsjNum', label: '疑似职业病人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageZyLgsjNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckZyLgsjNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseZyLgsjNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount5',
          label: '离岗后',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalZyLghNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'noAbnormalityZyLghNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationZyLghNum', label: '职业禁忌证人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedZyLghNum', label: '疑似职业病人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageZyLghNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckZyLghNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseZyLghNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount6',
          label: '应急健康检查',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalZyYjjkjcNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'noAbnormalityZyYjjkjcNum', label: '未见异常人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'contraindicationZyYjjkjcNum', label: '职业禁忌证人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'suspectedZyYjjkjcNum', label: '疑似职业病人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'otherDamageZyYjjkjcNum', label: '其他疾病或异常人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckZyYjjkjcNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseZyYjjkjcNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList2_2: [
        { prop: 'crptName', label: '体检单位名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        {
          prop: 'allCount2',
          label: '上岗前',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalFsSgqNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'availableFsSgqNum', label: '可从事人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitFsSgqNum', label: '可以离岗人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachFsSgqNum', label: '暂时脱离人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictFsSgqNum', label: '限制条件下从事人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForFsSgqNum', label: '不宜从事人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferFsSgqNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsSgqNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckFsSgqNum', label: '需复查人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount3',
          label: '在岗期间',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalFsZgqjNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'availableFsZgqjNum', label: '可从事人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitFsZgqjNum', label: '可以离岗人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachFsZgqjNum', label: '暂时脱离人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictFsZgqjNum', label: '限制条件下从事人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForFsZgqjNum', label: '不宜从事人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferFsZgqjNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsZgqjNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckFsZgqjNum', label: '需复查人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount4',
          label: '离岗时',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalFsLgsNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'availableFsLgsNum', label: '可从事人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitFsLgsNum', label: '可以离岗人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachFsLgsNum', label: '暂时脱离人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictFsLgsNum', label: '限制条件下从事人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForFsLgsNum', label: '不宜从事人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferFsLgsNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsLgsNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckFsLgsNum', label: '需复查人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount5',
          label: '事故照射',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalFsSgzsNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'availableFsSgzsNum', label: '可从事人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitFsSgzsNum', label: '可以离岗人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachFsSgzsNum', label: '暂时脱离人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictFsSgzsNum', label: '限制条件下从事人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForFsSgzsNum', label: '不宜从事人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferFsSgzsNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsSgzsNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckFsSgzsNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        },
        {
          prop: 'allCount6',
          label: '应急照射',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'totalFsYjzsNum', label: '体检人数', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'availableFsYjzsNum', label: '可从事人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'quitFsYjzsNum', label: '可以离岗人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'detachFsYjzsNum', label: '暂时脱离人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'restrictFsYjzsNum', label: '限制条件下从事人数', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unfitForFsYjzsNum', label: '不宜从事人数', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'transferFsYjzsNum', label: '转医疗机构人数', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unappraiseFsYjzsNum', label: '不予评价人数', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'needRecheckFsYjzsNum', label: '需复查人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      workList: [],
      fswrkstaList: [], //放射在岗状态
      zywrkstaList: [], //职业在岗状态
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 30,
      total: 0
    }
  },
  // 方法集合
  methods: {
    // 查询
    async cx() {
      this.currentPage = 1
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/ohSummary-1', this.msForm, true, true, async data => {
        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        if (this.msForm.statisticsType == 1) {
          this.total = data.badrsnSummaryList.length
          this.pageData = JSON.parse(JSON.stringify(data.badrsnSummaryList))
        } else {
          this.total = data.wrkstaSummaryList.length
          this.pageData = JSON.parse(JSON.stringify(data.wrkstaSummaryList))
        }

        this.getCurrentPageData()
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    // 导出
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/ohSummaryExportUid-1',
        this.msForm,
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.downloadUrlFile(`职业健康检查汇总统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xls`, this.api + `/npe/ohSummaryExport-0?uid=${res.uid}`)
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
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
    //主检日期
    jdgDateChange() {
      this.msForm.jdgDateStart = this.$refs.jdgDateChange.getDateStart()
      this.msForm.jdgDateEnd = this.$refs.jdgDateChange.getDateEnd()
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

    //获取在岗状态
    getWorkList() {
      this.$msSystem.get(this.api + '/npe/getWrkstaDictCodeList-1', {}, true, true, res => {
        this.fswrkstaList = res.fswrkstaList
        this.zywrkstaList = res.zywrkstaList
        this.workList = res.zywrkstaList
      })
    },
    eventConfirmHazard() {
      const arr = this.$refs.hazardIndexRef && this.$refs.hazardIndexRef.getCheckDataList()
      // this.badrsnCodeList = []

      this.msForm.badrsnCodeList = arr && arr.length > 0 ? arr.map(it => it.badrsnCode) : []
    },

    //体检类型变换
    peTypeChange(value) {
      this.msForm.badrsnCodeList = []
      if (value == 4) {
        this.workList = this.fswrkstaList
        this.$refs.hazardIndexRef.setExcludeCodeList(CodeEnum.HAZARD_PROFESSIONAL.key)
      } else {
        this.workList = this.zywrkstaList
        this.$refs.hazardIndexRef.setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
      }

      this.cx()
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
        } else {
          this.layoutActionList[1].disabled = true
        }
      }
    },
    'msForm.statisticsType': {
      handler(newV) {
        // if (newV == 2) {
        //   this.msForm.workStateList = []
        //   this.msForm.badrsnCodeList = []
        // }
        this.dataList = []
        this.cx()
        this.currentPage = 1
      }
    },
    'msForm.peType': {
      handler(newV) {},
      immediate: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data.filter(item => {
        return item.key == 3 || item.key == 4
      })
      this.msForm.peType = 3
      this.$refs.hazardIndexRef.setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
    })
    window['eventTabsWillRemove'] = this.eventExit

    // 获取企业名称
    this.getCrptList()
    // // 获取体检科室
    // this.getDeptList()

    //获取在岗状态
    this.getWorkList()
    // // 体检项目列表缓存
    // this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
    //   this.bhkitmList = res
    // })
    //获取项目组合
    // this.getBhkitmAndChgitmList()
    // 主检日期
    this.$refs.peDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.peDateChange()
    // this.cx()
    // 获取体检机构
    this.getPhysicalDepartmentList()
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
