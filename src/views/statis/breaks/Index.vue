<template>
  <!-- 减免信息查询 -->
  <div class="statis-breaks-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>
    <div class="statis-breaks-index-container">
      <!-- 左侧查询 -->
      <div class="statis-breaks-index-container-search">
        <ms-headline title="检索条件" style="height:34px;!important" slotLayout="right"></ms-headline>
        <div class="statis-breaks-index-container-search-detail">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 体检编号 -->
            <el-form-item label="体检编号">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.bhkCode" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <!-- 通知单号 -->
            <el-form-item label="通知单号">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.chgdhxcod" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <!-- 减免日期 -->
            <el-form-item label="减免日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>
            <!-- 减免申请人 -->
            <el-form-item label="减免申请人" prop="">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.applyEmpUidList" placeholder="请选择" multiple>
                <el-option v-for="item in fkByAdminDeptIdList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>

            <!-- 企业名称 -->
            <el-form-item label="企业名称" prop="personName">
              <unit-index ref="breakref" :innerWidth="256" @eventCrptChange="getOrganData"></unit-index>
            </el-form-item>

            <!-- 审核状态 -->
            <el-form-item label="审核状态" v-if="ifChgDrtNeedReview">
              <el-checkbox-group v-model="msForm.drtctgslist">
                <el-checkbox class="ms-checkbox" label="0">待审核</el-checkbox>
                <el-checkbox class="ms-checkbox" label="1">审核通过</el-checkbox>
                <el-checkbox class="ms-checkbox" label="2">审核退回</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="searchTableList(1, true)">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
      </div>

      <!-- 右侧表格 -->
      <div class="statis-breaks-index-container-table">
        <ms-headline title="检索结果" style="height:34px;!important" slotLayout="right"></ms-headline>
        <div class="statis-breaks-index-container-table-detail">
          <div class="tableBox">
            <!-- 表格 -->
            <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @row-click="rowclick" @row-dblclick="eventRowClick">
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
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'chgdhxcod'">{{ scope.row.chgdhxcod }}</template>
                  <template v-else-if="header.prop === 'crpdrt'">
                    {{ scope.row.crpdrt == 0 ? '预付费减免' : scope.row.crpdrt == 1 ? '后付费减免' : '通知单减免' }}
                  </template>
                  <template v-else-if="header.prop === 'reduDiscnt'">{{ scope.row.reduDiscnt }}%</template>

                  <template v-else-if="header.prop === 'drtctg'">
                    {{ scope.row.drtctg == 0 ? '待审核' : scope.row.drtctg == 1 ? '审核通过' : '审核退回' }}
                  </template>
                  <template v-else-if="header.prop === 'submitDate'">
                    {{ scope.row.submitDate && scope.row.submitDate.slice(0, 10) }}
                  </template>
                  <template v-else-if="header.prop === 'adtdat'">
                    {{ scope.row.adtdat && scope.row.adtdat.slice(0, 10) }}
                  </template>
                  <template v-else>
                    {{ scope.row[header.prop] }}
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <el-pagination class="ms-pagination  ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'StaticBreaksIndex',
  data() {
    return {
      menuCode: '5476c075f5ca2bf1',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false, btncode: 'e72052931d5eb815' }
      ],
      msForm: {
        bhkCode: '',
        chgdhxcod: '',
        submitDateStart: '',
        submitDateEnd: '',
        applyEmpUidList: '',
        applyEmpUid: '',
        crptId: '',
        drtctgs: '',
        drtctgslist: []
      },
      rules: {},
      ifChgDrtNeedReview: '',
      fkByAdminDeptIdList: [],
      chgPerList: [],
      chgTypeList: [],
      peTypeList: [],
      // 全选表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedList: [], //选中的数据集合
      tableHeaderList: [
        { prop: 'chgdhxcod', label: '通知单号/体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'bhkCode', label: '体检编号', width: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crpdrt', label: '减免类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '企业名称/人员姓名', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'personName', label: '人员姓名', width: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'benchPriceTotal', label: '原价', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmountTotal', label: '协议金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'amoutReceivableTotal', label: '应收金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reduAmountTotal', label: '减免金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reduDiscnt', label: '折扣率', width: '70', minWidth: '70', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'applyEmp', label: '减免申请人', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'submitDate', label: '减免日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'drtctg', label: '审核状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'adtEmp', label: '审核人', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'adtdat', label: '审核日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true }
      ]
    }
  },
  computed: {},
  methods: {
    // cx
    cx() {
      this.searchTableList(1, true)
    },
    // 导出
    dc() {
      const ridList = []
      this.checkedList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(this.api + '/npe/generateChgdrtExportUid-1', { ridList }, true, true, this.chgRecordExportUidSuccess)
    },
    chgRecordExportUidSuccess(data) {
      if (data.type === '00') {
        const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
        this.$msSystem.downloadUrlFile(`减免信息查询${time}.xls`, this.api + '/npe/getChgdrtExportExcel-0?uid=' + data.uid)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 收费日期
    eventDateChange() {
      this.msForm.submitDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.submitDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 企业名称
    getOrganData() {
      this.msForm.crptId = this.$refs['breakref']?.getCrpt()?.rid
    },
    // 点击当前行
    rowclick(row) {},
    // 双击当前行
    eventRowClick(row) {},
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
      this.$refs.msForm.validate(val => {
        if (val) {
          this.olddeptId = this.msForm.deptId
          this.$store.commit('ROUTER_LOADING', true)
          this.currentPage = currentPage
          this.msForm.drtctgs = this.msForm.drtctgslist.join(',')
          this.msForm.applyEmpUid = this.msForm.applyEmpUidList.join(',')
          delete this.msForm.drtctgslist
          delete this.msForm.applyEmpUidList
          const params = { ...this.msForm }
          if (!this.ifChgDrtNeedReview) {
            delete params.drtctgs
          }
          this.$msSystem.get(this.api + '/npe/getChgdrtQueryList-1', { currentPage: this.currentPage, ...params }, true, true, this.searchTableListSuccess, this.error, { clear })
        }
      })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        data.chgdrtList.forEach(obj => {
          if (!obj.chgdhxcod && obj.bhkCode) {
            obj.chgdhxcod = obj.bhkCode
          }
          if (!obj.crptName && obj.personName) {
            obj.crptName = obj.personName
          }
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.chgdrtList || [], data.chgdrtCount, clear)
        this.pageSize = data.pageSize
        this.total = data.chgdrtCount
        this.ifChgDrtNeedReview = data.ifChgDrtNeedReview
        this.$set(this.msForm, 'drtctgslist', this.msForm.drtctgs !== '' ? this.msForm.drtctgs.split(',') : [])
        this.$set(this.msForm, 'applyEmpUidList', this.msForm.applyEmpUid ? this.msForm.applyEmpUid.split(',') : [])
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.msForm.drtctgs = this.msForm.drtctgslist.join(',')
      this.msForm.applyEmpUid = this.msForm.applyEmpUidList.join(',')
      delete this.msForm.drtctgslist
      delete this.msForm.applyEmpUidList
      const params = { ...this.msForm }
      if (!this.ifChgDrtNeedReview) {
        delete params.drtctgs
      }
      this.$msSystem.get(this.api + '/npe/getChgdrtQueryList-1', { ...params }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.chgdrtList || [])
        this.$set(this.msForm, 'drtctgslist', this.msForm.drtctgs !== '' ? this.msForm.drtctgs.split(',') : [])
        this.$set(this.msForm, 'applyEmpUidList', this.msForm.applyEmpUid ? this.msForm.applyEmpUid.split(',') : [])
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
  watch: {
    checkedList: {
      handler(newVal) {
        if (newVal.length > 0) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
      },
      immediate: true
    },
    ifChgDrtNeedReview: {
      handler(newV) {
        // 减免不需要审核:删除审核状态，审核人,审核日期
        if (!newV) {
          this.tableHeaderList = this.tableHeaderList.filter(obj => {
            return ['drtctg', 'adtEmp', 'adtdat'].indexOf(obj.prop) == -1
          })
        }
        this.$nextTick(() => {
          this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
        })
      }
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // // 表格列选项初始化
    // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss'))
    this.eventDateChange()

    // 减免申请人fkByAdminDeptIdList
    this.$msSystem.get(
      this.api + '/npe/getRecUserList-1',
      { menuCode: 'dd1187af902fbb72' },
      true,
      true,
      data => {
        if (data.type === '00') {
          this.fkByAdminDeptIdList = data.userInfoList
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      },
      this.error
    )

    this.searchTableList(1, true)
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body {
  overflow: hidden !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
.statis-breaks-index {
  display: flex !important;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-container {
    flex: 1;
    display: flex;
    &-search {
      flex: 0 0 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      &-detail {
        margin-top: 8px;
        .searchbtn {
          margin-left: 19px;
          width: 307px;
        }
      }
    }
    &-table {
      display: flex !important;
      flex-direction: column !important;
      flex: 1;
      &-detail {
        position: relative;
        flex: 1;
        height: 0;
        .tableBox {
          position: absolute;
          width: 100%;
          height: 100%;
        }
      }
    }
    .page-box {
      border-top: 1px solid #c6cfde;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
}
</style>
