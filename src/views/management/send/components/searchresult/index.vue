<template>
  <div class="send-searchresult-index" ref="SendSearchresultIndex">
    <el-table class="ms-table" style="width: 100%;" :height="tableHeight ? tableHeight : 100" row-key="rid" ref="dataTable" :data="dataList" stripe border @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
      <template slot="empty">
        <empty-index style="marginTop:50px !important;" :type="2"></empty-index>
      </template>
      <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
        <template slot-scope="scope">
          <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
        <template slot-scope="scope">
          <template v-if="header.prop === 'peDateFormat' || header.prop === 'receiveDate'">
            {{ $msSystem.formatDate(scope.row[header.prop], 'YYYY-MM-DD') || '--' }}
          </template>
          <template v-else-if="header.prop === 'peType'">
            {{ showpeType(scope.row.peType) }}
          </template>
          <template v-else-if="header.prop === 'bhkschList'">
            {{ showProgName(scope.row.bhkschList) }}
          </template>
          <template v-else-if="header.prop === 'grantMode'">
            {{ scope.row.grantMode == '1' ? '邮寄' : scope.row.grantMode == '2' ? '领取' : '--' }}
          </template>
          <template v-else-if="header.prop === 'settStats'">
            {{ scope.row.settStats == '0' ? '未结算' : scope.row.settStats == '1' ? '部分结算' : scope.row.settStats == '2' ? '已结算' : '--' }}
          </template>
          <template v-else>
            <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" v-if="scope.row[header.prop]">{{ scope.row[header.prop] }}</div>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    <el-pagination class="ms-pagination ms-big-pagination" background @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录</span>
    </el-pagination>
  </div>
</template>
<script>
import tools from '@/assets/js/tools.js'
import EmptyIndex from '../../../../../components/system/empty/Index'
export default {
  name: 'SendSearchresultIndex',
  components: {
    EmptyIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dataList: [],
      currentPage: 1,
      pageSize: 30,
      total: 0,
      searchConditions: {},
      selectList: [],
      offsetHeight: 0,
      // 列选项数组
      tableHeaderList: [
        { prop: 'crptName', label: '企业名称', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateFormat', label: '体检日期', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workStateName', label: '在岗状态', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'certTypeName', label: '发证类别', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sexName', label: '性别', width: '55', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschList', label: '体检套餐', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'settStats', label: '结算状态', headerAlign: 'center', align: 'center', resizable: true },
        // { prop: 'grantMode', label: '发放模式', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'grantUser', label: '发放人', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'receiveUserName', label: '领取人', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'receiveDate', label: '领取日期', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'receiveMobileTel', label: '联系方式', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'grantRmk', label: '备注', headerAlign: 'center', align: 'left', resizable: true }
      ],
      tableHeaderListCopy: []
    }
  },
  created() {},
  computed: {
    selectTypeList() {
      const peTypeArray = tools.parameterList
      return peTypeArray
    },
    tableHeight() {
      return this.offsetHeight - 32
    }
  },
  watch: {
    selectList: {
      handler(newVal) {
        if (newVal.length > 0) {
          this.$emit('eventChecked', this.selectList)
        }
      }
    }
  },
  mounted() {
    // 监听表格父元素高度大小变化
    this.$msBases.listenDocumentWH(document.getElementsByClassName('send-searchresult-index'), this.noticeListCallback)

    this.tableHeaderListCopy = JSON.parse(JSON.stringify(this.tableHeaderList))
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // 父组件传值，查询条件
    setSearchData(searchData) {
      let flag = false
      this.searchConditions = searchData
      this.tableHeaderList = JSON.parse(JSON.stringify(this.tableHeaderListCopy))

      const idx = this.tableHeaderList.findIndex(it => it.prop == 'grantMode')
      if (this.searchConditions.ifGrant == 'true') {
        if (idx == -1) {
          this.tableHeaderList.push({ prop: 'grantMode', label: '发放模式', headerAlign: 'center', align: 'center', resizable: true })
          flag = true
        }
      } else {
        if (idx !== -1) {
          this.tableHeaderList.splice(idx, 1)
          flag = true
        }
      }
      this.tableHeaderListCopy = JSON.parse(JSON.stringify(this.tableHeaderList))

      // 表格列选项初始化
      if (flag) {
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      }

      this.getList(true)
    },
    noticeListCallback(offsetWidth, offsetHeight) {
      this.offsetHeight = offsetHeight
    },
    getList(clear = true) {
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.currentPage = 1
      }
      this.searchConditions = {
        ...this.searchConditions,
        currentPage: this.currentPage
      }
      this.$msSystem.get(this.api + '/npe/getBhkrptIssueList-1', this.searchConditions, true, true, this.getBhkdhxListSuccess, this.error, { clear })
    },
    getBhkdhxListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkrptList, data.bhkrptCount, clear)
        this.pageSize = data.pageSize
        this.total = data.bhkrptCount
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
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
    getCurrentPageData(currentPage) {
      this.currentPage = currentPage
      this.getList(false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.selectList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      for (const key in this.searchConditions) {
        if (!this.searchConditions[key] || key === 'currentPage') {
          delete this.searchConditions[key]
        }
      }
      this.$msSystem.get(this.api + '/npe/getBhkrptIssueList-1', this.searchConditions, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkrptList)
        this.getCheckDataList()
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
    }
  }
}
</script>
<style lang="less" scoped>
.send-searchresult-index {
  height: calc(100% - 25px) !important;
  /deep/.ms-table {
    .el-table__body {
      overflow: hidden !important;
      tr:last-of-type td {
        // border-bottom: 1px solid #e3e7ed !important;
      }
    }
    // 滚动条自适应到底部
    .el-table__body-wrapper {
      height: calc(100% - 28px) !important;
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
