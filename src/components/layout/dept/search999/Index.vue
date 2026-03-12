<template>
  <!-- 单科查询 -->
  <div class="dept-search-index" style="height:100%!important;" @click="ifTermShow = false">
    <div class="dept-search-index-left" v-show="ifPanelShow">
      <ms-headline title="信息查询" slotLayout="right">
        <div class="dept-search-index-left-btnbox" @click="ifPanelShow = false">
          <i :class="ifShowIcon" />
        </div>
      </ms-headline>
      <div class="dept-search-index-left-search">
        <div class="dept-search-index-left-search-inputbox">
          <el-input ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请输入体检编号" @keyup.enter.native="setSearch(false, 1)" clearable @clear="setSearch(false, 1)">
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click.stop="setSearch(false, 1)"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
        </div>
        <div class="dept-search-index-left-search-radiobox">
          <span>付费方式：</span>
          <el-radio-group class="ms-radio-group" v-model="crpdrt">
            <el-radio class="ms-radio" :label="0">预付费</el-radio>
            <el-radio class="ms-radio" :label="1">后付费</el-radio>
          </el-radio-group>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <!-- <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" :deptSearchModule="deptSearchModule"></dept-search-info-index> -->
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventCheckShow="eventCheckShow" :bhkCode="bhkCode" :deptSearchModule="deptSearchModule" @getCreditPersonList="getCreditPersonList" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" @setcurrentpage="setcurrentpage" :deptSearchState="deptSearchState" :editing="editing" :checkRow="checkRow" :crpdrt="crpdrt" @getInfo="getInfo"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <div style="flex:1;height:0">
        <!-- <el-table ref="tableRef" class="ms-table has-height" style="width: 100%;" height="100%" row-key="rid" :data="dataList" highlight-current-row border stripe @current-change="personCreditTableCurrentChange" :max-height="tableMaxHeight">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <el-table-column prop="bhkCode" min-width="120" header-align="center" align="center" label="体检编号" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.bhkCode }}
              <ms-sign innerBgColor="#E2564F" v-if="scope.row.drtctg === 2" style="margin-left:5px">退回</ms-sign>
              <ms-sign innerBgColor="#41b678" v-if="scope.row.drtctg === 1" style="margin-left:5px">通过</ms-sign>
              <ms-sign innerBgColor="#ffaf01" v-if="scope.row.drtctg === 0" style="margin-left:5px">待审核</ms-sign>
            </template>
          </el-table-column>
          <el-table-column prop="personName" header-align="center" align="left" label="人员姓名" show-overflow-tooltip>
            <template slot-scope="scope">
              <div style="overflow:hidden;text-overflow:ellipsis;width:100%;white-space:nowrap;">{{ scope.row.personName }}</div>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination v-if="pageData.length > 50" class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination> -->
        <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" row-key="dgnId" :data="dataList" @current-change="personCreditTableCurrentChange" highlight-current-row :max-height="tableMaxHeight" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'bhkCode'">
                {{ scope.row.bhkCode || '--' }}
                <ms-sign innerBgColor="#E2564F" v-if="scope.row.drtctg === 2" style="margin-left:5px">退回</ms-sign>
                <ms-sign innerBgColor="#41b678" v-if="scope.row.drtctg === 1" style="margin-left:5px">通过</ms-sign>
                <ms-sign innerBgColor="#ffaf01" v-if="scope.row.drtctg === 0" style="margin-left:5px">待审核</ms-sign>
              </template>
              <template v-else>
                <div style="width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                  {{ scope.row[header.prop] || '--' }}
                </div>
              </template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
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
import DeptSearchTermIndex from './components/term/Index.vue'

