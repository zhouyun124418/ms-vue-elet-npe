<template>
  <!-- 科室工作量统计 -->
  <div class="statis-department-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @kshjdc="kshjdc" @dcpz="dcpz" @eventExit="eventExit"></action-index>

    <div class="statis-department-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="width:90%;">
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>
          </el-col>

          <!-- 收费日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="收费日期" style="width:100%!important;">
              <ms-date-range type="datetime" ref="chgDateChange" innerWidth="138" @eventDateChange="chgDateChange"></ms-date-range>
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
        </el-row>
        <el-row style="display:flex;flex-wrap:wrap;width:90%;">
          <!-- 行政科室-->
          <el-col style="width:724px!important;">
            <el-form-item label="行政科室" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.adminDeptUidList" placeholder="请选择" multiple>
                <el-option v-for="item in fkByAdminDeptIdList" :key="item.uid" :label="item.deptName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="display:flex;flex-wrap:wrap;width:90%;">
          <!-- 体检科室-->
          <el-col style="width:724px!important;">
            <el-form-item label="体检科室" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" filterable clearable multiple>
                <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="display:flex;flex-wrap:wrap;width:90%;">
          <!-- 体检科室-->
          <el-col style="width:724px!important;">
            <el-form-item label="项目组合" style="width:100%;">
              <PortfoliosIndex ref="portfoliosIndex" @eventConfirm="eventConfirm" :innerWidth="654" placeholder="请选择" :ifCanSelectAll="false" :ifStrictly="false"></PortfoliosIndex>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="display:flex;flex-wrap:wrap;width:90%;">
          <!-- 体检科室-->
          <el-col style="width:724px!important;">
            <el-form-item label="收费人员" style="width:100%;">
              <el-select class="ms-select" style="width:100%;" popper-class="ms-select-popper" v-model="msForm.chgPerUidList" placeholder="请选择" multiple>
                <el-option v-for="item in chgPerList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="statis-department-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-department-index-result-table">
        <div class="tableBox">
          <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template slot-scope="scope">
                <template v-if="header.prop === 'userNo'">{{ scope.row.userNo }}</template>
                <template v-if="header.prop === 'requestIp'">{{ scope.row.requestIp }}</template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <div class="page-box">
          <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
    <ExportSetting ref="exportSetting" :deptList="deptList"></ExportSetting>
  </div>
</template>

<script>
import ExportSetting from './components/ExportSetting.vue'
import Dayjs from 'dayjs'
export default {
  name: 'StatisDepartmentIndex',
  components: {
    ExportSetting
  },
  // 定义属性
  data() {
    return {
      menuCode: '18f0fd9039027a41',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'kshjdc', disabled: false },
        { name: 'dcpz', disabled: false }
      ],
      msForm: { insUnitUid: '', peDateStart: '', peDateEnd: '', chgTimeStart: '', chgTimeEnd: '', adminDeptUidList: [], bhkcombiIdList: [], chgPerUidList: [] },
      rules: {},
      physicalDepartmentList: [],
      fkByAdminDeptIdList: [],
      chgTypeList: [
        { codeName: 'aaa', codeNo: '111' },
        { codeName: 'aaa', codeNo: '222' }
      ],
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'adminDeptName', label: '行政科室', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'deptName', label: '体检科室', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'examDoctorName', label: '检查医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgPer', label: '收费人', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkitmcombiName', label: '项目组合', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPrice', label: '原价', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'allCount', label: '人次', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'benchPriceSum', label: '原价合计', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmount', label: '协议金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '应收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amountPaid', label: '实收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 30,
      total: 0,
      deptList: [],
      chgPerList: []
    }
  },
  // 方法集合
  methods: {
    getRecUserList() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: '28a16c28f4048fa5' }, true, true, data => {
        this.chgPerList = data.userInfoList
      })
    },
    dcpz() {
      this.$refs.exportSetting.setShow([])
    },
    eventConfirm() {
      const arr = this.$refs.portfoliosIndex.getCheckDataList()
      this.msForm.bhkcombiIdList = arr.map(it => it.combiId)
    },
    //获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/findDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.deptList = data.deptList
        }
      })
    },
    // 查询
    cx() {
      this.currentPage = 1
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/statisticsBhkChgCount-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.total = data.bhkCountList.length
        this.pageData = JSON.parse(JSON.stringify(data.bhkCountList))
        this.getCurrentPageData()
      })
    },
    // 分页查询
    getCurrentPageData() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
      this.$refs.tableref.bodyWrapper.scrollTop = 0
    },
    // 导出
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/generateStatisticsBhkChgCountExportUid-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        } else {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`科室工作量统计${time}.xls`, this.api + '/npe/getStatisticsBhkChgCountExportExcel-0?uid=' + data.uid)
        }
      })
    },
    // 导出
    kshjdc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/generateStatisticsBhkChgCountExportUid-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)

        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        } else {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`科室合计导出${time}.xls`, this.api + '/npe/getStatisticsDeptCountExportExcel-0?uid=' + data.uid)
        }
      })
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
    // 收费日期
    chgDateChange() {
      this.msForm.chgTimeStart = this.$refs.chgDateChange.getDateStart()
      this.msForm.chgTimeEnd = this.$refs.chgDateChange.getDateEnd()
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
        this.cx()
      })
    },
    // 获取行政科室
    getAdminDeptOpList() {
      this.$msSystem.get(
        this.api + '/npe/getAdminDeptOpList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.fkByAdminDeptIdList = data.adminDeptList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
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
    'msForm.deptIdList': {
      handler(v) {
        this.$refs.portfoliosIndex && this.$refs.portfoliosIndex.setClear()
        this.$refs.portfoliosIndex && this.$refs.portfoliosIndex.setData(v)
      },
      deep: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getDeptList()
    // 获取体检机构
    this.getPhysicalDepartmentList()
    //获取行政科室
    this.getAdminDeptOpList()
    //获取收费人列表
    this.getRecUserList()
    // 收费日期
    this.$refs.chgDateChange.setDate(this.$msSystem.formatDate(new Date().setHours(0, 0, 0, 0), 'YYYY-MM-DD HH:mm', 30, 'days'), this.$msSystem.formatDate(new Date().setHours(23, 59, 0, 0), 'YYYY-MM-DD HH:mm'))
    this.chgDateChange()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
.statis-department-index {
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
