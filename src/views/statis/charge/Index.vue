<template>
  <!-- 收费信息查询 -->
  <div class="statis-charge-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @ckxq="ckxq" @dc="dc" @mbpz="dyTempaltePz" @eventExit="eventExit"></action-index>
    <div class="statis-charge-index-container">
      <!-- 左侧查询 -->
      <div class="statis-charge-index-container-search">
        <ms-headline title="检索条件" style="height:34px;!important" slotLayout="right"></ms-headline>
        <div class="statis-charge-index-container-search-detail">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 票据号码 -->
            <el-form-item label="票据号码" prop="deptId">
              <el-input class="ms-input" style="width:120px!important;" v-model="msForm.chgNoStart" placeholder="请输入内容" clearable></el-input>
              <span style="display:inline-block;width:8px;height:1px;background:black;margin:0px 4px;vertical-align: middle !important;"></span>
              <el-input class="ms-input" style="width:120px!important;" v-model="msForm.chgNoEnd" placeholder="请输入内容" clearable></el-input>
            </el-form-item>
            <!-- 收费部门 -->
            <el-form-item label="收费部门" prop="">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.deptUidList" placeholder="请选择" multiple>
                <el-option v-for="item in fkByAdminDeptIdList" :key="item.rid" :label="item.deptName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>

            <!-- 收费人员 -->
            <el-form-item label="收费人员" prop="personName">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.chgPerUidList" placeholder="请选择" multiple>
                <el-option v-for="item in chgPerList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>

            <!-- 缴费单位 -->
            <el-form-item label="缴费单位" prop="">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.payTitleLike" placeholder="" clearable></el-input>
            </el-form-item>

            <!-- 收费日期 -->
            <el-form-item label="收费日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>

            <!-- 票据状态 -->
            <el-form-item label="票据状态">
              <el-checkbox-group v-model="msForm.billStateList">
                <el-checkbox class="ms-checkbox" label="0">正常</el-checkbox>
                <el-checkbox class="ms-checkbox" label="1">作废</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <!-- 收费方式 -->
            <el-form-item label="收费方式">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.chgTypeList" placeholder="请选择" multiple>
                <el-option v-for="item in chgTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
              </el-select>
            </el-form-item>

            <!-- 体检类型 -->
            <el-form-item label="体检类型">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" multiple>
                <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>

            <!-- 体检编号 -->
            <el-form-item label="体检编号">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.bhkCode" placeholder="请输入内容" clearable></el-input>
            </el-form-item>

            <!-- 通知单号 -->
            <el-form-item label="通知单号">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.chgdhxCode" placeholder="请输入内容" clearable></el-input>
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
      <div class="statis-charge-index-container-table">
        <ms-headline title="检索结果" style="height:34px;!important" slotLayout="right"></ms-headline>
        <div class="statis-charge-index-container-table-detail">
          <div class="tableBox">
            <!-- 全选表格 -->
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
                  <template v-if="header.prop === 'billType'">{{ scope.row.billType == 1 ? '发票' : '收据' }}</template>
                  <template v-else-if="header.prop === 'chgTime'">
                    {{ scope.row.chgTime && scope.row.chgTime.slice(0, 10) }}
                  </template>
                  <template v-else-if="header.prop === 'billState'">{{ scope.row.billState == 0 ? '正常' : '作废' }}</template>
                  <template v-else-if="header.prop === 'refundTime'">
                    {{ scope.row.refundTime && scope.row.refundTime.slice(0, 10) }}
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
      <Detail ref="chargedetail"></Detail>
    </div>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Detail from './components/detail'

