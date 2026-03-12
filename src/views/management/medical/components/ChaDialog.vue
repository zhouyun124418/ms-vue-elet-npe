<template>
  <div>
    <el-dialog custom-class="ms-dialog standard-dialog" title="查漏列表" width="1330px" :visible.sync="dialogVisible" @open="open" :close-on-click-modal="false" top="5vh" @close="modelClose">
      <div class="content">
        <div class="query-box">
          <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
          <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
            <el-form-item style="margin-left:13px" label-width="60px" label="登记日期">
              <ms-date-range ref="msRegDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
            </el-form-item>
            <el-form-item style="margin-left:26px" label-width="60px" label="体检日期">
              <ms-date-range ref="msDhkDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
            </el-form-item>
            <el-form-item style="margin-left:13px" label-width="60px" label="体检类型">
              <ms-select-business-multiple ref="peTypeRef" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="220" clearable @eventChange="eventPetypeChange" placeholder="请选择"></ms-select-business-multiple>
            </el-form-item>
            <div>
              <el-form-item style="margin-left:13px" label-width="60px" label="用人单位">
                <!-- <enterprise-index :innerWidth="769" ref="enterpriseRef" @eventConfirm="eventCrptChange" placeholder="请选择" clearable></enterprise-index> -->
                <export-company-index :innerWidth="769" ref="enterpriseRef" @eventConfirm="eventCrptChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
              </el-form-item>
              <el-form-item style="margin-left:13px" label-width="60px" label="在岗状态" v-if="isShowState">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" placeholder="请选择" clearable multiple style="width: 220px !important;">
                  <el-option v-for="item in wrkstaList" :key="item.value" :label="item.wrksta" :value="item.wrkstaCode"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div>
              <el-form-item style="margin-left:13px" label-width="60px" label="体检套餐">
                <!-- <select-medical-plan-index class="plan-medical" ref="planRef" v-model="msForm.bhkschIdList" :ginsengInfo="ginsengInfo"></select-medical-plan-index> -->
                <SelectPlan class="plan-medical" ref="planRef" v-model="msForm.bhkschIdList" :ginsengInfo="ginsengInfo"></SelectPlan>
              </el-form-item>
              <el-button class="ms-button ms-button-text-icon-28" style="width: 80px !important;" icon="iconfont icon_op-Search-F" @click="search">检索</el-button>
            </div>
          </el-form>
        </div>
        <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
        <div class="table-box">
          <el-table class="ms-table" row-key="rid" :data="tableData" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @row-dblclick="eventDbClick">
            <template slot="empty">
              <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'peDateStart' || header.prop === 'peDateEnd'">{{ getTime(scope.row[header.prop]) }}</template>
                <template v-else>{{ scope.row[header.prop] !== undefined ? scope.row[header.prop] : '--' }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <div style="text-align:center;border-top:1px solid #c6cfde">
          <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="msForm.pageSize" :current-page.sync="msForm.currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" :disabled="tableData.length == 0" @click="exportExcel">导出</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      </span>
    </el-dialog>

    <el-dialog custom-class="ms-dialog standard-dialog" title="详细列表" width="1330px" :visible.sync="detailDialogVisible" :close-on-click-modal="false" top="5vh" @open="openOne">
      <div class="content">
        <div class="table-box">
          <el-table class="ms-table" row-key="rid" :data="tableDataOne" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRefOne], tableHeaderListOne, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRefOne] && $refs[tableSortRefOne].eventShowTh(event)" highlight-current-row>
            <template slot="empty">
              <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderListOne" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'rcdDate' || header.prop === 'peDate'">{{ getTime(scope.row[header.prop]) }}</template>
                <template v-else>{{ scope.row[header.prop] !== undefined ? scope.row[header.prop] : '--' }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRefOne" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRefOne], tableHeaderListOne, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <div style="text-align:center;border-top:1px solid #c6cfde">
          <el-pagination class="ms-pagination" background @current-change="currentChangeOne" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="detailForm.pageSize" :current-page.sync="detailForm.currentPage" :total="totalOne">
            <span>查询到 {{ totalOne }} 条记录</span>
          </el-pagination>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="detailDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'

import SelectPlan from '@/views/statis/export/components/selectPlan.vue'
export default {
  name: '',
  components: { SelectPlan },
  props: {
    // 是否显示在岗状态
    isShowState: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableSortRefOne: 'tableSort_' + this.$msSystem.uuid(),
      tableKeyOne: this.$msSystem.uuid(),
      dialogVisible: false,
      msForm: {
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        crptIdList: [],
        bhkschIdList: [],
        workStateCodeList: [],
        pageSize: 18,
        currentPage: 1,
        peTypeList: []
      },
      ginsengInfo: {
        peType: null,
        crptId: '',
        workState: ''
      },
      tableHeaderList: [
        { prop: 'crptName', label: '用人单位', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateStart', label: '初次体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateEnd', label: '末次体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'wdyCnt', label: '未打印', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'wzjCnt', label: '未主检', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'missItmCnt', label: '体检中', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'wtjCnt', label: '未体检', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true }
      ],
      tableHeaderListOne: [
        { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peTypes', label: '体检类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '用人单位', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progName', label: '套餐', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rcdDate', label: '登记日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workStateName', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'statusName', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      wrkstaList: [],
      tableData: [],
      detailForm: {
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        crptIdList: [],
        bhkschIdList: [],
        workStateCodeList: [],
        pageSize: 18,
        currentPage: 1
      },
      total: 0,
      totalOne: 0,
      detailDialogVisible: false,
      tableDataOne: []
    }
  },
  watch: {
    'msForm.workStateCodeList'(newValue) {
      this.ginsengInfo.workState = newValue.length > 0 ? newValue.join(',') : ''
    },
    'msForm.crptIdList'(newVal) {
      this.ginsengInfo.crptId = newVal.length > 0 ? newVal.join(',') : ''
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.peTypeRef && this.$refs.peTypeRef.getDataList()
      this.msForm.peTypeList = arr.map(e => e.key)
    },
    open() {
      this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, this.allWrkstaListSuccess)
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        Tools.peTypeList(this, data => {
          this.$refs.peTypeRef && this.$refs.peTypeRef.setDataList(data)
        })
      })
    },
    openOne() {
      this.$msSystem.tableHeaderInit(this, this.tableSortRefOne, 'tableHeaderListOne', () => (this.tableKeyOne = this.$msSystem.uuid()))
      this.getDetail()
    },

    eventDbClick(row) {
      this.detailForm.crptIdList = [row.crptId]
      this.detailDialogVisible = true
    },
    getTime(time) {
      return time ? time.split(' ')[0] : '--'
    },
    search(flage = true) {
      this.$store.commit('ROUTER_LOADING', true)
      this.msForm.rcdDateStart = this.$refs.msRegDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.msRegDateRange.getDateEnd()
      this.msForm.peDateStart = this.$refs.msDhkDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.msDhkDateRange.getDateEnd()
      this.msForm.peTypeList = this.msForm.peTypeList && this.msForm.peTypeList.length > 0 ? this.msForm.peTypeList : null

      if (flage) {
        this.msForm.currentPage = 1
      }
      this.$msSystem.postJson(
        this.api + '/npe/getBhkrptStatList-1',
        {
          ...this.msForm
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.total = res.tdTjBhkrptStatCount
          this.tableData = res.tdTjBhkrptStatList
          this.detailForm = JSON.parse(JSON.stringify(this.msForm))
        }
      )
    },

    getDetail(flage = true) {
      this.$store.commit('ROUTER_LOADING', true)
      if (flage) {
        this.detailForm.currentPage = 1
      }
      this.$msSystem.postJson(
        this.api + '/npe/getBhkrptStatDetail-1',
        {
          ...this.detailForm
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.totalOne = res.tdTjBhkrptDetailCount
          this.tableDataOne = res.tdTjBhkrptDetailList
        }
      )
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.search(false)
    },
    allWrkstaListSuccess(data) {
      if (data.type !== '00') return
      this.wrkstaList = data.wrkstaList || []
    },
    eventCrptChange() {
      const list = this.$refs.enterpriseRef.getCheckDataList() || []
      this.msForm.crptIdList = list.map(it => it.rid)
    },
    exportExcel() {
      this.$msSystem.postJson(this.api + '/npe/getBhkrptStatExportUid-1', { ...this.msForm }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          this.$msSystem.downloadUrlFile(`查漏${time}.xls`, this.api + '/npe/getBhkrptStatExport-0?uid=' + data.uid)
        }
      })
    },
    currentChangeOne(val) {
      this.detailForm.currentPage = val
      this.getDetail(false)
    },
    modelClose() {
      this.$refs.msRegDateRange.setDate('', '')
      this.$refs.msRegDateRange.setDate('', '')
      this.$refs.msDhkDateRange.setDate('', '')
      this.$refs.msDhkDateRange.setDate('', '')
      this.$refs.enterpriseRef.setClear()
      this.$refs.planRef.setPackageRid([])
      Object.assign(this.$data, this.$options.data.call(this))
      this.tableData = []
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .ms-query-form {
    margin-top: 12px;
  }
  /deep/.plan-medical {
    .select-medical-plan-select {
      width: 769px !important;
      .el-input {
        .el-input__inner {
          width: 769px !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
          border-top-right-radius: 0 !important;
          border-bottom-right-radius: 0 !important;
        }
      }
    }
  }
  .table-box {
    flex: 1;
    height: 0;
  }
}
</style>
