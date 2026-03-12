<template>
  <!-- 监护卡 -->
  <div class="statisguardiancard-index">
    <frprint :ref="frprint"></frprint>
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @cx="eventSearch" @xz="eventAdd" @dy="eventDy" @yl="eventYl" @xg="eventUpdate" @quxiao="eventCancel" @sc="eventDelete" @tj="eventSave" @eventExit="eventExit" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter"></action-index>
    <div class="statisguardiancard-index-main">
      <div class="aside">
        <ms-headline title="检索条件" slotLayout="right"></ms-headline>
        <el-form class="ms-form" key="queryForm" label-position="right" ref="queryForm" :model="queryForm" label-width="70px" style="padding-top:8px">
          <el-form-item label="体检机构">
            <el-select class="ms-select ms-full-row-select" style="width:256px !important" popper-class="ms-select-popper" v-model="queryForm.insUnitUid" placeholder="请选择" clearable>
              <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="企业名称">
            <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
          </el-form-item>
          <el-form-item label="填卡日期">
            <ms-date-range ref="fillCardRef" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" @eventDateChange="eventDateChange"></ms-date-range>
          </el-form-item>
          <div style="margin-bottom:10px;text-align:center">
            <el-button class="ms-button ms-button-text-icon-28 search" style="width:290px !important" @click="eventSearch">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </div>
        </el-form>
        <div class="table-box">
          <el-table class="ms-table" ref="msTableRef" height="100%" style="width: 100%;" row-key="rid" :data="tableDataList" border stripe highlight-current-row @current-change="eventTableChange">
            <template slot="empty">
              <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
            </template>
            <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" :disabled="scope.row.ifDisabled" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="crptName" label="企业名称" header-align="center" align="left"></el-table-column>
            <el-table-column prop="fillDate" label="填卡日期" width="100" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.fillDate ? scope.row.fillDate.slice(0, 11) : '-' }}
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="queryForm.pageSize" :current-page.sync="queryForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
      <div class="section">
        <guardian-card ref="guardianCardRef" :physicalDepartmentList="physicalDepartmentList" :ifEdit="ifEdit"></guardian-card>
      </div>
    </div>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
  </div>
</template>

