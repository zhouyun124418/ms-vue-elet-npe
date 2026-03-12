<template>
  <!-- 减免审核 -->
  <div class="dept-search-index">
    <div class="dept-search-index-left" v-show="ifPanelShow">
      <ms-headline title="信息查询" slotLayout="right">
        <div class="dept-search-index-left-btnbox" @click="ifPanelShow = false">
          <i :class="ifShowIcon" />
        </div>
      </ms-headline>
      <div class="dept-search-index-left-search">
        <div class="dept-search-index-left-search-inputbox">
          <el-input v-if="deptSearchModule === 1" ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="bhkCode" placeholder="请输入体检编号" @keyup.enter.native="setSearch" clearable @clear="setSearch">
            <el-button slot="append" icon="iconfont icon_op-Scan-L"></el-button>
          </el-input>
          <el-input v-if="deptSearchModule === 2" ref="bhkCodeInputRef" class="ms-input ms-input-append-button" style="width: 285px !important;" v-model.trim="chgdhxcod" placeholder="请输入通知单号" @keyup.enter.native="setSearch" clearable @clear="setSearch">
            <el-button slot="append" icon="iconfont icon_op-Scan-L"></el-button>
          </el-input>
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="searchIcon" @click="ifTermShow = !ifTermShow"></el-button>
        </div>
      </div>
      <div class="dept-search-index-left-line" v-show="ifInfoShow"></div>
      <transition name="el-zoom-in-top">
        <dept-search-term-index :deptSearchModule="deptSearchModule" :bhkCode="bhkCode" :chgdhxcod="chgdhxcod" ref="deptSearchTermIndex" v-show="ifTermShow" @getPersonList="getPersonList" @getNoticeList="getNoticeList"></dept-search-term-index>
      </transition>
      <div class="dept-search-index-left-line"></div>
      <div v-if="deptSearchModule === 1" style="flex:1;height:0">
        <el-table ref="tableRef" class="ms-table has-height" style="width: 100%;" height="100%" row-key="rid" :data="personList" highlight-current-row border stripe @current-change="personCreditTableCurrentChange">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <!-- <el-table-column prop="submitDate" width="" header-align="center" align="center" label="提交日期" show-overflow-tooltip>
            <template slot-scope="scope">
              <div style="text-align:center">
                {{ scope.row.submitDate ? scope.row.submitDate.split(' ')[0] : '--' }}
              </div>
            </template>
          </el-table-column> -->
          <el-table-column prop="bhkCode" min-width="120" header-align="center" align="center" label="体检编号" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.bhkCode }}
              <ms-sign innerBgColor="#E2564F" v-if="scope.row.reduceDataState === 2">退回</ms-sign>
            </template>
          </el-table-column>
          <el-table-column prop="personName" header-align="center" align="center" label="人员姓名" show-overflow-tooltip></el-table-column>
        </el-table>
      </div>
      <div v-else style="flex:1;height:0">
        <el-table ref="tableRef" class="ms-table has-height" style="width: 100%;" height="100%" row-key="rid" :data="noticeList" highlight-current-row border stripe @current-change="noticeCreditTableCurrentChange">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <el-table-column width="120" header-align="center" align="left" label="通知单号" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.chgdhxcod }}
              <ms-sign innerBgColor="#E2564F" v-if="scope.row.reduceDataState === 2">退回</ms-sign>
            </template>
          </el-table-column>
          <el-table-column prop="payUnit" min-width="150" header-align="center" align="left" label="缴费单位" show-overflow-tooltip></el-table-column>
        </el-table>
      </div>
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
  name: 'DeptSearchIndex',
  components: { DeptSearchTermIndex },
  props: {
    deptSearchModule: { type: Number, required: true }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      ifInfoShow: false,
      ifTermShow: false,
      bhkCode: '',
      chgdhxcod: '', //通知单号
      ifPanelShow: true,
      personList: [],
      noticeList: [],
      selectRow: {}
    }
  },
  watch: {
    ifPanelShow() {
      this.$emit('eventIfPanelShow', this.ifPanelShow)
    },
    selectRow: {
      handler(newVal) {
        this.$emit('eventSelectRow', newVal)
      },
      deep: true
    }
  },
  created() {},
  mounted() {},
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
    }
  },
  methods: {
    //获取人员列表
    getPersonList(list) {
      this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow({})
      this.ifTermShow = false
      this.personList = list
      if (this.personList.length === 0) {
        // this.$parent.$parent.layoutActionList = [
        //   { name: 'tg', disabled: true },
        //   { name: 'th', disabled: true },
        //   { name: 'chex', disabled: true },
        // ]
        this.$parent.$parent.setLayoutActionList({
          tg: true,
          th: true,
          chex: true
        })
      }

      if (this.bhkCode !== '' && this.personList.length === 0) {
        this.$msSystem.message('未查询到人员信息', 'warning')
      }

      if (this.bhkCode !== '' && this.personList.length > 0) {
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.personList[0])
      }
    },
    //人员审核选中改变
    personCreditTableCurrentChange(row) {
      this.selectRow = row
    },
    // 查询
    setSearch() {
      this.$nextTick(() => this.$refs['deptSearchTermIndex'] && this.$refs['deptSearchTermIndex'].search())
    },
    // 获取通知单列表
    getNoticeList(list) {
      this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow({})
      this.selectRow = {}
      this.ifTermShow = false
      this.noticeList = list
      if (this.noticeList.length === 0) {
        // this.$parent.$parent.layoutActionList = [
        //   { name: 'tg', disabled: true },
        //   { name: 'th', disabled: true },
        //   { name: 'chex', disabled: true },
        // ]

        this.$parent.$parent.setLayoutActionList({
          tg: true,
          th: true,
          chex: true
        })
      }
      if (this.chgdhxcod !== '' && this.noticeList.length === 0) {
        this.$msSystem.message('未查询到通知单信息', 'warning')
      }
      if (this.chgdhxcod !== '' && this.noticeList.length > 0) {
        this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.noticeList[0])
      }
    },
    //通知单审核选中改变
    noticeCreditTableCurrentChange(row) {
      this.selectRow = row
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-search-index {
  display: flex !important;
  width: 100% !important;
  height: 100% !important;
  &-left {
    position: relative !important;
    display: flex;
    flex-direction: column;
    width: 344px;
    height: 100% !important;
    background: var(--pageBackGroundColor) !important;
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
    /deep/.ms-table {
      //border-bottom: 1px solid #d8d8d8 !important;
      .el-table__body tr > td .cell {
        display: flex !important;
        align-items: center !important;
        .ms-sign {
          line-height: 12px !important;
        }
        .lockicon {
          display: inline-block;
          width: 16px !important;
          height: 16px !important;
          margin-left: 5px !important;
        }
      }
      // .el-table__body tr:last-child td {
      //   border-bottom: 1px solid #c6cfde !important;
      // }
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
