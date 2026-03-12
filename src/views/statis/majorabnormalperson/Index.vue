<template>
  <!-- 企业缴费进度统计 -->
  <div class="statis-majorabnormalperson-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>

    <div class="statis-majorabnormalperson-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 产生日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="主检日期" style="width:100%!important;">
              <ms-date-range ref="createDateChange" innerWidth="138" @eventDateChange="createDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <el-form-item label-width="70px" label="数据来源">
            <el-checkbox-group v-model="msForm.dataSourceList">
              <el-checkbox style="margin-left:12px" class="ms-checkbox" label="3">科室检查</el-checkbox>
              <el-checkbox class="ms-checkbox" label="1">主检判断</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <el-form-item label-width="70px" label="体检类型">
            <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="200" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
          </el-form-item>
          <el-form-item label-width="70px" label="在岗状态" v-if="msForm.peTypeList.includes(codeEnum.PE_PROFESSIONAL.key.toString()) || msForm.peTypeList.includes(codeEnum.PE_RADIATION.key.toString())">
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateList" multiple placeholder="请选择" clearable style="width:200px !important;">
              <el-option v-for="item in workStateList1" :key="item.key" :label="item.value" :value="item.key"></el-option>
            </el-select>
          </el-form-item>
        </el-row>
      </el-form>
    </div>

    <div class="statis-majorabnormalperson-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-majorabnormalperson-index-result-table">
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
          <Table1 ref="table1" :tableHeaderList="tableHeaderList1" :dataList="dataList" />
        </div>
        <div class="page-box">
          <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Table1 from './components/table.vue'
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'StaticMajorAbnormalPerson',
  components: { Table1 },
  // 定义属性
  data() {
    return {
      menuCode: 'dcb97f114a63089d',
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false }
      ],
      msForm: {
        statisticsType: 1,
        dataSourceList: [],
        peDateStart: '',
        peDateEnd: '',
        createDateStart: '',
        createDateEnd: '',
        currentPage: 1,
        peTypeList: [],
        workStateList: []
      },
      rules: {},
      // 列选项数组
      tableHeaderList1: [
        { prop: 'crptName', label: '单位名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'orgName', label: '部门', width: '140', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '140', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', width: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'abnormalItemStr', label: '重大异常', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mobileTel', label: '联系方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mhkadvStr', label: '主检结论', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chkcsionStr', label: '检查结果', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      pageSize: 18,
      total: 0,
      workStateList1: []
    }
  },
  // 方法集合
  methods: {
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypeList = arr.map(e => e.key)
      const newArr = this.msForm.peTypeList.map(e => ~~e)
      this.workStateList1 = Tools.filterWrkstaListbj(newArr)
      this.msForm.workStateList = _.filter(this.msForm.workStateList, m => _.findIndex(this.workStateList1, ['key', m]) > -1)
    },
    // 查询
    cx(flage = true) {
      if (flage) {
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getTdTjInterviewEmpStatisticList-1',
        this.msForm,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)

          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          }
          this.total = data.empExpListCount
          this.dataList = data.empExpList
          // this.getCurrentPageData()
        },
        this.error
      )
    },
    // 导出
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/generateEmpStatisticExportUid-1',
        this.msForm,
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.downloadUrlFile(`重大异常人员统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xls`, this.api + `/npe/getEmpStatisticExportExcel-0?uid=${res.uid}`)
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
    //产生日期
    createDateChange() {
      this.msForm.createDateStart = this.$refs.createDateChange.getDateStart()
      this.msForm.createDateEnd = this.$refs.createDateChange.getDateEnd()
    },

    // 分页查询
    getCurrentPageData(val) {
      this.msForm.currentPage = val
      this.cx(false)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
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
    }
  },
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 登记日期
    // this.$refs.createDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    // this.createDateChange()
    this.cx()
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })
  },
  beforeUpdate() {}
}
</script>

<style lang="less" scoped>
.statis-majorabnormalperson-index {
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
