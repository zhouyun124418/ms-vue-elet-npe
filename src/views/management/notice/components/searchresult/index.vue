<template>
  <div class="notice-searchresult-index" ref="NoticeSearchresultIndex">
    <el-table class="ms-table" style="width: 100%;" :height="tableHeight ? tableHeight : 100" row-key="rid" ref="dataTable" :data="dataList" stripe border @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @current-change="currentRowChange">
      <template slot="empty">
        <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
      </template>
      <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
        <template slot-scope="scope">
          <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'idc'" :key="tableKey + index">
        <template slot-scope="scope">
          <template v-if="header.prop === 'bhkdhxType'">
            {{ noticeTypeList[scope.row.bhkdhxType] }}
          </template>
          <template v-else-if="header.prop === 'peType'">
            {{ showpeType(scope.row.peType) }}
          </template>
          <template v-else-if="header.prop === 'bhkschList'">
            {{ showProgName(scope.row.bhkschList) }}
          </template>
          <template v-else-if="header.prop === 'idc'">
            <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row[header.prop])" placement="top-start" :disabled="scope.row[header.prop] == ''"> -->
            <div :title="$msSm.sm4JsDecrypt(scope.row[header.prop])">
              {{ tool.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row[header.prop])) }}
            </div>
            <!-- </el-tooltip> -->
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
  name: 'NoticeSearchresultIndex',
  components: {
    EmptyIndex
  },
  data() {
    return {
      tool: tools,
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
      selectRow: null,
      tableHeight: '',
      noticeTypeList: {
        1: '复检通知单',
        2: '禁忌证通知单',
        3: '疑似职业病通知单',
        4: '不宜从事通知单',
        5: '暂时脱离通知单',
        6: '不合格通知单',
        7: '不予评价通知单',
        8: '放射不予评价通知单'
      },
      // 列选项数组
      tableHeaderList: [
        { prop: 'crptName', label: '企业名称', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkCode', label: '体检编号', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkdhxType', label: '通知单类型', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', minWidth: '80', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDateFormat', label: '体检日期', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workStateName', label: '在岗状态', minWidth: '80', width: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', minWidth: '100', width: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sexName', label: '性别', minWidth: '55', width: '55', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkschList', label: '体检套餐', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true }
      ]
    }
  },
  created() {},
  computed: {
    selectTypeList() {
      const peTypeArray = tools.parameterList
      return peTypeArray
    }
  },
  mounted() {
    // 监听表格父元素高度大小变化
    this.$msBases.listenDocumentWH(document.getElementsByClassName('notice-searchresult-index'), this.noticeListCallback)

    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    currentRowChange(row) {
      this.selectRow = row
      // 模板设计
      this.$emit('changeRow', row)
    },
    // 父组件传值，查询条件
    setSearchData(searchData) {
      this.searchConditions = searchData
      this.getList(1, true)
    },
    noticeListCallback(offsetWidth, offsetHeight) {
      this.tableHeight = offsetHeight - 32
    },
    getList(currentPage, clear) {
      this.currentPage = currentPage
      this.$store.commit('ROUTER_LOADING', true)
      this.searchConditions = {
        ...this.searchConditions,
        currentPage: currentPage
      }
      this.$msSystem.get(this.api + '/npe/getBhkdhxList-1', this.searchConditions, true, true, this.getBhkdhxListSuccess, this.error, { clear })
    },
    getBhkdhxListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkdhxList, data.bhkdhxCount, clear)
        this.pageSize = data.pageSize
        this.total = data.bhkdhxCount
        this.$emit('eventChecked', [])
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.bhkdhxList.find(e => e.rid === this.selectRow.rid)
        if (!res) {
          this.selectRow = null
          this.$emit('changeRow', null)
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    error(data) {
      this.$msSystem.message(`${data.mess}`, 'error')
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
        if (!this.searchConditions[key] || key === 'currentPage') {
          delete this.searchConditions[key]
        }
      }
      this.$msSystem.get(this.api + '/npe/getBhkdhxList-1', this.searchConditions, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkdhxList)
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
.notice-searchresult-index {
  height: calc(100% - 25px) !important;
  /deep/.ms-table {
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
    .el-table__body {
      overflow: hidden !important;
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
