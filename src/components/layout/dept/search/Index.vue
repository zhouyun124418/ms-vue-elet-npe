<template>
  <!-- 单科查询 -->
  <div class="dept-search-index">
    <div class="dept-search-index-left" v-show="ifPanelShow">
      <ms-headline :title="deptSearchModule === 7 || deptSearchModule === 10 || deptSearchModule === 13 || deptSearchModule === 14 || deptSearchModule === 9 || deptSearchModule === 15 ? '检索条件' : '信息查询'" slotLayout="right">
        <div class="dept-search-index-left-btnbox" @click="ifPanelShow = false">
          <i :class="ifShowIcon" />
        </div>
      </ms-headline>
      <div class="dept-search-index-left-search">
        <div class="dept-search-index-left-search-department" v-if="deptSearchModule === 16 && departmentList.length > 0">
          <div class="dept-search-index-left-search-department-item" v-for="(item, index) in departmentList" :key="index">{{ item.deptName }}</div>
        </div>
        <div class="dept-search-index-left-search-radiobox" v-if="deptSearchModule === 9 || deptSearchModule === 15">
          <span>主检结果：</span>
          <el-radio-group class="ms-radio-group" v-model="deptSearchState">
            <el-radio class="ms-radio" label="5" @click.native.stop="changeEvent('5', $event)">待审核</el-radio>
            <el-radio class="ms-radio" label="6" @click.native.stop="changeEvent('6', $event)">已审核</el-radio>
          </el-radio-group>
        </div>
        <div class="dept-search-index-left-search-radiobox" v-if="deptSearchModule === 16">
          <span>录入状态：</span>
          <el-radio-group class="ms-radio-group" v-model="deptSearchState" @change="setSearch">
            <el-radio class="ms-radio" label="1">已检查</el-radio>
            <el-radio class="ms-radio" label="2">未检查</el-radio>
          </el-radio-group>
        </div>
        <!-- 职业、公卫主检 -->
        <div class="dept-search-index-left-search-radiobox" v-if="deptSearchModule === 7 || deptSearchModule === 13 || deptSearchModule === 14 || deptSearchModule === 10">
          <span>体检结果：</span>
          <el-radio-group class="ms-radio-group" v-model="deptSearchState">
            <el-radio class="ms-radio" label="1" @click.native.stop="changeEvent('1', $event)">全部合格</el-radio>
            <el-radio class="ms-radio" label="2" @click.native.stop="changeEvent('2', $event)">带不合格</el-radio>
            <el-radio class="ms-radio" v-if="deptSearchModule === 7 || deptSearchModule === 10" label="3" @click.native.stop="changeEvent('3', $event)">复检</el-radio>
            <el-radio class="ms-radio" label="4" @click.native.stop="changeEvent('4', $event)">已主检</el-radio>
          </el-radio-group>
        </div>
        <div class="dept-search-index-left-search-inputbox">
          <el-input v-if="deptSearchModule && deptSearchModule !== 8 && deptSearchModule !== 999 && deptSearchModule !== 1000" ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请扫描或输入体检编号" @keyup.enter.native="setSearch" clearable>
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click="setSearch"></el-button>
          </el-input>
          <el-input v-if="deptSearchModule === 999" ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请输入体检编号" @keyup.enter.native="setSearch" clearable @clear="setSearch">
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click="setSearch"></el-button>
          </el-input>
          <el-input v-if="deptSearchModule === 1000" ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="chgdhxcod" placeholder="请输入通知单号" @keyup.enter.native="setSearch" clearable @clear="setSearch">
            <el-button slot="append" icon="iconfont icon_op-Scan-L" @click="setSearch"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click="ifTermShow = !ifTermShow"></el-button>
        </div>
        <div class="dept-search-index-left-search-radiobox" v-if="deptSearchModule === 999">
          <span>付费方式：</span>
          <el-radio-group class="ms-radio-group" v-model="crpdrt">
            <el-radio class="ms-radio" :label="0">预付费</el-radio>
            <el-radio class="ms-radio" :label="1">后付费</el-radio>
          </el-radio-group>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <dept-search-info-index ref="deptSearchInfoIndex" v-show="ifInfoShow" @eventInfoShowTrue="ifInfoShow = true" @eventInfoShowFalse="ifInfoShow = false" :deptSearchModule="deptSearchModule" :deptSearchType="deptSearchType"></dept-search-info-index>
      <transition name="el-zoom-in-top">
        <dept-search-term-index ref="deptSearchTermIndex" v-show="ifTermShow" @eventSearch="deptSearchTermSearch" @eventEditingMessage="editingMessage" @eventCheckShow="eventCheckShow" @eventBhkCodeClear="deptSearchTermBhkCodeClear" :bhkCode="bhkCode" :deptSearchModule="deptSearchModule" @getCreditPersonList="getCreditPersonList" @getCreditNoticeList="getCreditNoticeList" :deptSearchIndexLeftSearchHeight="deptSearchIndexLeftSearchHeight" :deptSearchState="deptSearchState" :deptSpecFunc="deptSpecFunc" :deptId="deptId" :chgdhxcod="chgdhxcod" :collType="collType" :editing="editing" :checkRow="checkRow" :deptSearchType="deptSearchType" :crpdrt="crpdrt" @getInfo="getInfo" :department-list="departmentList"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <el-table class="ms-table has-height" style="width: 100%;" v-if="deptSearchModule === 7 || deptSearchModule === 9 || deptSearchModule === 13 || deptSearchModule === 14 || deptSearchModule === 10 || deptSearchModule === 15" ref="tableRef" :key="times" :max-height="tableMaxHeight" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe>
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
      <div v-else-if="deptSearchModule === 999" style="flex:1;height:0">
        <el-table ref="tableRef" class="ms-table has-height" style="width: 100%;" height="100%" row-key="rid" :data="personList" highlight-current-row border stripe @current-change="personCreditTableCurrentChange" :max-height="tableMaxHeight">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <!-- <el-table-column prop="submitDate" width="100px" header-align="center" align="center" label="提交日期" show-overflow-tooltip>
            <template slot-scope="scope">
              <div style="text-align:center">
                {{ scope.row.submitDate ? scope.row.submitDate.split(' ')[0] : '--' }}
              </div>
            </template>
          </el-table-column> -->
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
              <div style="width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">{{ scope.row.personName }}</div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else-if="deptSearchModule === 1000" style="flex:1;height:0">
        <el-table ref="tableRef" class="ms-table has-height" style="width: 100%;" height="100%" row-key="rid" :data="noticeList" highlight-current-row border stripe @current-change="noticeCreditTableCurrentChange" :max-height="tableMaxHeight">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <!-- <el-table-column prop="submitDate" width="100" header-align="center" align="left" label="提交日期" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.submitDate ? scope.row.submitDate.split(' ')[0] : '--' }}
            </template>
          </el-table-column> -->
          <el-table-column header-align="center" width="170" align="left" label="通知单号" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.chgdhxcod }}
              <ms-sign innerBgColor="#E2564F" v-if="scope.row.drtctg === 2" style="margin-left:5px">退回</ms-sign>
              <ms-sign innerBgColor="#41b678" v-if="scope.row.drtctg === 1" style="margin-left:5px">通过</ms-sign>
              <ms-sign innerBgColor="#ffaf01" v-if="scope.row.drtctg === 0" style="margin-left:5px">待审核</ms-sign>
            </template>
          </el-table-column>
          <el-table-column prop="payUnit" header-align="center" align="left" label="企业名称" show-overflow-tooltip>
            <template slot-scope="scope">
              <div style="width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">{{ scope.row.payUnit }}</div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-table class="ms-table has-height" style="width: 100%;" v-else ref="tableRef" :max-height="tableMaxHeight" row-key="dgnId" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe :key="times">
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column width="40" align="center" :resizable="false" v-if="deptSearchModule === 16">
          <template slot-scope="scope">
            <el-checkbox v-model="checkedData" @change="selected(scope.row)" :label="scope.row"></el-checkbox>
          </template>
        </el-table-column>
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
      <el-pagination class="ms-pagination" @current-change="getCurrentPageData()" v-if="((deptSearchModule === 7 || deptSearchModule === 10 || deptSearchModule === 13 || deptSearchModule === 14) && deptSearchState !== '1' && deptSearchState !== '4') || ((deptSearchModule === 9 || deptSearchModule === 15) && deptSearchState !== '5')" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
      <div class="dept-search-index-left-line" v-if="dataList && dataList.length > 0 && (((deptSearchModule === 7 || deptSearchModule === 10 || deptSearchModule === 13 || deptSearchModule === 14) && deptSearchState !== '1' && deptSearchState !== '4') || ((deptSearchModule === 9 || deptSearchModule === 15) && deptSearchState !== '5'))"></div>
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
  name: 'DeptSearchIndex',
  components: { DeptSearchInfoIndex, DeptSearchTermIndex },
  props: {
    deptSearchModule: { type: Number, required: true },
    deptSearchType: { type: Number, required: false },
    deptSpecFunc: { type: String, required: false },
    deptId: { type: String, required: false },
    collType: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    departmentList: { type: Array, required: false, default: () => [] }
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
      chgdhxcod: '', //通知单号
      dataList: [],
      checkedData: [],
      checkRow: undefined,
      ifBhkCodeSearch: false,
      ifCancel: false,
      deptSearchState: this.deptSearchModule === 9 || this.deptSearchModule === 15 ? '5' : '1',
      oldDeptSearchState: '',
      times: new Date().valueOf(),
      currentPage: 1,
      pageSize: 30,
      total: 0,
      pageData: [],
      intervalId: null,
      ifPanelShow: true,
      checkflag: false,
      dngLockList: [],
      searchEditing: true,
      personList: [],
      noticeList: [],
      crpdrt: 0
    }
  },
  watch: {
    deptSpecFunc() {
      this.bhkCode = ''
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].resetSearch())
    },
    deptId() {
      this.bhkCode = ''
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].resetSearch())
    },
    collType() {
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
  created() {
    if (this.deptSearchModule === 7 || this.deptSearchModule === 10 || this.deptSearchModule === 13 || this.deptSearchModule === 14) {
      this.getDgnLockList()
      // 每5秒钟查看列表锁定信息
      this.dataRefreh()
    }
    //this.setSearch()
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-index'), this.depSearchIndexCallback)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-info-index'), this.deptSearchInfoIndexCallback)
    // 监听左侧单选框在体检编号上时父元素的高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('dept-search-index-left-search'), this.deptSearchIndexLeftSearchCallback)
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
      const paginHeight = ((this.deptSearchModule === 7 || this.deptSearchModule === 10 || this.deptSearchModule === 13 || this.deptSearchModule === 14) && this.deptSearchState !== '1') || ((this.deptSearchModule === 9 || this.deptSearchModule === 15) && this.deptSearchState !== '5') ? 12 : 0
      const showHeight = !this.ifInfoShow ? 0 : this.deptSearchInfoIndexHeight
      return this.depSearchIndexHeight - showHeight - paginHeight - this.deptSearchIndexLeftSearchHeight - paginHeight - (this.dataList.length > 0 ? 2 : 1)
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
      if (e.target.tagName === 'INPUT') return
      this.deptSearchState = index
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, index)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search())
    },
    // 查询结果显示
    deptSearchTermSearch(dataList, deptSearchState) {
      this.$emit('getDataListLength', dataList.length)
      // 隐藏搜索框
      this.ifTermShow = false
      // 表格数据设置
      this.tableDataList(dataList)
      // 体检结果赋值（主检、主检审核 7、9）
      if ((this.deptSearchModule === 7 || this.deptSearchModule === 9 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 15 || this.deptSearchModule === 10) && dataList.length && this.bhkCode) {
        this.deptSearchState = !deptSearchState ? this.deptSearchState : `${deptSearchState}`
        this.checkflag = ~~this.deptSearchState === 1 || ~~this.deptSearchState === 4 || ~~this.deptSearchState === 5 ? true : false
      }
      // if (this.deptSearchModule === 10) {
      //   if (['1', '2', '4'].includes(`${deptSearchState}`)) {
      //     this.deptSearchState = `${deptSearchState}`
      //   }
      //   this.checkflag = ~~this.deptSearchState === 1 || ~~this.deptSearchState === 5 ? true : false
      // }
      // 清空体检编号
      this.deptSearchTermBhkCodeClear()
    },
    // 分页查询
    getCurrentPageData() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
    },
    // 表格数据设置
    tableDataList(dataList) {
      if (((this.deptSearchModule === 7 || this.deptSearchModule === 10 || this.deptSearchModule === 13 || this.deptSearchModule === 14) && this.deptSearchState !== '1') || ((this.deptSearchModule === 9 || this.deptSearchModule === 15) && this.deptSearchState !== '5')) {
        this.total = dataList.length
        this.totalPage = Math.ceil(dataList.length / this.pageSize)
        this.pageData = JSON.parse(JSON.stringify(dataList))
        this.getCurrentPageData()
      }
      this.ifBhkCodeSearch = this.bhkCode !== undefined && this.bhkCode !== null && this.bhkCode !== ''
      // 赋值表格数据
      this.dataList.splice(0, this.dataList.length)
      for (let i = 0, length = dataList.length; i < length; i++) {
        this.dataList.push(dataList[i])
      }
      // this.$emit('eventtableDataList', this.dataList)
      // 默认选中第一条
      this.tableCurrent(this.dataList.length > 0 ? 0 : -1)
    },
    // 清空体检编号/通知单号
    deptSearchTermBhkCodeClear(flag) {
      if (flag) {
        // 主检(取消主检结果选择)
        if (~~this.deptSearchModule === 7 || ~~this.deptSearchModule === 10 || ~~this.deptSearchModule === 13 || ~~this.deptSearchModule === 14 || ~~this.deptSearchModule === 9 || ~~this.deptSearchModule === 15) {
          this.deptSearchState = (this.oldDeptSearchState && this.oldDeptSearchState) || this.deptSearchState
        }
      }
      this.chgdhxcod = ''
      this.bhkCode = ''
      this.$refs['bhkCodeInputRef'] && this.$refs['bhkCodeInputRef'].focus()
    },
    // 表格选中项设置
    tableCurrent(index) {
      // if (index == 0 && this.checkflag) {
      //   this.goToLock(this.dataList[index])
      //   this.checkedData.push(this.dataList[index])
      // }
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
    // 减免选中项
    creditTableCurrentChange() {},
    // 表格选中项改变事件
    tableCurrentChange(row) {
      if (this.ifCancel) return (this.ifCancel = false)
      // 未经过子组件查询
      if (this.searchEditing) {
        if (!this.editing || row === undefined || row === null || (row !== undefined && row !== null && this.checkRow !== undefined && this.checkRow !== null && row.bhkCode === this.checkRow.bhkCode)) return this.tableConfirmChange(row)
        // 表格选中项改变弹窗确认切换
        this.tableChangeMessageBox('当前人员未保存，切换将清除信息，是否确认切换？', row)
      } else {
        // 经过子组件查询
        // if (row === undefined || row === null || (row !== undefined && row !== null && this.checkRow !== undefined && this.checkRow !== null && row.bhkCode === this.checkRow.bhkCode)) return this.tableConfirmChange(row)
        this.searchEditing = true
        return this.tableConfirmChange(row)
        // 表格选中项改变弹窗确认切换
        //this.tableChangeMessageBox('当前人员未提交，请确认是否重新选择', row)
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
        if ((this.deptSearchModule === 7 || this.deptSearchModule === 10 || this.deptSearchModule === 13 || this.deptSearchModule === 14) && !this.checkflag) {
          this.goToLock(row)
        }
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
    setSearch(flag = true) {
      if (this.deptSearchModule === 999 || this.deptSearchModule === 1000) {
        if (!this.chgdhxcod && !this.bhkCode && flag) {
          return
        }
        const arr = this.deptSearchModule === 999 ? this.personList : this.noticeList
        if (arr.length > 0 && arr[arr.length - 1].rid === undefined) {
          this.chgdhxcod = ''
          this.bhkCode = ''
          return this.$msSystem.message('当前有新增待减免项!', 'warning')
        }
      }
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search())
    },
    setReloadSearch() {
      // 去除多选数据
      this.checkedData = []
      this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search())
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
    selected(row) {
      if (this.deptSearchModule === 16) {
        this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
        return
      }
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
      this.$emit('eventTableMultipleChoice', this.checkedData, this.deptSearchState)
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
      }, 5000)
    },
    // 停止定时器
    clear() {
      clearInterval(this.intervalId) //清除计时器
      this.intervalId = null //设置为null
    },
    //获取减免人员列表
    getCreditPersonList(data) {
      this.$parent.$parent.checkPersonalList = []
      this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow({})
      if (data.length === 0) {
        this.$parent.$parent.layoutActionList = [
          { name: 'xz', disabled: false },
          { name: 'tj', disabled: true },
          { name: 'chex', disabled: true }
        ]
      }
      if (this.bhkCode && data.length > 0) {
        if (data[0].ifSett) {
          return this.$msSystem.message('该人员已收费，不能减免！', 'warning')
        }
        this.personList = data
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.personList[0])
      } else {
        this.personList = data
        // if (this.personList.length > 0) {
        //   this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.personList[0])
        // }
      }
      this.bhkCode = ''
      this.ifTermShow = false
    },
    //人员减免选中改变
    async personCreditTableCurrentChange(row) {
      if (row.rid === undefined) {
        return
      }
      if (this.personList[this.personList.length - 1].rid === undefined) {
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
          this.$refs.tableRef.setCurrentRow(this.personList[this.personList.length - 1])
          return
        }
        this.personList.splice(this.personList.length - 1, 1)
      }
      this.$emit('eventSelectRow', row)
    },
    //通知单减免选中改变
    async noticeCreditTableCurrentChange(row) {
      if (row.rid === undefined) {
        return
      }
      if (this.noticeList[this.noticeList.length - 1].rid === undefined) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前通知单减免未提交,是否切换？', '信息提示', {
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
          this.$refs.tableRef.setCurrentRow(this.noticeList[this.noticeList.length - 1])
          return
        }
        this.noticeList.splice(this.noticeList.length - 1, 1)
      }
      this.$emit('eventSelectRow', row)
    },
    getCreditNoticeList(data) {
      this.$parent.$parent.checkPersonalList = []
      this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow({})
      if (data.length === 0) {
        this.$parent.$parent.layoutActionList = [
          { name: 'xz', disabled: false },
          { name: 'tj', disabled: true },
          { name: 'chex', disabled: true }
        ]
      }
      if (this.chgdhxcod && data.length > 0) {
        if (data[0].ifSett) {
          return this.$msSystem.message('该通知单已收费，不能减免！', 'warning')
        }
        this.noticeList = data
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.noticeList[0])
      } else {
        this.noticeList = data
        // if (this.noticeList.length > 0) {
        //   this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.noticeList[0])
        // }
      }
      this.chgdhxcod = ''
      this.ifTermShow = false
    },
    //新增选中当前行
    setPersonRowSelect(row) {
      this.personList.push(row)
      this.$refs.tableRef.setCurrentRow(row)
    },
    //新增选中当前行
    setNoticeRowSelect(row) {
      this.noticeList.push(row)
      this.$refs.tableRef.setCurrentRow(row)
    },
    getInfo(row, info) {
      this.$parent.$parent.getInfo(row, info)
    }
  },
  beforeDestroy() {
    this.clear()
  }
}
</script>

