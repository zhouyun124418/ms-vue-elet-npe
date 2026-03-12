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
        <!-- 职业、公卫主检 -->
        <div class="dept-search-index-left-search-radiobox">
          <span>体检结果：</span>
          <el-radio-group class="ms-radio-group" v-model="deptSearchState">
            <el-radio class="ms-radio" label="1" @click.native.stop="changeEvent('1', $event)">全部合格</el-radio>
            <el-radio class="ms-radio" label="2" @click.native.stop="changeEvent('2', $event)">带不合格</el-radio>
            <el-radio class="ms-radio" label="3" @click.native.stop="changeEvent('3', $event)">复检</el-radio>
            <el-radio class="ms-radio" label="4" @click.native.stop="changeEvent('4', $event)">已主检</el-radio>
          </el-radio-group>
        </div>
        <div class="dept-search-index-left-search-inputbox">
          <el-input ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请扫描或输入体检编号" @keyup.enter.native="getListByTab" clearable>
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click.stop="getListByTab"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click.stop="ifTermShow = !ifTermShow"></el-button>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" :deptSearchModule="deptSearchModule"></dept-search-info-index>
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" :tabIndex="tabIndex" @getMyList="getListByTab" @eventGetBhkCode="receiveBhkCode" @eventSearch="deptSearchTermSearch" @eventEditingMessage="editingMessage" @eventCheckShow="eventCheckShow" @eventBhkCodeClear="deptSearchTermBhkCodeClear" :bhkCode="bhkCode" :deptSearchModule="deptSearchModule" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" @setcurrentpage="setcurrentpage" :deptSearchState="deptSearchState" :editing="editing" :checkRow="checkRow" :crpdrt="crpdrt" @getInfo="getInfo"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <ms-tab-two leftContent="全部待检" rightContent="我的待检" @eventActive="eventActive" :active="tabIndex" v-if="deptSearchState != 4"></ms-tab-two>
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
      <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" v-show="tabIndex == 0" v-clickoutside="outClick" @row-contextmenu="showAddMyRecord" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row :max-height="tableMaxHeight" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <!-- <el-table-column width="40" align="center" :resizable="false" v-if="checkflag">
          <template slot-scope="scope">
            <el-checkbox :disabled="scope.row.dgnLock" v-model="checkedData" @change="selected(scope.row)" :label="scope.row"></el-checkbox>
          </template>
        </el-table-column> -->
        <el-table-column width="46" align="center" :resizable="false" v-if="checkflag" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'dgnId', 'checked', { eventCheckboxChange, eventAllDataList })">
          <template slot-scope="scope">
            <el-checkbox :disabled="scope.row.dgnLock" v-model="scope.row.checked" @change="selected(scope.row, scope.row.checked)" label=""></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'personName'">
              {{ scope.row.personName || '--' }}
              <el-tooltip class="item" :content="'锁定人：' + scope.row.dgnLockDoc || ''" placement="bottom-end" v-if="scope.row.dgnLock" effect="dark">
                <i class="lockicon" v-if="scope.row.dgnLock" :style="lockIcon" />
              </el-tooltip>
              <ms-sign style="margin-left: 10px;" v-if="scope.row.peType == 2" innerBgColor="#41b678">招工</ms-sign>
              <ms-sign style="margin-left: 10px;" v-if="scope.row.IF_RHK" innerBgColor="#FEA726">复</ms-sign>
            </template>
            <template v-else>{{ scope.row[header.prop] || '--' }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination ms-small-pagination" v-show="tabIndex == 0" small @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
      </el-pagination>

      <!-- 我的待检 -->
      <div class="my-wait-check-btn" v-show="tabIndex == 1">
        <div class="add-and-delete" v-show="!myList || myList.length == 0">
          <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;margin: auto;" icon="iconfont icon_op-AddLine-L" @click="addPersonList">&nbsp;&nbsp;增加我的体检人</el-button>
        </div>
        <div class="add-and-delete" v-show="myList && myList.length > 0">
          <el-button class="ms-button ms-button-text-icon-28" style="width: 150px !important;" icon="iconfont icon_op-AddLine-L" @click="addPersonList">&nbsp;&nbsp;添加</el-button>
          <el-button class="ms-button ms-button-text-icon-28" style="width: 150px !important;" icon="iconfont icon_op-Delete-L" :disabled="!myPersonCheckList || myPersonCheckList.length === 0" @click="removeMyPerson(1)">&nbsp;&nbsp;移除</el-button>
        </div>
      </div>
      <el-table class="ms-table has-height" style="width: 100%;" v-clickoutside="outClick" @selection-change="myPersonCheckChange" @row-contextmenu="showRemoveMyRecord" ref="tableRef2" row-key="dgnId" :data="myList" @current-change="tableCurrentChange" highlight-current-row :max-height="tableMaxHeight2" border stripe v-show="tabIndex == 1">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey2 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'personName'">
              {{ scope.row.personName || '--' }}
              <i class="ms-subtitle-button-tip2 ms-subtitle-button" v-if="scope.row.ifLater" style="margin-left: 5px;"></i>
              <ms-sign style="margin-left: 10px;" v-if="scope.row.peType == 2" innerBgColor="#41b678">招工</ms-sign>
              <ms-sign style="margin-left: 10px;" v-if="scope.row.IF_RHK" innerBgColor="#FEA726">复</ms-sign>
            </template>
            <template v-else>{{ scope.row[header.prop] || '--' }}</template>
          </template>
        </el-table-column>
      </el-table>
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
    <!-- 添加待检记录弹框 -->
    <wait-inspection-index ref="waitInspectionIndexRef" @addSuccess="getMyList"></wait-inspection-index>

    <div class="add-menu-box" :style="addBoxStyle" v-show="addMenuShow">
      <div class="add-menu-box-content" @click="addMyPerson">
        <i class="ms-subtitle-button-select ms-subtitle-button" />
        <span>添加待检</span>
      </div>
      <div class="add-menu-box-content" v-if="addMyCurrentRecord.dgnLock" @click="removeLock" style=" border-top: 1px solid #d2d8e3;">
        <i class="ms-subtitle-button-delete ms-subtitle-button" style="color: #2683eb;" />
        <span>解锁</span>
      </div>
    </div>

    <div class="remove-menu-box" :style="removeBoxStyle" v-show="removeMenuShow">
      <div class="remove-menu-box-content" @click="addTip(true)" v-if="removeMyCurrentRecord && !removeMyCurrentRecord.ifLater">
        <i class="ms-subtitle-button-tip ms-subtitle-button" />
        <span>稍后检查</span>
      </div>
      <div class="remove-menu-box-content" @click="addTip(false)" v-else>
        <i class="ms-subtitle-button-recovery ms-subtitle-button" />
        <span>删除标记</span>
      </div>
      <div class="remove-menu-box-content" @click="removeMyPerson(2)">
        <i class="ms-subtitle-button-delete ms-subtitle-button" style="color: #2683eb;" />
        <span>移除</span>
      </div>
    </div>
  </div>
</template>

<script>
import DeptSearchInfoIndex from './components/info/Index.vue'
import DeptSearchTermIndex from './components/term/Index.vue'
import WaitInspectionIndex from './components/waitInspection/Index.vue'
import Clickoutside from 'ms-vue-element/src/utils/clickoutside'

export default {
  name: 'DeptSearchIndex10',
  components: { DeptSearchInfoIndex, DeptSearchTermIndex, WaitInspectionIndex },
  directives: { Clickoutside },
  props: {
    deptSearchModule: { type: Number, required: true },
    editing: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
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
      intervalId: null,
      ifPanelShow: true,
      checkflag: false,
      dngLockList: [],
      searchEditing: true,
      crpdrt: 0,
      updateEditing: false, //编辑状态下不需要再次弹窗
      issearch: false,
      oldbhkCode: '',
      oldedbhkCode: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableKey2: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      isCurrentChange: false,
      clearx: true,
      tabIndex: 1,
      addBoxLeft: 0,
      addBoxTop: 0,
      addMenuShow: false,
      addMyCurrentRecord: {},
      myPersonCheckList: [],
      removeMyCurrentRecord: {},
      removeBoxLeft: 0,
      removeBoxTop: 0,
      removeMenuShow: false,
      myList: [],
      bhkCodeSearch: ''
    }
  },
  watch: {
    // 主检结果
    deptSearchState(newValue, oldValue) {
      this.oldDeptSearchState = oldValue
      this.checkedData = []
      // this.checkRow = undefined
    },
    ifPanelShow() {
      this.$emit('eventIfPanelShow', this.ifPanelShow)
    },
    checkRow(newV, oldV) {
      if (oldV && newV?.bhkCode == oldV?.bhkCode && newV?.rid == oldV?.rid) {
        if (newV.dgnLock) {
          this.$nextTick(() => {
            setTimeout(() => {
              this.$emit('changeLock', newV.dgnLock, newV.comTag)
            }, 1000)
          })
        }
      }
      // if (oldV && newV?.bhkCode == oldV?.bhkCode && newV?.rid == oldV?.rid) {
      //   this.$nextTick(() => {
      //     this.$emit('changeLock', newV)
      //   })
      // }
    }
  },
  created() {
    this.getDgnLockList()
    // 每5秒钟查看列表锁定信息
    this.dataRefreh()
  },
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
    removeBoxStyle() {
      return `position: fixed;top: ${this.removeBoxTop}px;left: ${this.removeBoxLeft}px;`
    },
    addBoxStyle() {
      return `position: fixed;top: ${this.addBoxTop}px;left: ${this.addBoxLeft}px;`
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
      const tabHeight = this.deptSearchState == 4 ? 30 : 0
      return this.depSearchIndexHeight - showHeight - this.deptSearchIndexLeftSearchHeight - paginHeight - (this.dataList.length > 0 ? 2 : 1) - 30 + tabHeight
    },
    tableMaxHeight2() {
      const showHeight = !this.ifInfoShow ? 0 : this.deptSearchInfoIndexHeight
      return this.depSearchIndexHeight - showHeight - this.deptSearchIndexLeftSearchHeight - 69 - (this.dataList.length > 0 ? 2 : 1)
    },
    userinfo() {
      return this.$store.state.users
    }
  },
  methods: {
    async getListByTab() {
      if (this.tabIndex == 0) {
        this.setSearch(1, true)
      } else {
        await this.lockDgnAutoPerson()
        await this.getMyList()
      }
    },
    //打开添加人员弹框
    addPersonList() {
      this.$refs.waitInspectionIndexRef.setWaitShow()
    },
    addTip(ifLater) {
      const data = {
        peType: this.removeMyCurrentRecord.peType,
        bhkId: this.removeMyCurrentRecord.rid,
        ifLater: ifLater
      }
      this.$msSystem.postJson(
        this.api + '/npe/laterDgnPerson-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(ifLater ? '添加成功' : '移除成功', 'success')
            this.removeMyCurrentRecord = {}
            this.myPersonCheckList = []
            this.getMyList()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },

    removeLock() {
      const data = {
        dgnList: [],
        ifLock: false
      }

      data.dgnList = [
        {
          peType: this.addMyCurrentRecord.peType,
          bhkId: this.addMyCurrentRecord.rid
        }
      ]
      this.$msSystem.postJson(
        this.api + '/npe/lockDgnPerson-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message('移除成功', 'success')
            this.addMyCurrentRecord = {}
            this.setSearch(1, true)
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    //移除我的体检人 1-移除checkbox所选；2-移除当前右击
    removeMyPerson(flag) {
      const data = {
        dgnList: [],
        ifLock: false
      }

      if (flag == 1) {
        data.dgnList = this.myPersonCheckList.map(item => {
          return {
            peType: item.peType,
            bhkId: item.rid
          }
        })
      } else {
        data.dgnList = [
          {
            peType: this.removeMyCurrentRecord.peType,
            bhkId: this.removeMyCurrentRecord.rid
          }
        ]
      }
      this.$msSystem.postJson(
        this.api + '/npe/lockDgnPerson-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message('移除成功', 'success')
            this.removeMyCurrentRecord = {}
            this.myPersonCheckList = []
            this.getMyList()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },

    // 获取我的体检人列表
    // getMyList() {
    //   this.$store.commit('ROUTER_LOADING', true)
    //   this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', { deptSearchState: this.deptSearchState, ifLock: true, deptSearchModule: this.deptSearchModule }, true, true, this.myListSuccess, () => {
    //     this.$store.commit('ROUTER_LOADING', false)
    //   })
    // },

    getMyList() {
      const data = { ifLock: true, deptSearchModule: this.deptSearchModule }
      if (this.bhkCode) {
        data.bhkCode = this.bhkCode
      } else {
        const searchRef = this.$refs['deptSearchTermIndex']
        data.deptSearchState = this.deptSearchState
        // const crpt = searchRef.$refs['crptRef'] && searchRef.$refs['crptRef'].getCrpt()
        // data.crptId = crpt ? crpt.rid : undefined
        data.perCrptIds = searchRef.msForm.perCrptIds || ''
        data.rcdDateStart = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = searchRef.$refs['rcdDateRef'] && searchRef.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateStart()
        data.peDateEnd = searchRef.$refs['peDateRef'] && searchRef.$refs['peDateRef'].getDateEnd()
        data.personNameLike = searchRef.msForm.personNameLike ? searchRef.msForm.personNameLike : undefined
        data.peTypes = searchRef.msForm.peTypes.length > 0 ? searchRef.msForm.peTypes.join(',') : ''
        data.bhkCodeStart = searchRef.msForm.bhkCodeStart
        data.bhkCodeEnd = searchRef.msForm.bhkCodeEnd
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDeptSearchCyzgzjList-1', data, true, true, this.myListSuccess, () => {
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    myListSuccess(data) {
      if (data.type === '00') {
        this.myList = data.bhkList
        this.bhkCode = ''
        this.deptSearchState = data.deptSearchState + ''
        this.$nextTick(() => {
          this.myListtableCurrent(this.myList.length > 0 ? 0 : -1)
        })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    outClick() {
      this.addMenuShow = false
      this.removeMenuShow = false
    },
    showAddMyRecord(row, column, event) {
      event.preventDefault()
      if (!row.deptSearchState && this.deptSearchState == 4) return
      if (row.deptSearchState && row.deptSearchState == 4) return
      const zoom = document.body.style.zoom
      //保存添加我的体检人当前右击的记录
      this.addMyCurrentRecord = row
      this.addBoxLeft = event.clientX / zoom
      this.addBoxTop = event.clientY / zoom
      this.addMenuShow = true
    },
    showRemoveMyRecord(row, column, event) {
      event.preventDefault()
      if (this.deptSearchState == 4) return
      const zoom = document.body.style.zoom
      //保存添加我的体检人当前右击的记录
      this.removeMyCurrentRecord = row
      this.removeBoxLeft = event.clientX / zoom
      this.removeBoxTop = event.clientY / zoom
      this.removeMenuShow = true
    },

    //我的体检人选中数据
    myPersonCheckChange(val) {
      this.myPersonCheckList = val
      this.$emit('eventTableMultipleChoice', this.deptSearchState == 1 ? this.myPersonCheckList : [], this.deptSearchState)
    },
    addMyPerson() {
      this.addMenuShow = false
      const data = {
        dgnList: [
          {
            peType: this.addMyCurrentRecord.peType,
            bhkId: this.addMyCurrentRecord.rid
          }
        ],
        ifLock: true
      }
      this.$msSystem.postJson(
        this.api + '/npe/lockDgnPerson-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00' && data.errorList.length > 0) {
            this.$msSystem.message(data.errorList[0], 'error')
            this.addMyCurrentRecord = {}
          } else if (data.type === '00' && data.errorList.length == 0) {
            this.$msSystem.message('添加成功', 'success')
            this.addMyCurrentRecord = {}
            this.setSearch(this.currentPage, true)
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    //tab切换
    async eventActive(index) {
      if (this.deptSearchState == 4) {
        this.deptSearchState = 1
      }
      this.tabIndex = index
      this.dataList = []
      this.checkedData = []
      this.myPersonCheckList = []
      this.$emit('eventTableMultipleChoice', [], this.deptSearchState)
      if (index == 1) {
        await this.lockDgnAutoPerson()
        await this.getMyList()
        this.$refs['tableRef2'] && this.$refs['tableRef2'].setCurrentRow()
      } else {
        this.changeEvent(this.deptSearchState)
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow()
      }
    },

    receiveBhkCode(bhkCode) {
      this.bhkCodeSearch = bhkCode
    },

    // 表格选中项设置
    myListtableCurrent(index) {
      if (index >= this.myList.length || index < 0) {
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
              this.tableCurrentChange(this.myList[index])
            }
            this.oldedbhkCode = this.oldbhkCode
            this.oldbhkCode = ''
          } else {
            this.checkRow = this.myList[index]
          }
          this.$refs['tableRef2'] && this.$refs['tableRef2'].setCurrentRow(this.myList[index])
        })
      }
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
      // 查询条件
      const data = {
        deptSearchModule: this.deptSearchModule,
        // currentPage: this.currentPage,
        peTypes: searchRef.msForm.peTypes.length > 0 ? searchRef.msForm.peTypes.join(',') : ''
      }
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
        data.deptSearchState = searchRef.msForm.deptSearchState
        // 解锁当前登录人员锁定
        searchRef.unLockAll()
        if (searchRef.deptSearchState == 4) {
          data.jdgdatStart = searchRef.$refs['inspectionDateRef'] && searchRef.$refs['inspectionDateRef'].getDateStart()
          data.jdgdatEnd = searchRef.$refs['inspectionDateRef'] && searchRef.$refs['inspectionDateRef'].getDateEnd()
        }
        if (searchRef.msForm.workState) {
          data.workState = searchRef.msForm.workState
        }
        data.deptSearchState = searchRef.deptSearchState ? searchRef.deptSearchState : undefined
        if (searchRef.deptSearchState == 1 || searchRef.deptSearchState == 4) {
          this.checkFlag = true
        } else {
          this.checkFlag = false
        }
      }
      data.ifLock = false
      this.$msSystem.get(
        this.api + '/npe/getDeptSearchList-1',
        data,
        true,
        true,
        data => {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
          setTimeout(() => {
            this.$emit('eventTableMultipleChoice', this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList(), this.deptSearchState)
          }, 1000)
          this.$forceUpdate()
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
      // this.searchAllTableList()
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
                this.$set(this.dataList[i], 'dgnLockDoc', '')
              } else {
                this.$nextTick(() => {
                  this.$set(this.dataList[i], 'dgnLock', true)
                  this.$set(this.dataList[i], 'dgnLockDoc', this.dngLockList[j].examDoctor)
                })
              }
            } else {
              this.$set(this.dataList[i], 'dgnLock', false)
              this.$set(this.dataList[i], 'dgnLockDoc', '')
            }
          }
        }
      }
    },
    // 主检、主检审核 体检结果切换 查询列表
    async changeEvent(index, e) {
      if (e && e.target.tagName === 'INPUT') return
      this.deptSearchState = index
      if (index == 4) {
        this.tabIndex = 0
      }
      if (this.tabIndex == 1) {
        await this.lockDgnAutoPerson()
        await this.getMyList()
      } else {
        this.clearx = true
        if (e && e.target.tagName === 'INPUT') return

        // 去除多选数据
        this.checkedData = []
        this.$emit('eventTableMultipleChoice', this.checkedData, index)
        this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(1, 9))
      }
      // if (e.target.tagName === 'INPUT') return
      // this.deptSearchState = index
      // // 去除多选数据
      // this.checkedData = []
      // this.$emit('eventTableMultipleChoice', this.checkedData, index)
      // this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search(1, 9))
    },
    // 查询结果显示
    deptSearchTermSearch(dataList, deptSearchState, count, refreshCode) {
      this.total = count

      this.$emit('getDataListLength', dataList.length)
      // 隐藏搜索框
      this.ifTermShow = false
      // 表格数据设置
      this.tableDataList(dataList, refreshCode)
      // 体检结果赋值（主检、主检审核 7、9）
      if (dataList.length && this.bhkCode) {
        this.deptSearchState = !deptSearchState ? this.deptSearchState : `${deptSearchState}`
        this.checkflag = ~~this.deptSearchState === 1 || ~~this.deptSearchState === 4 || ~~this.deptSearchState === 5 ? true : false
      }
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
      // console.log(this.checkedData, 'this.checkedData')
      // return
      this.currentchagne()
      // }
    },
    // term组件触发:页码重置为1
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
    tableDataList(dataList, refreshCode) {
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
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, dataList, this.total, refreshCode == 9 ? true : this.clearx)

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
    // 表格选中项改变事件
    tableCurrentChange(row) {
      if (this.ifCancel) return (this.ifCancel = false)
      // 未经过子组件查询
      if (this.searchEditing) {
        if (!this.editing || row === undefined || row === null || (row !== undefined && row !== null && this.checkRow !== undefined && this.checkRow !== null && row.dgnId === this.checkRow.dgnId) || this.updateEditing) {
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
      } else {
        // 单选锁定
        if (!this.checkflag) {
          this.goToLock(row)
        }
      }
      // 判断row的index
      const index = this.dataList.findIndex(data => {
        return data.rid === row.rid
      })
      this.getDgnLockList()
      // 获取单科查询人员信息
      this.$refs['deptSearchInfoIndex'] && this.$refs['deptSearchInfoIndex'].setDeptSearchInfo(row)
      this.deptSearchState = !row.deptSearchState ? this.deptSearchState : `${row.deptSearchState}`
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

    setSearch(currentPage = 1, refesh) {
      this.clearx = refesh
      this.currentPage = currentPage
      this.oldbhkCode = this.bhkCode
      // 去除多选数据
      // this.checkedData = []

      // this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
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
    // 五秒钟检查一次是否打开主检页面,没打开则自动解锁该医生下的所有锁定人员
    // 定时刷新数据函数
    dataRefreh() {
      // 计时器正在进行中，退出函数
      if (this.intervalId != null) {
        return
      }
      // 计时器为空，操作
      this.intervalId = setInterval(() => {
        //加载数据函数,刷新列表数据图标
        this.getDgnLockList()
      }, 10000)
    },
    // 停止定时器
    clear() {
      clearInterval(this.intervalId) //清除计时器
      this.intervalId = null //设置为null
    },
    getInfo(row, info) {
      this.$parent.$parent.getInfo(row, info)
    },
    //提交刷新主检列表
    async refreshTable() {
      if (this.tabIndex == 0) {
        this.stepNext()
      } else {
        await this.lockDgnAutoPerson()
        await this.getMyList()
      }
    },
    //前端删除当前主检，跳转下一条主检
    stepNext() {
      // 判断row的index
      const currentRow = JSON.parse(JSON.stringify(this.checkRow))
      const index = this.dataList.findIndex(data => {
        return data.rid === currentRow.rid
      })
      if (index != this.dataList.length - 1) {
        this.updateEditing = false
        const nextRow = this.dataList[index + 1]
        this.tableConfirmChange(nextRow)
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(nextRow)
      } else if (index == this.dataList.length - 1 && index != 0) {
        this.updateEditing = false
        const lastRow = this.dataList[index - 1]
        this.tableConfirmChange(lastRow)
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(lastRow)
      }
      this.dataList = this.dataList.filter(i => i.rid !== currentRow.rid)
      this.total = this.dataList.length || 0
    },
    // 主检自动分配
    lockDgnAutoPerson() {
      // 主检模块 1：招工从业 3：职业放射 6：福利
      const data = { dgnMode: 1 }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/lockDgnAutoPerson-1', data, true, true, res => {
        if (res.type !== '00') {
          this.$msSystem.message(res.mess, 'error')
          return
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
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
.add-menu-box {
  z-index: 999;
  // padding: 5px 10px;
  font-size: 12px;
  background: #fff;
  box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
  &-content {
    display: flex;
    align-items: center;
    padding: 5px 10px;
    cursor: pointer;
    span {
      margin-left: 3px;
      font-size: 12px;
    }
  }
}
.remove-menu-box {
  z-index: 999;
  font-size: 12px;
  background: #fff;
  box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
  &-content {
    display: flex;
    align-items: center;
    padding: 5px 10px;
    cursor: pointer;
    border-bottom: 1px solid #d2d8e3;
    span {
      margin-left: 3px;
      font-size: 12px;
    }
  }
}
.ms-subtitle-button {
  width: 12px;
  height: 12px;
  margin-right: 4px;
  &.ms-subtitle-button-select {
    content: url('../../../../assets/images/inspection/select.svg');
  }
  &.ms-subtitle-button-tip {
    content: url('../../../../assets/images/inspection/tips.svg');
  }
  &.ms-subtitle-button-recovery {
    content: url('../../../../assets/images/inspection/recovery.svg');
  }
  &.ms-subtitle-button-delete {
    content: url('../../../../assets/images/inspection/delete.svg');
  }
  &.ms-subtitle-button-tip2 {
    content: url('../../../../assets/images/inspection/tipsorange.svg');
  }
}
.my-wait-check-btn {
  padding: 5px 0;
  border-bottom: 1px solid #d2d8e3;
  .add-and-delete {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ms-button ::v-deep i {
    vertical-align: bottom !important;
  }
}
</style>

<style lang="less"></style>