<script>
import GuardianCard from '@/views/statis/statisguardiancard/components/GuardianCard.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'statisGuardianCard',
  components: { GuardianCard },
  data() {
    return {
      menuCode: 'f9df1b772cbc25ea',
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: true },
        { name: 'sc', disabled: true },
        // { name: 'pdfdc', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      queryForm: {
        insUnitUid: '',
        crptIds: '',
        currentPage: 1,
        pageSize: 18,
        fillDateStart: '',
        fillDateEnd: ''
      },
      total: 0,
      physicalDepartmentList: [],
      tableDataList: [],
      checkList: [],
      ifEdit: true,
      selectRow: {},
      printList: {
        reportType: CodeEnum.REPORT_TYPE_57.key,
        requestmode: 'get',
        api: '/npe/printTjHarmCare-1',
        dataList: []
      }
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.getPhysicalDepartmentList()
    this.eventSearch()
  },
  watch: {
    checkList(list) {
      if (list.length > 0) {
        this.setDisabled(['sc', 'pdfdc', 'dy'])
      } else {
        this.setDisabledOne(['sc', 'pdfdc', 'dy'])
      }
    }
  },
  methods: {
    // 通知单打印模板配置
    dyTempaltePz() {
      const data = {
        requestmode: 'get',
        api: '/npe/printTjHarmCare-1',
        params: { rid: this.selectRow.rid }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 打印机设置
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_57.key])
    },
    eventSave() {
      this.$refs.guardianCardRef && this.$refs.guardianCardRef.save()
    },
    // 获取体检机构
    getPhysicalDepartmentList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.physicalDepartmentList = res.unitList
      })
    },
    eventDateChange() {
      this.queryForm.fillDateStart = this.$refs.fillCardRef.getDateStart()
      this.queryForm.fillDateEnd = this.$refs.fillCardRef.getDateEnd()
    },

    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList() || []
      this.queryForm.crptIds = list.length > 0 ? list.map(e => e.rid).join(',') : ''
    },

    setDisabled(arr) {
      this.layoutActionList.forEach(item => {
        if (arr.includes(item.name)) {
          item.disabled = false
        }
      })
    },
    setDisabledOne(arr) {
      this.layoutActionList.forEach(item => {
        if (arr.includes(item.name)) {
          item.disabled = true
        }
      })
    },

    eventSearch(flage = true) {
      if (flage) {
        this.queryForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTjHarmCareList-1',
        {
          ...this.queryForm
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, res.tjHarmCareList, res.tjHarmCareCount, flage)
          this.total = res.tjHarmCareCount
          this.layoutActionList = Object.assign([], this.$options.data.call(this)['layoutActionList'])
          this.ifEdit = true
          if (this.total > 0) {
            this.$refs.msTableRef.setCurrentRow(this.tableDataList[0])
            this.selectRow = this.tableDataList[0]
            this.setDisabled(['xg', 'yl', 'mbpz'])
            this.getDetail()
          } else {
            this.$refs.msTableRef.setCurrentRow(null)
            this.selectRow = {}
            this.ifEdit = true
            this.$refs.guardianCardRef.initForm()
          }
        }
      )
    },

    eventTableChange(row) {
      if (row.crptName == '新建监护卡') return
      if (this.ifEdit || this.ifModify()) {
        this.resetPage(() => {
          this.selectRow = row
          this.getDetail()
        })
        return
      }
      this.$msSystem
        .windowTop()
        .vm.$confirm('监护卡信息发生改变，是否切换？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.resetPage(() => {
            this.selectRow = row
            this.getDetail()
          })
        })
        .catch(() => {
          this.$refs.msTableRef.setCurrentRow(this.tableDataList[0])
        })
    },
    eventAdd() {
      this.tableDataList.unshift({
        rid: this.$msSystem.uuid(),
        crptName: '新建监护卡',
        fillDate: '',
        ifDisabled: true
      })
      this.$refs.msTableRef.setCurrentRow(this.tableDataList[0])
      this.ifEdit = false
      this.$refs.guardianCardRef.setData({
        insUnitName: '',
        insUnitUid: '',
        insUnitCode: '',
        crptId: '',
        crptName: '',
        crptCode: '',
        crptAddr: '',
        induClas: '',
        induClasLevel: '',
        econType: '',
        enteScale: '',
        postCode: '',
        linkMan: '',
        linkTel: '',
        worksNum: '',
        produceNum: '',
        conjobNum: '',
        peDateRange: '',
        fillUnit: '',
        fillUser: '',
        fillDate: '',
        tdTjHarmSituationList: []
      })
      this.setDisabledOne(['xg', 'xz', 'yl'])
      this.setDisabled(['tj', 'quxiao'])
    },

    eventDelete() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/deleteTjHarmCare-1',
        {
          ridStr: this.checkList.map(it => it.rid).join(',')
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.eventSearch()
        }
      )
    },

    eventDy() {
      this.printList.dataList = []
      this.checkList.forEach(item => {
        this.printList.dataList.push({
          params: {
            rid: item.rid
          }
        })
      })
      this.$refs[`${this.frprint}`].noshowpreview(this.printList)
    },
    eventYl() {
      this.printList.dataList = []
      this.printList.dataList.push({
        params: {
          rid: this.selectRow.rid
        }
      })
      this.$refs[this.frprint].showpreview(this.printList)
    },

    eventUpdate() {
      this.ifEdit = false
      this.setDisabled(['quxiao', 'tj'])
      this.setDisabledOne(['xg', 'xz', 'yl'])
    },

    eventCancel() {
      if (this.ifModify()) {
        this.resetPage(() => {
          this.getDetail()
        })
        return
      }
      this.$msSystem
        .windowTop()
        .vm.$confirm('监护卡信息发生改变，是否切换？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.resetPage(() => {
            this.getDetail()
          })
        })
        .catch(() => {})
    },
    resetPage(fun) {
      this.ifEdit = true
      this.setDisabled(['xg', 'xz', 'yl'])
      this.setDisabledOne(['quxiao', 'tj'])
      if (this.tableDataList[0].crptName == '新建监护卡') {
        this.tableDataList.shift()
        if (fun) {
          fun()
        } else {
          this.eventSearch(false)
        }
      } else {
        fun && fun()
      }
    },
    ifModify() {
      const sourceData = this.$refs.guardianCardRef.sourceData
      const formData = this.$refs.guardianCardRef.msForm
      return this.$msSm.md5(JSON.stringify(sourceData)) == this.$msSm.md5(JSON.stringify(formData))
    },

    getDetail() {
      this.$refs.guardianCardRef.setData(this.selectRow)
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.queryForm.currentPage = currentPage
      this.eventSearch(false)
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTjHarmCareList-1',
        {
          ...this.queryForm,
          currentPage: null
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, res.tjHarmCareList)
          this.getCheckDataList()
        }
      )
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.checkList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statisguardiancard-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    .aside {
      display: flex;
      flex-direction: column;
      width: 345px;
      height: 100%;
      border-right: 1px solid #d1d6df;
      .table-box {
        flex: 1;
        height: 0;
        border-top: 1px solid #d1d6df;
        border-bottom: 1px solid #d1d6df;
      }
    }
    .section {
      flex: 1;
      width: 0;
      height: 100%;
    }
  }
}
</style>
