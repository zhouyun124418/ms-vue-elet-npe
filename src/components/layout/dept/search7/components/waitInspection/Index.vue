<template>
  <div class="wait-inspection-index">
    <el-dialog ref="elDialog" custom-class="ms-dialog" title="添加我的待检记录" width="820px" top="0" :visible.sync="waitVisible" :close-on-click-modal="false" @closed="cancel" v-el-drag>
      <el-form style="width:100%; height:100%; padding-top: 12px;" class="ms-form" key="waitForm" ref="waitForm" :model="waitForm" label-position="right" submit.native.prevent>
        <el-form-item label="体检结果" label-width="70px">
          <el-radio-group class="ms-radio-group" v-model="waitForm.deptSearchState">
            <el-radio class="ms-radio" label="1" @click.native.stop="changeEvent('1', $event)">全部合格</el-radio>
            <el-radio class="ms-radio" label="2" @click.native.stop="changeEvent('2', $event)">带不合格</el-radio>
            <el-radio class="ms-radio" label="3" @click.native.stop="changeEvent('3', $event)">复检</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="70px" label="人员姓名">
          <el-input style="width:160px !important;" class="ms-input" v-model.trim="waitForm.personNameLike" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="在岗状态">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="waitForm.workStateList" placeholder="请选择" clearable multiple style="width: 220px !important;">
            <el-option v-for="item in wrkstaList" :key="item.value" :label="item.wrksta" :value="item.wrkstaCode"></el-option>
          </el-select>
        </el-form-item>
        <br />
        <el-form-item label="企业名称" label-width="70px">
          <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="622" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
        </el-form-item>
        <br />
        <el-form-item label-width="70px" label="体检套餐">
          <cascaderPlanIndex ref="planRef" v-model="waitForm.bhkschIdList" :ginsengInfo="ginsengInfo"></cascaderPlanIndex>
        </el-form-item>
        <el-form-item label-width="70px" label="体检编号">
          <el-input class="ms-input" v-model="waitForm.bhkCodeStart" placeholder="请输入" style="width:140px !important" clearable @keyup.enter.native="eventSearch"></el-input>
          <div class="ms-date-range-line"></div>
          <el-input class="ms-input" v-model="waitForm.bhkCodeEnd" placeholder="请输入" style="width:140px !important" clearable @keyup.enter.native="eventSearch"></el-input>
        </el-form-item>
        <br />
        <el-form-item label-width="70px" label="登记日期">
          <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
        </el-form-item>
        <el-form-item label-width="70px" label="体检日期">
          <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="140" :ifSeconds="false" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
        </el-form-item>
        <el-button style="margin-left:14px;" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="currentChange(1)">检索</el-button>
      </el-form>
      <el-divider class="ms-divider"></el-divider>
      <el-table class="ms-table" style="width: 100%;" height="400" :max-height="maxHeight" ref="tableRef" row-key="rid" :data="dataList" highlight-current-row border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index style="min-height: 200px !important;" :type="1"></empty-index>
        </template>
        <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'personName'">
              {{ scope.row.personName || '--' }}
              <span v-if="scope.row.peType == 4" style="padding: 1px 3px;font-size: 12px;color: #fff;background: #2683EB;border-radius: 5px;">放射</span>
            </template>
            <template v-else>{{ scope.row[header.prop] || '--' }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination ms-small-pagination" small @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
      </el-pagination>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmWait">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'WaitInspectionIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      checkboxRef: 'checkboxRef_welfare_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_welfare_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'bhkCode', label: '体检编号', width: '180', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
        { prop: 'perCrptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'progName', label: '套餐名称', headerAlign: 'center', align: 'left', resizable: false },
        { prop: 'workStateName', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: false }
      ],
      waitVisible: false,
      total: 0,
      currentPage: 1,
      pageSize: 18,
      waitForm: {
        peTypeList: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
        deptSearchState: '1',
        crptIdList: [], //用人单位id
        bhkCodeStart: '', //起始体检编号
        bhkCodeEnd: '', //结束体检编号
        peDateStart: this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD'), //体检开始日期
        peDateEnd: this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD'), //体检结束日期
        rcdDateStart: this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD'), //登记开始日期
        rcdDateEnd: this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD'), //登记结束日期
        personNameLike: '', //人员姓名
        bhkschIdList: [], //体检套餐id
        workStateList: []
      },
      dataList: [],
      selectedDataList: [],
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      wrkstaList: [],
      maxHeight: 500
    }
  },
  created() {
    this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, this.allWrkstaListSuccess)
  },
  watch: {},
  mounted() {
    this.$msBases.listenDocumentWH(this.$refs.elDialog.$el, this.dialogCallback)
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    dialogCallback(_, offsetHeight) {
      this.maxHeight = 500
      this.$nextTick(() => {
        const dialogHeight = this.$refs.elDialog.$el.firstChild.offsetHeight
        if (offsetHeight >= dialogHeight) {
          const top = (offsetHeight - dialogHeight) / 2
          this.$refs.elDialog.$el.firstChild.style.top = `${top}px`
        } else {
          this.maxHeight = offsetHeight - 40 - 280
          this.$refs.elDialog.$el.firstChild.style.top = '20px'
        }
      })
    },
    allWrkstaListSuccess(data) {
      if (data.type !== '00') return
      this.wrkstaList = data.wrkstaList || []
    },
    getRowKey(row) {
      return row.bhkId + row.peType
    },
    // 登记日期、体检日期初始化
    async initDate() {
      this.waitForm.peDateStart = this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD')
      this.waitForm.peDateEnd = this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD')
      this.waitForm.rcdDateStart = this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD')
      this.waitForm.rcdDateEnd = this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD')
      await this.$nextTick()
      this.$refs.registerDateRange && this.$refs.registerDateRange.setDate(this.waitForm.rcdDateStart, this.waitForm.rcdDateEnd)
      this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate(this.waitForm.peDateStart, this.waitForm.peDateEnd)
    },
    // 打开弹框列表
    async setWaitShow() {
      this.waitVisible = true
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.$refs.companySelect.setEchoCheckDataCodeList(this.waitForm.crptIdList)
      })
      await this.initDate()
      // 获取待检列表
      await this.eventSearch(true)
      // 获取企业列表
      await this.getAllCrptList()
    },
    // 获取企业列表
    getAllCrptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return
        const crptList = data.crptList.map(e => {
          e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
          return e
        })
        this.$refs.companySelect.setLinearDataList(crptList)
      })
    },
    // 确认
    confirmWait() {
      if (!this.selectedDataList.length) return
      const data = {
        dgnList: [],
        ifLock: true
      }
      data.dgnList = this.selectedDataList.map(e => ({
        peType: e.peType,
        bhkId: e.bhkId
      }))

      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/lockDgnPerson-1',
        data,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.waitVisible = false
            const mess = !data.errorList.length ? data.mess : data.errorList.join('\n')
            this.$msSystem.message(mess, 'success')
            this.$emit('addSuccess')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        () => {
          this.$msSystem.message(data.mess, 'error')
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    // 取消
    cancel() {
      this.waitVisible = false
    },
    // 登记日期选择
    eventRegisterChange() {
      this.waitForm.rcdDateStart = this.$refs.registerDateRange.getDateStart()
      this.waitForm.rcdDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.waitForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.waitForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    // 企业选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      if (companyArr && companyArr.length > 0) {
        this.waitForm.crptIdList = companyArr.map(item => {
          return item.rid
        })
      } else {
        this.waitForm.crptIdList = []
      }
      this.ginsengInfo.crptId = this.waitForm.crptIdList.join(',')
      this.$refs.planRef.packageRids = []
    },
    // 体检结果切换
    changeEvent(index, e) {
      this.waitForm.deptSearchState = index
      this.eventSearch(true)
    },
    // 检索
    eventSearch(clear = true) {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.currentPage = 1
      }
      const param = {
        ...this.waitForm,
        pageSize: this.pageSize,
        currentPage: this.currentPage
      }
      this.$msSystem.postJson(
        this.api + '/npe/getLockDgnInfoList-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.total = data.count
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.tjDgnExpList, data.count, clear)
        },
        this.error,
        { clear }
      )
    },
    // 当前页改变事件
    currentChange(val) {
      this.currentPage = val
      this.eventSearch(false)
    },
    //获取选中的项
    getCheckDataList() {
      this.selectedDataList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },

    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        ...this.waitForm,
        pageSize: this.pageSize
      }
      this.$msSystem.postJson(this.api + '/npe/getLockDgnInfoList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.total = data.count
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tjDgnExpList || [])
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    //获取选中的项
    getCheckDataList() {
      this.selectedDataList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    }
  }
}
</script>

<style lang="less" scoped>
.ms-divider.el-divider--horizontal {
  margin: 0 !important;
}
</style>
