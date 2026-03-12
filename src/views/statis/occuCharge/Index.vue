<template>
  <!-- 职业检查收费统计 -->
  <div class="statis-medical-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>

    <div class="statis-medical-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="rcdDateChange" innerWidth="138" @eventDateChange="rcdDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 企业名称-->
          <el-col style="width:362px!important;">
            <el-form-item label="用人单位" style="width:100%;">
              <ms-complex ref="complexRef1" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList1"></ms-complex>
            </el-form-item>
          </el-col>
          <el-col style="width:362px!important;">
            <el-form-item label="用工单位" style="width:100%;">
              <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="statis-medical-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-medical-index-result-table">
        <div class="tableBox">
          <el-table height="100%" class="ms-table" :key="tableKey" style="display: flex;flex-direction: column;width: 100%;" row-key="rid" :data="dataList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.child">
                <el-table-column v-for="(header1, index1) in header.child" :key="tableKey + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div>
                      {{ scope.row[header1.prop] }}
                    </div>
                  </template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template v-if="header.prop === 'bhkCode'">{{ scope.row.bhkCode }}</template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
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
import { CodeEnum } from '@/assets/js/enum.js'
import _ from 'lodash'
export default {
  name: 'StaticOccuCharge',
  components: {},
  // 定义属性
  data() {
    return {
      menuCode: '9e10e7608a58e808',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: true }
      ],
      msForm: { peDateStart: '', peDateEnd: '', perCrptIdList: [], workCrptIdList: [] },
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [], //企业名称
      bhkitmList: [], //体检项目
      deptlsit: [], //体检科室
      // 列选项数组
      tableHeaderList: [
        { prop: 'workCrptName', label: '用人单位', minWidth: '250', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'hazards', label: '职业病危害因素', minWidth: '300', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workState', label: '监护种类', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peTotalNum', label: '体检人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmount', label: '体检协议单价', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'totalProgAgreeAmount', label: '体检费用', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 20,
      total: 0,
      tableKey: '',
      pageData: []
    }
  },
  // 方法集合
  methods: {
    // 查询
    cx() {
      // this.msForm.currentPage = currentPage ?? 1
      // this.msForm.pageSize = this.pageSize
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/ohChgSummary-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.total = data.chgSummaryList.length
        this.pageData = data.chgSummaryList || []
        this.getCurrentPageData()
      })
    },

    // 分页查询
    getCurrentPageData() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
    },
    // 导出
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/ohChgSummaryExportUid-1',
        this.msForm,
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.downloadUrlFile(`职业检查收费统计${this.$msSystem.formatDate(new Date(), 'MMDD')}.xls`, this.api + `/npe/ohChgSummaryExport-0?uid=${res.uid}`)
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
    //体检日期
    rcdDateChange() {
      this.msForm.peDateStart = this.$refs.rcdDateChange.getDateStart()
      this.msForm.peDateEnd = this.$refs.rcdDateChange.getDateEnd()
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
          this.$refs.complexRef1?.setLinearDataList(crptList)
        })
      })
    },
    getCheckDataList() {
      this.msForm.workCrptIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.workCrptIdList.push(obj.rid)
        })
      }
    },
    //用人单位
    getCheckDataList1() {
      this.msForm.perCrptIdList = []
      const list = this.$refs.complexRef1.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.perCrptIdList.push(obj.rid)
        })
      }
    },
    // 分页查询
    getCurrentPageData2() {
      this.cx(this.currentPage)
    }
  },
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
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取企业名称
    this.getCrptList()
    // 体检项目列表缓存
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
      this.bhkitmList = res
    })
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
/deep/ .el-table__body-wrapper {
  flex: 1;
}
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
