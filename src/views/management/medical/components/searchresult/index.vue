<template>
  <div class="medical-searchresult-index">
    <div style="flex:1;height:0">
      <el-table class="ms-table" style="width:100%;" row-key="rid" height="100%" ref="dataTable" :data="dataList" stripe border highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @current-change="currentRowChange" @sort-change="eventSortChange">
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
        </template>
        <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column :sortable="!sortList.includes(header.label) ? 'custom' : false" v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'idc'" :key="tableKey + index">
          <template slot-scope="scope">
            <template v-if="header.prop === 'peType'">
              {{ showpeType(scope.row.peType) }}
            </template>
            <template v-else-if="header.prop === 'bhkschList'">
              {{ showProgName(scope.row.bhkschList) }}
            </template>
            <template v-else-if="header.prop === 'ifRecheck'">
              {{ scope.row.ifRecheck ? '是' : '否' }}
            </template>
            <template v-else-if="header.prop === 'ifExport'">
              {{ scope.row.ifExport ? '已导出' : '未导出' }}
            </template>
            <template v-else-if="header.prop === 'ifPrint'">
              {{ scope.row.ifPrint ? '已打印' : '未打印' }}
            </template>
            <!-- <template v-else-if="header.prop === 'printDate'">
              {{ scope.row.printDate && scope.row.printDate.slice(0, 10) }}
            </template> -->
            <template v-else-if="header.prop === 'jdgdat'">
              {{ scope.row.jdgdat && scope.row.jdgdat.slice(0, 10) }}
            </template>
            <template v-else-if="header.prop === 'rhkType'">
              <span>{{ rhkTypeFilter(scope.row.rhkType) }}</span>
            </template>

            <template v-else-if="header.prop === 'idc'">
              <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row[header.prop])" placement="top-start" :disabled="scope.row[header.prop] == ''"> -->
              <div :title="$msSm.sm4JsDecrypt(scope.row[header.prop])">
                {{ tool.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row[header.prop])) }}
              </div>
              <!-- </el-tooltip> -->
            </template>
            <template v-else>
              {{ scope.row[header.prop] }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <el-pagination class="ms-pagination ms-big-pagination" background @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="7" :page-size="Number(pageSize) || 30" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录 &nbsp;&nbsp;&nbsp; 每页条数&nbsp;&nbsp;&nbsp;</span>
      <el-input style="width:40px !important;" class="ms-input" v-model="pageSize" placeholder="" @blur="handleSizeChange" @input="pagesizeInput" maxlength="3"></el-input>
    </el-pagination>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '@/assets/js/tools.js'
export default {
  name: 'MedicalSearchresultIndex',
  props: ['selectcurrentpage'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      tool: Tool,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dataList: [],
      currentPage: 1,
      pageSize: 30,
      total: 0,
      selectArr: [],
      searchConditions: {},
      selectList: [],
      selectRow: null,
      tableHeight: '',
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', minWidth: '130', width: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        // { prop: 'workStateName', label: '在岗状态', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        // { prop: 'certTypeName', label: '发证类别', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptName', label: '用人单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workCrptName', label: '用工单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sexName', label: '性别', minWidth: '55', width: '55', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschList', label: '体检套餐', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifRecheck', label: '是否复检', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mhkadvName', label: '主检结论', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifPrint', label: '打印状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'jdgdat', label: '主检时间', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rhkType', label: '复检类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'firstPrintDate', label: '首次打印时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'firstPrintUser', label: '首次打印人', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printDate', label: '最新打印时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printUser', label: '最新打印人', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printNum', label: '打印次数', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifExport', label: '导出状态', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', width: '120', headerAlign: 'center', align: 'left', resizable: true }
      ],
      tableHeaderListCopy: [],
      sortList: ['体检套餐', '是否复检', '主检结论', '备注', '证件号码']
    }
  },
  watch: {
    selectcurrentpage() {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, 0)
      this.getCheckDataList()
      if (this.selectcurrentpage) {
        this.searchAllTableList()
      }
    }
  },
  created() {
    // 恢复上次默认pagesize
    this.pageSize = localStorage.getItem('managementMedicalPageSize') || 30
  },
  computed: {
    selectTypeList() {
      const peTypeArray = [CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE]
      return peTypeArray
    }
  },
  mounted() {
    // 监听表格父元素高度大小变化
    this.$msBases.listenDocumentWH(document.getElementsByClassName('medical-searchresult-index'), this.medicalListCallback)
    this.tableHeaderListCopy = JSON.parse(JSON.stringify(this.tableHeaderList))
    this.$msApiCache.parameterCacheValue(this, 'REGISTER_RMK_NUM', data => {
      this.tableHeaderList = JSON.parse(JSON.stringify(this.tableHeaderListCopy))
      if (data >= 2) {
        for (let i = 1; i < data; i++) {
          this.sortList.push('备注' + (i + 1))
          this.tableHeaderList.push({ prop: 'rmk' + (i + 1), label: '备注' + (i + 1), width: '100', headerAlign: 'center', align: 'left', resizable: true })
        }
      }
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    })
    // 表格列选项初始化
  },
  methods: {
    pagesizeInput(v) {
      // 获取输入框的值
      let value = v
      // 使用正则表达式匹配正整数
      value = value.replace(/[^\d]/g, '') // 只保留数字
      // 更新输入框的值
      this.pageSize = value
    },
    eventSortChange({ column, prop }) {
      this.searchConditions.orderColumn = prop ? prop : ''
      if (!column.order) {
        this.searchConditions.orderFlag = ''
      } else {
        this.searchConditions.orderFlag = column.order == 'ascending' ? 1 : 2
      }
      this.getList(this.currentPage, true)
    },

    handleSizeChange() {
      this.$emit('update:selectcurrentpage', false)
      if (this.pageSize == 0 || this.pageSize == '') {
        this.pageSize = 30
      }
      localStorage.setItem('managementMedicalPageSize', this.pageSize)
      this.getList(1, true)
    },
    rhkTypeFilter(val) {
      if (val == 1) {
        return '期间复查'
      } else if (val == 2) {
        return ' 最终复查'
      } else {
        return ''
      }
    },
    currentRowChange(row) {
      this.selectRow = row
      // 模板设计
      this.$emit('changeRow', row)
    },
    // 父组件传值，查询条件
    setSearchData(searchData, arr = []) {
      this.flag = false
      this.selectArr = arr
      if (this.selectArr.length == 0 || this.selectArr.indexOf(3) !== -1 || this.selectArr.indexOf(4) !== -1) {
        const idx = this.tableHeaderList.findIndex(it => it.prop == 'workStateName')
        if (idx == -1) {
          this.tableHeaderList.push({ prop: 'workStateName', label: '在岗状态', width: '80', headerAlign: 'center', align: 'center', resizable: true })
          this.flag = true
        }
      } else {
        const indx = this.tableHeaderList.findIndex(it => it.prop == 'workStateName')
        if (indx !== -1) {
          this.tableHeaderList.splice(
            this.tableHeaderList.findIndex(it => it.prop == 'workStateName'),
            1
          )
          this.flag = true
        }
      }

      if (this.selectArr.length == 0 || this.selectArr.indexOf(1) !== -1) {
        const idx = this.tableHeaderList.findIndex(it => it.prop == 'certTypeName')
        if (idx == -1) {
          this.tableHeaderList.push({ prop: 'certTypeName', label: '发证类别', headerAlign: 'center', align: 'left', resizable: true })
          this.flag = true
        }
      } else {
        const indx = this.tableHeaderList.findIndex(it => it.prop == 'certTypeName')
        if (indx !== -1) {
          this.tableHeaderList.splice(
            this.tableHeaderList.findIndex(it => it.prop == 'certTypeName'),
            1
          )
          this.flag = true
        }
      }
      this.tableHeaderListCopy = JSON.parse(JSON.stringify(this.tableHeaderList))
      // 表格列选项初始化
      if (this.flag) {
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }
      this.searchConditions = {
        ...searchData,
        orderFlag: this.searchConditions.orderFlag,
        orderColumn: this.searchConditions.orderColumn
      }
      this.getList(1, true)
    },
    medicalListCallback(offsetWidth, offsetHeight) {
      this.tableHeight = offsetHeight - 32
    },
    getList(currentPage, clear) {
      this.currentPage = currentPage
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.searchConditions.bhkCodeStr = ''
      }
      this.searchConditions = {
        ...this.searchConditions,
        currentPage: currentPage,
        pageSize: this.pageSize
      }
      this.$msSystem.get(this.api + '/npe/getBhkrptList-1', this.searchConditions, true, true, this.getBhkdhxListSuccess, this.error, { clear })
    },
    getBhkdhxListSuccess(data, { clear, ifAll, params }) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkrptList, data.bhkrptCount, clear)
        // this.pageSize = data.pageSize
        this.total = data.bhkrptCount
        if (ifAll && data.bhkrptList?.length) {
          delete params.currentPage
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.get(this.api + '/npe/getBhkrptList-1', params, true, true, this.searchAllTableListSuccess, this.error)
        }
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkrptList.find(e => e.rid === this.selectRow.rid)
        if (!res) {
          this.selectRow = null
          this.$emit('changeRow', null)
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      if (checkType == '2') {
        this.searchAllTableList()
      } else if (checkType == '0') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, 0)
      }
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    getCurrentPageData(currentPage) {
      this.$emit('update:selectcurrentpage', false)
      if (this.selectcurrentpage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
      }
      this.getList(currentPage, false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.selectList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      this.$emit('eventChecked', this.selectList)
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      for (const key in this.searchConditions) {
        if (this.searchConditions[key] === undefined || this.searchConditions[key] === null || this.searchConditions[key] === '' || key === 'currentPage') {
          delete this.searchConditions[key]
        }
      }
      if (this.selectcurrentpage) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(1, [], 0)
        this.searchConditions.currentPage = this.currentPage
      }
      this.$msSystem.get(this.api + '/npe/getBhkrptList-1', this.searchConditions, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        if (this.selectcurrentpage) {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkrptList)
        } else {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkrptList)
          setTimeout(() => {
            this.getCheckDataList()
          }, 500)
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    /**
     * 验证值是否为空
     * */
    verifyIsBlank(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    // 套餐名称处理
    showProgName(bhkschList) {
      if (this.verifyIsBlank(bhkschList)) return ''
      const arr = []
      for (let index = 0; index < bhkschList.length; index++) {
        const elem = bhkschList[index]
        if (elem.progName) {
          arr.push(elem.progName + (elem.workStateName ? '/' + elem.workStateName : ''))
        }
      }
      return arr.join(',')
    },
    // 体检类型名称处理
    showpeType(petype) {
      const arr = []
      this.selectTypeList.map(el => {
        if (petype == el.key) {
          arr.push(el.value)
        }
      })
      return arr.join('')
    },
    // 批量查询
    setSearchAllData(params) {
      this.flag = true
      const idx = this.tableHeaderList.findIndex(it => it.prop == 'workStateName')
      const idx1 = this.tableHeaderList.findIndex(it => it.prop == 'certTypeName')
      if (idx == -1) {
        this.tableHeaderList.push({ prop: 'workStateName', label: '在岗状态', width: '80', headerAlign: 'center', align: 'center', resizable: true })
      }
      if (idx1 == -1) {
        this.tableHeaderList.push({ prop: 'certTypeName', label: '发证类别', headerAlign: 'center', align: 'left', resizable: true })
      }
      this.tableHeaderListCopy = JSON.parse(JSON.stringify(this.tableHeaderList))
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      params.pageSize = this.pageSize
      this.searchConditions = { ...params }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkrptList-1', this.searchConditions, true, true, this.getBhkdhxListSuccess, this.error, { clear: true, ifAll: true, params })
    }
  }
}
</script>
<style lang="less" scoped>
.medical-searchresult-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100% - 25px) !important;
  /deep/.ms-table {
    .el-table__body {
      overflow: hidden !important;
    }
    .el-table__body tr td:last-child .cell {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
    .cell {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
  }
  // .ms-pagination {
  //   width: 100% !important;
  //   position: fixed;
  //   bottom: 0;
  //   background: #fff !important;
  // }
}
</style>

<style lang="less"></style>