export default {
  name: 'DeptSearchIndex999',
  components: { DeptSearchTermIndex },
  props: {
    deptSearchModule: { type: Number, required: true },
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
      currentPage: 1,
      pageSize: 50,
      total: 0,
      pageData: [],
      ifPanelShow: true,
      checkflag: false,
      searchEditing: true,
      // dataList: [],
      crpdrt: 0,
      updateEditing: false, //编辑状态下不需要再次弹窗
      issearch: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  watch: {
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
      const paginHeight = 29
      return this.depSearchIndexHeight - this.deptSearchInfoIndexHeight - this.deptSearchIndexLeftSearchHeight - paginHeight - (this.dataList?.length > 0 ? 2 : 1)
    },
    userinfo() {
      return this.$store.state.users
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
    // 分页查询
    getCurrentPageData() {
      this.currentchagne()
    },
    // term组件触发
    setcurrentpage(bool, currentPage, row) {
      this.currentPage = currentPage
      this.$emit('eventSelectRow', row)
    },
    currentchagne() {
      this.oldDeptSearchState = this.deptSearchState
      this.setSearch(false, this.currentPage)
      // 滚动条滚到顶部
      this.$refs.tableRef.bodyWrapper.scrollTop = 0
    },
    // 查询
    setSearch(flag = true, currentPage) {
      if (!this.bhkCode && flag) {
        return
      }
      this.currentPage = currentPage
      const arr = this.dataList
      if (arr.length > 0 && arr[arr.length - 1]?.rid === undefined) {
        this.chgdhxcod = ''
        this.bhkCode = ''
        return this.$msSystem.message('当前有新增待减免项!', 'warning')
      }
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(this.currentPage))
    },
    tabSearch() {
      this.currentPage = 1
      this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(1)
    },
    // 设置体检编号输入框聚焦
    setBhkCodeInputFocus() {
      this.$refs['bhkCodeInputRef'] && this.$refs['bhkCodeInputRef'].focus()
    },
    // 设置状态
    setIfState(ifState) {
      this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setIfState(ifState)
    },
    // 主检7 复核9 根据体检结果和审核结果判断是否展示多选按钮
    eventCheckShow(checkflag) {
      this.checkflag = checkflag
    },
    //获取减免人员列表
    getCreditPersonList(data, count) {
      this.total = count
      this.$parent.$parent.checkPersonalList = []
      this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow({})
      if (data?.length === 0) {
        this.$parent.$parent.setLayoutActionList({ tj: true, chex: true })
        // this.$parent.$parent.layoutActionList = [
        //   { name: 'xz', disabled: false },
        //   { name: 'tj', disabled: true },
        //   { name: 'chex', disabled: true },
        // ]
      }
      if (this.bhkCode && data?.length > 0) {
        if (data[0].ifSett) {
          return this.$msSystem.message('该人员已收费，不能减免！', 'warning')
        }
        this.dataList = data
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.dataList[0])
      } else {
        this.dataList = data
      }
      this.pageData = JSON.parse(JSON.stringify(data))
      // this.getCurrentPageData()
      this.ifBhkCodeSearch = this.bhkCode !== undefined && this.bhkCode !== null && this.bhkCode !== ''
      // this.$emit('eventtableDataList', this.dataList)
      // 默认选中第一条
      // this.tableCurrent(this.dataList?.length > 0 ? 0 : -1)
      this.bhkCode = ''
      this.ifTermShow = false
    },
    //人员减免选中改变
    async personCreditTableCurrentChange(row) {
      if (row.rid === undefined) {
        return
      }
      if (this.dataList[this.dataList?.length - 1].rid === undefined) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前人员减免未提交,是否切换？', '信息提示', {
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
          .catch(err => err)
        if (res !== 'confirm') {
          this.$refs.tableRef.setCurrentRow(this.dataList[this.dataList?.length - 1])
          return
        }
        this.dataList.splice(this.dataList?.length - 1, 1)
      }
      this.$emit('eventSelectRow', row)
    },
    //新增选中当前行
    setPersonRowSelect(row) {
      this.dataList.push(row)
      this.$refs.tableRef.setCurrentRow(row)
    },
    getInfo(row, info) {
      this.$parent.$parent.getInfo(row, info)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
@import '../css/index.less';
</style>

<style lang="less"></style>
