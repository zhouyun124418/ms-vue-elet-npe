<template>
  <!-- 单科查询 -->
  <div class="dept-search-index" @click="ifTermShow = false">
    <div class="dept-search-index-left" v-show="ifPanelShow">
      <ms-headline title="信息查询" slotLayout="right">
        <div class="dept-search-index-left-btnbox" @click="ifPanelShow = false">
          <i :class="ifShowIcon" />
        </div>
      </ms-headline>
      <div class="dept-search-index-left-search">
        <div class="dept-search-index-left-search-inputbox">
          <el-input ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请扫描或输入体检编号" @keyup.enter.native="setSearch(1, true)" clearable>
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click.stop="setSearch(1, true)"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" @outHeadFile="getHeadFile"></dept-search-info-index>
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventSearch="deptSearchTermSearch" @eventEditingMessage="editingMessage" @eventBhkCodeClear="deptSearchTermBhkCodeClear" :bhkCode="bhkCode" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" @setcurrentpage="setcurrentpage" :deptSearchState.sync="deptSearchState" :collType="collType" :editing="editing" :checkRow="checkRow" :crpdrt="crpdrt"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" row-key="rid" :data="dataList" @current-change="tableCurrentChange" highlight-current-row :height="tableMaxHeight" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column width="50" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
          <template slot-scope="scope">
            <template>{{ scope.row[header.prop] }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
      </el-pagination>
    </div>
    <div class="dept-search-index-lefthide" v-show="!ifPanelShow">
      <div class="dept-search-index-lefthide-btnbox" @click="ifPanelShow = true">
        <i :class="ifShowIcon" />
      </div>
      <div class="dept-search-index-lefthide-textbox">
        展开查询条件
      </div>
    </div>
    <div class="dept-search-index-right">
      <slot name="rightSlot"></slot>
    </div>
  </div>
</template>

<script>
import DeptSearchInfoIndex from './components/info/Index.vue'
import DeptSearchTermIndex from './components/term/Index.vue'
import * as _ from 'lodash'
export default {
  name: 'DeptSearchIndex4',
  components: { DeptSearchInfoIndex, DeptSearchTermIndex },
  props: {
    collType: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      isIndeterminate: false,
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      ifInfoShow: false,
      ifTermShow: false,
      depSearchIndexHeight: 0,
      deptSearchInfoIndexHeight: 0,
      deptSearchIndexLeftSearchHeight: 74,
      bhkCode: '',
      dataList: [],
      checkRow: undefined,
      ifBhkCodeSearch: false,
      ifCancel: false,
      deptSearchState: '',
      currentPage: 1,
      pageSize: 50,
      total: 0,
      pageData: [],
      ifPanelShow: true,
      searchEditing: true,
      crpdrt: 0,
      updateEditing: false, //编辑状态下不需要再次弹窗
      ifSearch: false,
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      selectRids: [],
      totalNum: null,
      isCurrentChange: false,
      clearx: true,
      selectRid: [],
      deptSearchModule: 4
    }
  },
  watch: {
    collType() {
      this.bhkCode = ''
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].resetSearch2())
    },
    ifPanelShow() {
      this.$emit('eventIfPanelShow', this.ifPanelShow)
    }
  },
  created() {},
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-index'), this.depSearchIndexCallback)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-info-index'), this.deptSearchInfoIndexCallback)
    // 监听左侧单选框在体检编号上时父元素的高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-index-left-search'), this.deptSearchIndexLeftSearchCallback)
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    searchIcon() {
      return this.ifTermShow ? 'iconfont icon_fr-DoubleUp-L' : 'iconfont icon_fr-DoubleDown-L'
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    tableMaxHeight() {
      const paginHeight = 27
      const showHeight = !this.ifInfoShow ? 0 : this.deptSearchInfoIndexHeight
      return this.depSearchIndexHeight - showHeight - this.deptSearchIndexLeftSearchHeight - paginHeight - (this.dataList.length > 0 ? 2 : 1)
    }
  },
  methods: {
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      setTimeout(() => {
        this.getCheckDataList()
      }, 500)
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.$store.commit('ROUTER_LOADING', true)
      const searchRef = this.$refs['deptSearchTermIndex']
      const data = {
        deptSearchModule: this.deptSearchModule,
        collType: this.collType,
        currentPage: ''
      }
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') {
        const crpt = searchRef.$refs['crptRef'] && searchRef.$refs['crptRef'].getCrpt()
        data.crptId = crpt ? crpt.rid : undefined
        data.rcdDateStart = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateStart()
        data.peDateEnd = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateEnd()
        data.personNameLike = searchRef.msForm.personNameLike ? searchRef.msForm.personNameLike : undefined
        data.deptSearchState = searchRef.msForm.deptSearchState && searchRef.deptSearchModule != 16 ? searchRef.msForm.deptSearchState : undefined
        data.bhkschIds = searchRef.msForm.bhkschIds.length > 0 ? searchRef.msForm.bhkschIds.join(',') : ''
      } else {
        data.bhkCode = this.bhkCode
      }
      this.$msSystem.get(
        this.api + '/npe/getDeptSearchList-1',
        data,
        true,
        true,
        res => {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, res.bhkList)
          setTimeout(() => {
            this.getCheckDataList()
          }, 500)
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.selectRid = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    resetSearch() {
      this.clearx = true
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].resetSearch2())
    },
    // 父级尺寸改变回调
    depSearchIndexCallback(offsetWidth, offsetHeight) {
      this.depSearchIndexHeight = offsetHeight
    },
    // 基本信息尺寸改变回调
    deptSearchInfoIndexCallback(offsetWidth, offsetHeight) {
      this.deptSearchInfoIndexHeight = offsetHeight
    },
    deptSearchIndexLeftSearchCallback(offsetWidth, offsetHeight) {
      this.deptSearchIndexLeftSearchHeight = offsetHeight + 30
    },
    // 查询结果显示
    deptSearchTermSearch(dataList, deptSearchState, count, selectRids, page, totalNum) {
      this.selectRids = selectRids
      this.totalNum = totalNum
      this.total = count
      // 隐藏搜索框
      this.ifTermShow = false
      // 表格数据设置
      this.tableDataList(dataList, page)
      // 清空体检编号
      this.deptSearchTermBhkCodeClear()
    },
    // 分页查询
    getCurrentPageData(page) {
      this.clearx = false
      this.isCurrentChange = true
      this.currentchagne()
    },
    // term组件触发
    setcurrentpage(bool, currentPage) {
      this.currentPage = currentPage
    },
    currentchagne() {
      this.setSearch(this.currentPage, false)
      // 滚动条滚到顶部
      this.$refs.tableRef.bodyWrapper.scrollTop = 0
    },
    // 表格数据设置
    tableDataList(dataList, page) {
      this.ifSearch = !this.bhkCode ? true : false
      if (page == 1) {
        this.currentPage = page
      }
      this.ifBhkCodeSearch = this.bhkCode !== undefined && this.bhkCode !== null && this.bhkCode !== ''
      //判断是否是页切换
      if (this.isCurrentChange) {
        this.clearx = false
      }
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, dataList, this.total, this.clearx)
      setTimeout(() => {
        this.getCheckDataList()
      }, 500)
      this.clearx = true
      this.isCurrentChange = false
      // 默认选中第一条
      this.tableCurrent(this.dataList.length > 0 ? 0 : -1)
    },
    // 清空体检编号/通知单号
    deptSearchTermBhkCodeClear(flag) {
      this.bhkCode = ''
      this.$refs['bhkCodeInputRef'] && this.$refs['bhkCodeInputRef'].focus()
    },
    // 表格选中项设置
    tableCurrent(index) {
      if (index >= this.dataList.length || index < 0) {
        this.$nextTick(() => {
          if (this.checkRow !== undefined && this.checkRow !== null) {
            this.checkRow = undefined
            this.tableCurrentChange(this.checkRow)
          } else {
            this.checkRow = undefined
            this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow()
          }
        })
      } else {
        this.$nextTick(() => {
          if (this.checkRow !== undefined && this.checkRow !== null) {
            if (this.checkRow?.rid === this.dataList[index]?.rid) {
              this.tableCurrentChange(this.dataList[index])
            }
          } else {
            this.checkRow = this.dataList[index]
          }
          this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.dataList[index])
        })
      }
    },
    editingMessage(istermsearch) {
      // 编辑状态下，子组件中展示过后修改istermsearch为false，则这边不再展示弹框,只是切换表格选中数据，不走term组件查询时，则展示弹框
      this.searchEditing = istermsearch
    },
    // 表格选中项改变事件
    tableCurrentChange(row) {
      if (this.ifCancel) return (this.ifCancel = false)
      // 未经过子组件查询
      if (this.searchEditing) {
        if (!this.editing || row === undefined || row === null || (row !== undefined && row !== null && this.checkRow !== undefined && this.checkRow !== null && row.bhkCode === this.checkRow.bhkCode) || this.updateEditing) {
          this.updateEditing = false
          return this.tableConfirmChange(row)
        }
        // 表格选中项改变弹窗确认切换
        this.tableChangeMessageBox('当前人员未保存，切换将清除信息，是否确认切换？', row)
      } else {
        this.searchEditing = true
        return this.tableConfirmChange(row)
      }
    },
    // 表格选中项确认改变
    tableConfirmChange(row) {
      this.checkRow = row
      // 如果当前没有选中项，则返回空
      if (row === undefined || row === null) {
        this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setDeptSearchInfo()
        this.$emit('eventTableCurrent', null, -1, this.ifBhkCodeSearch, this.ifSearch)
        this.ifSearch = false
        return
      }
      // 判断row的index
      const index = this.dataList.findIndex(data => {
        return data.rid === row.rid
      })
      // 获取单科查询人员信息
      this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setDeptSearchInfo(row)
      // 事件
      this.$emit('eventTableCurrent', row, index, this.ifBhkCodeSearch, this.ifSearch)
      this.ifSearch = false
    },
    // 表格选中项改变弹窗确认切换
    tableChangeMessageBox(message, row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm(message, '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          this.tableConfirmChange(row)
        })
        .catch(() => {
          this.ifCancel = true
          this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.checkRow)
        })
    },
    // 查询
    setSearch(currentPage = 1, clear) {
      this.currentPage = currentPage
      this.clearx = clear
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(this.currentPage, clear))
    },
    // 获取头像
    getHeadFile(file) {
      this.$emit('upperHeadFile', file)
    },
    // 设置人脸比对结果
    setFaceSuccess(flag) {
      this.$refs.deptSearchInfoIndex && this.$refs.deptSearchInfoIndex.setFaceResult(flag)
    },
    // 设置体检编号输入框聚焦
    setBhkCodeInputFocus() {
      this.$refs['bhkCodeInputRef'] && this.$refs['bhkCodeInputRef'].focus()
    },
    // 设置状态
    setIfState(ifState) {
      this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setIfState(ifState)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
@import '../css/index.less';
</style>

<style lang="less"></style>
