<template>
  <!-- 单科查询 -->
  <div class="dept-search-index" @click="ifTermShow = false">
    <div class="dept-search-index-left" v-show="ifPanelShow">
      <ms-headline title="检索条件" slotLayout="right">
        <div class="dept-search-index-left-btnbox" @click="ifPanelShow = false">
          <i :class="ifShowIcon" />
        </div>
      </ms-headline>
      <div class="dept-search-index-left-search">
        <div class="dept-search-index-left-search-radiobox">
          <span>主检结果：</span>
          <el-radio-group class="ms-radio-group" v-model="deptSearchState">
            <el-radio class="ms-radio" label="5" @click.native.stop="changeEvent('5', $event)">待审核</el-radio>
            <el-radio class="ms-radio" label="6" @click.native.stop="changeEvent('6', $event)">审核通过</el-radio>
            <el-radio class="ms-radio" label="10" @click.native.stop="changeEvent('10', $event)">审核退回</el-radio>
          </el-radio-group>
        </div>
        <div class="dept-search-index-left-search-inputbox">
          <el-input ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请扫描或输入体检编号" @keyup.enter.native="setSearch(1, true)" clearable>
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click.stop="setSearch(1, true)"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" :deptSearchModule="deptSearchModule"></dept-search-info-index>
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventGetBhkCode="receiveBhkCode" @eventSearch="deptSearchTermSearch" @eventEditingMessage="editingMessage" @eventCheckShow="eventCheckShow" @eventBhkCodeClear="deptSearchTermBhkCodeClear" :bhkCode="bhkCode" :deptSearchModule="deptSearchModule" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" @setcurrentpage="setcurrentpage" :deptSearchState="deptSearchState" :editing="editing" :checkRow="checkRow"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <!-- <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" :key="times" :max-height="tableMaxHeight" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe>
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column width="40" align="center" :resizable="false" v-if="checkflag">
          <template slot-scope="scope">
            <el-checkbox :disabled="scope.row.dgnLock" v-model="checkedData" @change="selected(scope.row)" :label="scope.row"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column label="人员姓名" min-width="130" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.personName || '--' }}
            <i class="lockicon" v-if="scope.row.dgnLock" :style="lockIcon" />
            <ms-sign style="margin-left: 10px;" v-if="scope.row.peType == 4" innerBgColor="#2683EB">放射</ms-sign>
            <ms-sign style="margin-left: 10px;" v-if="scope.row.IF_RHK" innerBgColor="#FEA726">复</ms-sign>
          </template>
        </el-table-column>
        <el-table-column label="体检编号" min-width="100" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            {{ scope.row.bhkCode || '--' }}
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
        <el-table-column width="46" align="center" label="操作" :resizable="false" v-if="checkflag" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'dgnId', 'checked', { eventCheckboxChange, eventAllDataList })">
          <template slot-scope="scope">
            <el-checkbox :disabled="scope.row.dgnLock" v-model="scope.row.checked" @change="selected(scope.row, scope.row.checked)" label=""></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'personName'">
              {{ scope.row.personName || '--' }}
              <i class="lockicon" v-if="scope.row.dgnLock" :style="lockIcon" />
              <ms-sign style="margin-left: 10px;" v-if="scope.row.peType == 4" innerBgColor="#2683EB">放射</ms-sign>
              <ms-sign style="margin-left: 10px;" v-if="scope.row.IF_RHK" innerBgColor="#FEA726">复</ms-sign>
            </template>
            <template v-else>{{ scope.row[header.prop] || '--' }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size="pageSize" :total="total">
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
  name: 'DeptSearchIndex15',
  components: { DeptSearchInfoIndex, DeptSearchTermIndex },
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
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      depSearchIndexHeight: 0,
      deptSearchInfoIndexHeight: 0,
      deptSearchIndexLeftSearchHeight: 74,
      bhkCode: '',
      dataList: [],
      checkedData: [],
      checkRow: undefined,
      ifBhkCodeSearch: false,
      ifCancel: false,
      deptSearchState: '5',
      oldDeptSearchState: '',
      times: new Date().valueOf(),
      currentPage: 1,
      pageSize: 50,
      total: 0,
      pageData: [],
      intervalId: null,
      ifPanelShow: true,
      checkflag: false,
      dngLockList: [],
      searchEditing: true,
      updateEditing: false, //编辑状态下不需要再次弹窗
      issearch: false,
      oldbhkCode: '',
      oldedbhkCode: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      clearx: true,
      isCurrentChange: false,
      bhkCodeSearch: ''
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
    lockIcon() {
      return `background: url(${require('@/assets/ico/ic_suoding.svg')}) center center no-repeat`
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    tableMaxHeight() {
      const paginHeight = 27
      const showHeight = !this.ifInfoShow ? 0 : this.deptSearchInfoIndexHeight
      return this.depSearchIndexHeight - showHeight - this.deptSearchIndexLeftSearchHeight - paginHeight - (this.dataList.length > 0 ? 2 : 1)
    },
    userinfo() {
      return this.$store.state.users
    }
  },
  methods: {
    receiveBhkCode(bhkCode) {
      this.bhkCodeSearch = bhkCode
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
    // 主检显示
    deptSearchtermCallback(offsetWidth, offsetHeight) {
      this.deptSearchTermHeight = offsetHeight
    },
    // 获取主检已锁定列表
    getDgnLockList() {
      this.$msSystem.get(this.api + '/npe/getDgnLockList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.dngLockList = data.dngLockList
          if (this.dngLockList && this.dngLockList.length > 0) this.tableListLockDeal()
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    // 列表锁定显示处理
    tableListLockDeal() {
      if (this.dataList && this.dataList.length > 0) {
        for (let j = 0; j < this.dngLockList.length; j++) {
          for (let i = 0; i < this.dataList.length; i++) {
            if (this.dataList[i].rid == this.dngLockList[j].bhkId && this.dataList[i].peType == this.dngLockList[j].peType) {
              if (this.dngLockList[j].examDoctorUid == this.userinfo.uid && this.dngLockList[j].examDoctor == this.userinfo.userName) {
                this.$set(this.dataList[i], 'dgnLock', false)
              } else {
                this.$nextTick(() => {
                  this.$set(this.dataList[i], 'dgnLock', true)
                })
              }
            } else {
              this.$set(this.dataList[i], 'dgnLock', false)
            }
          }
        }
      }
    },
    // 主检、主检审核 体检结果切换 查询列表
    changeEvent(index, e) {
      this.clearx = true
      if (e.target.tagName === 'INPUT') return
      this.deptSearchState = index
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, index, this.deptSearchState)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(1))
    },
    // 查询结果显示
    deptSearchTermSearch(dataList, deptSearchState, count) {
      this.total = count
      this.$emit('getDataListLength', dataList.length)
      this.clearx = true
      // 隐藏搜索框
      this.ifTermShow = false
      // 表格数据设置
      this.tableDataList(dataList)
      // 体检结果赋值（主检、主检审核 7、9）
      if (dataList.length && this.bhkCode) {
        this.deptSearchState = !deptSearchState ? this.deptSearchState : `${deptSearchState}`
        this.checkflag = ~~this.deptSearchState === 1 || ~~this.deptSearchState === 4 || ~~this.deptSearchState === 5 ? true : false
      }
      // 清空体检编号
      this.deptSearchTermBhkCodeClear()
    },
    // 分页查询
    getCurrentPageData(val) {
      this.currentPage = val
      // if (this.issearch) {
      //   this.issearch = false
      //   this.currentchagne()
      //   return
      // }
      // if (this.editing) {
      //   this.currentPageChange('当前人员未保存，切换将清除信息，是否确认切换？')
      // } else {
      this.isCurrentChange = true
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
      this.setSearch(this.currentPage, false)
      // 滚动条滚到顶部
      this.$refs.tableRef.bodyWrapper.scrollTop = 0
    },

    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      setTimeout(() => {
        this.$emit('eventTableMultipleChoice', this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList(), this.deptSearchState)
      }, 500)
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.$store.commit('ROUTER_LOADING', true)
      const searchRef = this.$refs['deptSearchTermIndex']
      const data = { deptSearchModule: 15, deptSearchState: 5 }
      if (this.bhkCodeSearch) {
        data.bhkCode = this.bhkCodeSearch
      } else {
        const crpt = searchRef.$refs['crptRef'] && searchRef.$refs['crptRef'].getCrpt()
        data.crptId = crpt ? crpt.rid : undefined
        data.rcdDateStart = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateStart()
        data.peDateEnd = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateEnd()
        data.personNameLike = searchRef.msForm.personNameLike ? searchRef.msForm.personNameLike : undefined
      }

      this.$msSystem.get(
        this.api + '/npe/getDeptSearchList-1',
        data,
        true,
        true,
        data => {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
          setTimeout(() => {
            this.$emit('eventTableMultipleChoice', this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList(), this.deptSearchState)
          }, 500)
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
      // this.searchAllTableList()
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
      if (!this.checkflag) {
        this.dataList = dataList
      }
      //判断是否是页切换
      if (this.isCurrentChange) {
        this.clearx = false
      }
      // this.dataList = dataList
      // this.getCurrentPageData()
      this.ifBhkCodeSearch = this.bhkCode !== undefined && this.bhkCode !== null && this.bhkCode !== ''
      if (this.checkflag) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, dataList, this.total, this.clearx)
        this.clearx = false
        this.isCurrentChange = false
      }

      // 默认选中第一条
      this.tableCurrent(this.dataList.length > 0 ? 0 : -1)
    },
    // 清空体检编号/通知单号
    deptSearchTermBhkCodeClear(flag) {
      if (flag) {
        // 主检(取消主检结果选择)
        this.deptSearchState = (this.oldDeptSearchState && this.oldDeptSearchState) || this.deptSearchState
      }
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
            if (this.oldbhkCode !== '' && this.oldedbhkCode !== '' && this.oldbhkCode === this.oldedbhkCode) {
              this.tableCurrentChange(this.dataList[index])
            }
            this.oldedbhkCode = this.oldbhkCode
            this.oldbhkCode = ''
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
    // 减免选中项
    creditTableCurrentChange() {},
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
      setTimeout(() => {
        this.$emit('eventTableMultipleChoice', this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList(), this.deptSearchState)
      }, 500)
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
    setSearch(currentPage = 1, refesh) {
      this.clearx = refesh
      this.currentPage = currentPage
      this.oldbhkCode = this.bhkCode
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
    },
    // 主检7 复核9 根据体检结果和审核结果判断是否展示多选按钮
    eventCheckShow(checkflag) {
      this.checkflag = checkflag
    },
    // 主检当前用户锁定
    goToLock(row) {
      const data = {
        peType: row.peType,
        bhkId: row.rid,
        unLockOther: this.checkflag ? false : true
      }
      this.$msSystem.post(this.api + '/npe/dgnLock-1', data, true, true, data => {
        if (data.type === '00') {
          // 锁定当前数据失败
          if (!data.dngLock) {
            this.dataList.map(el => {
              if (el.rid == row.rid && el.peType === row.peType) {
                this.$set(el, 'dgnLock', true)
              }
              return el
            })
          } else {
            // 锁定当前数据成功，自己锁定
            this.dataList.map(el => {
              if (el.rid == row.rid && el.peType === row.peType) {
                this.$set(el, 'dgnLock', false)
              }
              return el
            })
            if (this.checkflag && this.dngLockList.some(el.bhkId === row.rid && el.peType === row.peType)) {
              this.checkedData.push(row)
            }
          }
          this.getDgnLockList()
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    // 选中
    selected(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      if (!this.checkedData.some(el => el.rid === row.rid && el.peType === row.peType)) {
        // 多选取消锁定
        const data = {
          peType: row.peType,
          bhkId: row.rid
        }
        this.$msSystem.post(this.api + '/npe/dgnUnLock-1', data, true, true, data => {
          if (data.type !== '00') {
            this.$msSystem.message(data.mess, 'error')
          }
        })
      } else {
        // 多选选中锁定
        this.goToLock(row)
      }
      this.$emit('eventTableMultipleChoice', this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList(), this.deptSearchState)
    },
    // 停止定时器
    clear() {
      clearInterval(this.intervalId) //清除计时器
      this.intervalId = null //设置为null
    },
    error() {
      this.$msSystem.message('人员列表查询失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {
    this.clear()
  }
}
</script>

<style lang="less" scoped>
@import '../css/index.less';
.ms-table /deep/.ms-table-header-checkbox .el-checkbox__inner {
  width: 14px !important;
  height: 14px !important;
  margin-right: 1px !important;
  border-color: #dcdfe6 !important;
}
.ms-table /deep/.ms-table-header-checkbox .el-checkbox__input.is-checked .el-checkbox__inner::after {
  top: 1px !important;
  left: 4px !important;
}
.ms-table /deep/.ms-table-header-checkbox .el-checkbox__input.is-checked .el-checkbox__inner {
  border-color: rgb(38, 131, 235) !important;
}
</style>

<style lang="less"></style>
