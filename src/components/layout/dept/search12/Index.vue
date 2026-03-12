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
          <el-input ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请扫描或输入体检编号" @keyup.enter.native="setSearch(1)" clearable>
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click.stop="setSearch(1)"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" :deptSearchModule="deptSearchModule"></dept-search-info-index>
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventSearch="deptSearchTermSearch" @eventEditingMessage="editingMessage" @eventBhkCodeClear="deptSearchTermBhkCodeClear" :bhkCode="bhkCode" :deptSearchModule="deptSearchModule" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" @setcurrentpage="setcurrentpage" :deptSearchState="deptSearchState" :deptSpecFunc="deptSpecFunc" :editing="editing" :checkRow="checkRow"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <!-- <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" :max-height="tableMaxHeight" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe :key="times">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column label="体检编号" width="148" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.bhkCode || '--' }}
          </template>
        </el-table-column>
        <el-table-column label="人员姓名" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.personName || '--' }}
          </template>
        </el-table-column>
      </el-table>
      <el-pagination v-if="pageData.length > 50" class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination> -->
      <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row :max-height="tableMaxHeight" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template>{{ scope.row[header.prop] || '--' }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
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

export default {
  name: 'DeptSearchIndex12',
  components: { DeptSearchInfoIndex, DeptSearchTermIndex },
  props: {
    deptSearchModule: { type: Number, required: true },
    deptSpecFunc: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      ifInfoShow: false,
      ifTermShow: false,
      depSearchIndexHeight: 0,
      deptSearchInfoIndexHeight: 0,
      deptSearchIndexLeftSearchHeight: 74,
      bhkCode: '',
      dataList: [],
      checkedData: [],
      checkRow: undefined,
      ifBhkCodeSearch: false,
      ifCancel: false,
      deptSearchState: '1',
      oldDeptSearchState: '',
      times: new Date().valueOf(),
      currentPage: 1,
      pageSize: 50,
      total: 0,
      pageData: [],
      ifPanelShow: true,
      searchEditing: true,
      updateEditing: false, //编辑状态下不需要再次弹窗
      issearch: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  watch: {
    deptSpecFunc() {
      this.bhkCode = ''
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].resetSearch())
    },
    // 主检结果
    deptSearchState(newValue, oldValue) {
      this.oldDeptSearchState = oldValue
      this.checkedData = []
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
    // 主检显示
    deptSearchtermCallback(offsetWidth, offsetHeight) {
      this.deptSearchTermHeight = offsetHeight
    },
    // 查询结果显示
    deptSearchTermSearch(dataList, deptSearchState, count) {
      this.total = count
      this.$emit('getDataListLength', dataList.length)
      // 隐藏搜索框
      this.ifTermShow = false
      // 表格数据设置
      this.tableDataList(dataList)
      // 清空体检编号
      this.deptSearchTermBhkCodeClear()
    },
    // 分页查询
    getCurrentPageData() {
      // if (this.issearch) {
      //   this.issearch = false
      //   this.currentchagne()
      //   return
      // }
      // if (this.editing) {
      //   this.currentPageChange('当前人员未保存，切换将清除信息，是否确认切换？')
      // } else {
      this.currentchagne()
      // }
    },
    // term组件触发
    setcurrentpage(bool, currentPage) {
      this.currentPage = currentPage

      // this.currentPage = currentPage
      // 控制不显示二次弹窗
      // this.issearch = bool
    },
    currentchagne() {
      this.oldDeptSearchState = this.deptSearchState
      this.setSearch(this.currentPage)
      // 滚动条滚到顶部
      this.$refs.tableRef.bodyWrapper.scrollTop = 0
    },
    // 分页改变弹窗确认切换
    // currentPageChange(message, row) {
    //   this.$msSystem
    //     .windowTop()
    //     .vm.$confirm(message, '信息提示', {
    //       customClass: 'ms-message-box',
    //       iconClass: 'iconfont icon_td-Reconfirm-F',
    //       confirmButtonClass: 'ms-button ms-button-primary-28',
    //       cancelButtonClass: 'ms-button ms-button-secondary-28',
    //       confirmButtonText: '确认',
    //       showCancelButton: true,
    //       cancelButtonText: '取消',
    //       closeOnClickModal: false,
    //       type: 'warning',
    //     })
    //     .then(() => {
    //       this.updateEditing = true //编辑状态下不需要再次弹窗
    //       this.currentchagne()
    //     })
    //     .catch(() => {
    //       this.currentPage = this.oldcurrentPage
    //     })
    // },
    // 表格数据设置
    tableDataList(dataList) {
      // this.pageData = JSON.parse(JSON.stringify(dataList))
      this.dataList = dataList
      // this.getCurrentPageData()
      this.ifBhkCodeSearch = this.bhkCode !== undefined && this.bhkCode !== null && this.bhkCode !== ''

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
            this.tableCurrentChange()
          } else {
            this.checkRow = undefined
            this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow()
          }
        })
      } else {
        this.$nextTick(() => {
          if (this.checkRow !== undefined && this.checkRow !== null) {
            this.tableCurrentChange(this.dataList[index])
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
        return this.$emit('eventTableCurrent', null, -1, this.ifBhkCodeSearch)
      }
      // 判断row的index
      const index = this.dataList.findIndex(data => {
        return data.rid === row.rid
      })
      // 获取单科查询人员信息
      this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setDeptSearchInfo(row)
      // 事件
      this.$emit('eventTableCurrent', row, index, this.ifBhkCodeSearch)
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
    setSearch(currentPage = 1) {
      this.currentPage = currentPage
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(this.currentPage))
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