export default {
  name: 'StaticChargeIndex',
  components: {
    Detail
  },
  data() {
    return {
      menuCode: '0718a64f777a42ef',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'ckxq', chineseaname: '查看详情', ico: require('@/assets/ico/ic_yulan.png'), disabled: false },
        { name: 'dc', disabled: false, btncode: '21eec025b3506c3f' },
        { name: 'mbpz', disabled: true }
      ],
      msFastreport: 'charge' + this.$msSystem.uuid(),
      rid: null,
      msForm: {
        chgNoStart: '',
        chgNoEnd: '',
        deptUidList: [],
        chgPerUidList: [],
        payTitleLike: '',
        chgDateStart: '',
        chgDateEnd: '',
        billStateList: [],
        chgTypeList: [],
        peTypeList: [],
        bhkCode: '',
        chgdhxCode: ''
      },
      rules: {},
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
        { prop: 'chgNo', label: '票据号码', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'billType', label: '票据类型', width: '80', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTime', label: '收费日期', width: '100', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'payTitle', label: '缴费单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgAmo', label: '票据金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgTypeName', label: '收费方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgPer', label: '收费人员', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'billState', label: '票据状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundTypeName', label: '退款方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundPer', label: '作废人', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'refundTime', label: '作废时间', width: '100', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personBhkCode', label: '体检编号', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgdhxCode', label: '通知单号', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'rmk', label: '备注', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
      ]
    }
  },
  methods: {
    // 发票、收据打印模板配置
    async dyTempaltePz() {
      const data = {
        api: '/npe/printChg-1',
        params: { rid: this.rid }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    // 发票、收据打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    cx() {
      this.searchTableList(1, true)
    },
    // 查看详情
    ckxq() {
      this.$refs.chargedetail.showDialog(this.rid)
    },
    // 导出
    dc() {
      const ridList = []
      this.checkedList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(this.api + '/npe/chgRecordExportUid-1', { ridList }, true, true, this.chgRecordExportUidSuccess)
    },
    chgRecordExportUidSuccess(data) {
      if (data.type === '00') {
        const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
        this.$msSystem.downloadUrlFile(`收费信息查询${time}.xls`, this.api + '/npe/chgRecordExport-0?uid=' + data.uid)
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
      this.msForm.chgDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.chgDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 点击当前行
    rowclick(row) {
      this.rid = row.rid
    },
    // 双击当前行
    eventRowClick(row) {
      this.$refs.chargedetail.showDialog(row.rid)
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
      this.$refs.msForm.validate(val => {
        if (val) {
          this.olddeptId = this.msForm.deptId
          this.$store.commit('ROUTER_LOADING', true)
          this.currentPage = currentPage
          this.$msSystem.postJson(this.api + '/npe/findChgRecordList-1', { currentPage: this.currentPage, ...this.msForm }, true, true, this.searchTableListSuccess, this.error, { clear })
        }
      })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.chgList || [], data.count, clear)
        this.pageSize = data.pageSize
        this.total = data.count
        this.noPinrt = data.noPinrt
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
      this.$msSystem.postJson(this.api + '/npe/findChgRecordList-1', { ...this.msForm }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.chgList || [])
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
        if (newVal.length == 0) {
          this.layoutActionList[2].disabled = true
        } else {
          this.layoutActionList[2].disabled = false
        }
      },
      immediate: true
    },
    rid: {
      handler(newVal) {
        if (newVal !== null) {
          this.layoutActionList[1].disabled = false
          this.layoutActionList[3].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
          this.layoutActionList[3].disabled = true
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
    // 获取行政科室
    this.$msSystem.get(
      this.api + '/npe/getAdminDeptOpList-1',
      {},
      true,
      true,
      data => {
        if (data.type === '00') {
          this.fkByAdminDeptIdList = data.adminDeptList
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      },
      this.onError
    )
    // 获取收费人员
    this.$msSystem.get(
      this.api + '/npe/getRecUserList-1',
      { menuCode: '28a16c28f4048fa5' },
      true,
      true,
      data => {
        this.chgPerList = data.userInfoList
      },
      this.onError
    )
    // 获取收费方式
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, success => {
      const arr = []
      const list = []
      let codeNo = ''
      // 收费方式
      success.forEach(obj => {
        if (obj.codeLevelNo !== obj.codeNo) {
          arr.push(obj)
        }
        if (obj.codeName == '即时到账') {
          codeNo = obj.codeNo
        }
      })
      //退款方式
      arr.forEach(obj => {
        if (obj.codeLevelNo.indexOf(codeNo) !== -1) {
          list.push(obj)
        }
      })
      this.chgTypeList = arr
      this.typeList = list
    })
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
// /deep/.el-table .cell {
// white-space: nowrap;
// }
/deep/.el-table__body {
  overflow: hidden !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

.statis-charge-index {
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