<style lang="less" scoped>
.dept-search-index {
  display: flex !important;
  width: 100% !important;
  height: calc(100% - 54px) !important;
  &-left {
    position: relative !important;
    display: flex;
    flex-direction: column;
    width: 344px;
    height: 100% !important;
    background: #f2f7f9 !important;
    &-btnbox {
      display: flex !important;
      align-items: center;
      justify-content: flex-end !important;
      width: 30px !important;
      color: #22548c !important;
      cursor: pointer !important;
    }
    &-search {
      display: flex !important;
      flex-direction: column !important;
      justify-content: center !important;
      padding: 12px 0 8px 12px !important;
      &-department {
        display: flex;
        flex-wrap: wrap;
        max-height: 130px;
        padding-bottom: 8px;
        overflow-y: auto;
        &-item {
          position: relative !important;
          height: 28px !important ;
          padding: 0 16px !important;
          margin-right: 12px !important;
          margin-bottom: 12px !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          line-height: 28px !important;
          color: #047338 !important;
          // cursor: pointer !important;
          background-image: linear-gradient(#f7fff2, #e3fce5) !important;
          border: 1px solid #41b678 !important;
          border-radius: 4px !important;
          &::before {
            position: absolute !important;
            top: -1px !important;
            right: -1px !important;
            width: 14px !important;
            height: 15px !important;
            padding-right: 2px !important;
            padding-bottom: 1px !important;
            font-family: element-icons !important;
            font-size: 9px !important;
            line-height: 16px !important;
            color: #fff !important;
            text-align: right !important;
            content: '\e6da' !important;
            background: linear-gradient(135deg, #41b678 100%, transparent 0%) !important;
            background-size: 14px 14px !important;
            border-top-right-radius: 4px !important;
            border-bottom-left-radius: 15px !important;
          }
        }
      }
      &-radiobox {
        margin-bottom: 8px !important;
        > span {
          font-size: 12px !important;
          line-height: 12px !important;
          color: rgba(32, 41, 55, 1) !important;
        }
        .ms-radio + .ms-radio {
          margin-left: 8px !important;
        }
      }
      &-btn {
        padding: 0 6px !important;
        margin-left: 6px !important;
        & > :first-child {
          color: #22548c !important;
          vertical-align: middle !important;
        }
      }
    }
    &-line {
      height: 1px !important;
      background: #d8d8d8 !important;
    }
    /deep/ .ms-table {
      //border-bottom: 1px solid #d8d8d8 !important;
      .el-table__body tr > td .cell {
        display: flex !important;
        align-items: center !important;
        .ms-sign {
          line-height: 16px !important;
        }
        .lockicon {
          display: inline-block;
          width: 16px !important;
          height: 16px !important;
          margin-left: 5px !important;
        }
      }
      .el-table__body tr:last-child td {
        border-bottom: 1px solid #c6cfde !important;
      }
    }
    /deep/ .el-table__body {
      overflow: hidden !important;
    }
    .ms-pagination.el-pagination {
      position: fixed;
      bottom: 0;
      z-index: 1000;
      box-sizing: border-box;
      width: 344px !important;
      padding: 0 !important;
      background: #fff;
      border-top: 1px solid #d3dce6;
    }
  }
  &-lefthide {
    position: relative !important;
    width: 24px;
    background: #f2f7f9 !important;
    &-btnbox {
      display: flex !important;
      align-items: center;
      justify-content: center;
      width: 100% !important;
      height: 30px !important;
      color: #22548c !important;
      cursor: pointer !important;
    }
    &-textbox {
      display: flex !important;
      align-items: center;
      justify-content: center;
      height: calc(100% - 30px) !important;
      padding-left: 7px !important;
      font-size: 12px !important;
      color: #22548c !important;
    }
  }
  &-right {
    position: relative !important;
    flex: 1 !important;
    width: calc(100% - 344px) !important;
  }
}
</style>

<style lang="less"></style>
