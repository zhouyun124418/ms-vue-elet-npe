<template>
  <div class="basic-pecards-expense-index">
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @cx="eventSearch" @dc="eventExport" @zf="eventRevoke"></action-index>
    <div class="basic-pecards-expense-index-tab">
      <div class="basic-pecards-expense-index-tab-li" :class="{ active: tab == '1' }" @click="switchTab('1')">消费明细</div>
      <div class="basic-pecards-expense-index-tab-li" :class="{ active: tab == '2' }" @click="switchTab('2')">发卡记录</div>
    </div>
    <div class="basic-pecards-expense-index-content">
      <!-- 左侧信息 -->
      <div class="basic-pecards-expense-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <SearchParametersIndex1 ref="SearchParametersIndex1Ref" @eventSearch="eventSearch" v-if="tab == '1'"></SearchParametersIndex1>
        <SearchParametersIndex2 ref="SearchParametersIndex2Ref" @eventSearch="eventSearch" v-else></SearchParametersIndex2>
      </div>
      <!-- 右侧信息 -->
      <div class="basic-pecards-expense-index-content-right">
        <ms-headline title="检索结果" class="ms-headline" slotLayout="right">
          <div style="width: 100%;">
            <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="ifSelectCurrentPage">全选当前页</el-checkbox>
          </div>
        </ms-headline>
        <SearchResultIndex1 ref="SearchResultIndex1Ref" @changeRow="changeRow" :ifSelectCurrentPage.sync="ifSelectCurrentPage" @eventChecked="eventChecked" v-if="tab == '1'"></SearchResultIndex1>
        <SearchResultIndex2 ref="SearchResultIndex2Ref" @changeRow="changeRow" :ifSelectCurrentPage.sync="ifSelectCurrentPage" @eventChecked="eventChecked" v-else></SearchResultIndex2>
      </div>
    </div>
    <RevokeIndex ref="RevokeIndexRef" :selectRow="selectRow" @refresh="eventSearch"></RevokeIndex>
  </div>
</template>

<script>
import SearchParametersIndex1 from './components/SearchParameters/index1.vue'
import SearchParametersIndex2 from './components/SearchParameters/index2.vue'
import SearchResultIndex1 from './components/SearchResult/index1.vue'
import SearchResultIndex2 from './components/SearchResult/index2.vue'
import RevokeIndex from './components/Revoke'
export default {
  name: 'BasicPecardsExpenseIndex',
  components: {
    SearchParametersIndex1,
    SearchParametersIndex2,
    SearchResultIndex1,
    SearchResultIndex2,
    RevokeIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: 'adac46b165a011ed',
      tab: '1',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: true },
        { name: 'zf', disabled: true }
      ],
      selectRow: null,
      selectList: [],
      ifSelectCurrentPage: false
    }
  },
  watch: {
    selectRow: {
      handler(v) {
        const action = this.layoutActionList.find(e => e.name === 'zf')
        if (action && v?.rid && this.tab == '2' && v?.billState !== 1) {
          action.disabled = false
        } else {
          action.disabled = true
        }
      },
      immediate: true
    },
    selectList: {
      handler(v) {
        this.layoutActionList.forEach(el => {
          if (['dc'].includes(el.name)) {
            this.$set(el, 'disabled', v.length === 0)
          }
        })
      },
      immediate: true,
      deep: true
    }
  },
  computed: {},
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  methods: {
    // 切换tab
    switchTab(val) {
      if (this.tab === val) {
        return
      }
      this.tab = val
      this.selectRow = null
    },
    // 当前选中行变更
    changeRow(row) {
      this.selectRow = row
    },
    // 获取选中的数据
    eventChecked(data) {
      this.selectList = data
    },
    // 查询
    eventSearch() {
      if (this.tab === '1') {
        const searchData = this.$refs.SearchParametersIndex1Ref?.getSearchData()
        this.$refs.SearchResultIndex1Ref?.getSearchResult(searchData)
      } else {
        const searchData = this.$refs.SearchParametersIndex2Ref?.getSearchData()
        this.$refs.SearchResultIndex2Ref?.getSearchResult(searchData)
      }
    },
    // 导出
    eventExport() {
      this.$store.commit('ROUTER_LOADING', true)
      if (this.tab === '1') {
        this.$msSystem.postJson(
          this.api + '/npe/examCardRecordExportUid-1',
          { ridList: this.selectList.map(e => e.rid) },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type == '00') {
              // 导出
              this.$msSystem.downloadUrlFile(`消费明细清单_${this.$msSystem.formatDate(new Date(), 'YYYYMMDD')}.xlsx`, this.api + `/npe/examCardRecordExportExcel-0?uid=${res.uid}`)
            } else {
              this.$msSystem.message(`${res.mess}`, 'error')
            }
          },
          this.error
        )
      } else {
        this.$msSystem.postJson(
          this.api + '/npe/examCardSendExportUid-1',
          { ridList: this.selectList.map(e => e.rid) },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type == '00') {
              // 导出
              this.$msSystem.downloadUrlFile(`发卡明细清单_${this.$msSystem.formatDate(new Date(), 'YYYYMMDD')}.xlsx`, this.api + `/npe/examCardSendExportExcel-0?uid=${res.uid}`)
            } else {
              this.$msSystem.message(`${res.mess}`, 'error')
            }
          },
          this.error
        )
      }
    },
    // 作废
    eventRevoke() {
      this.$refs.RevokeIndexRef?.setShow()
    },
    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-pecards-expense-index {
  height: 100%;
  background: rgba(242, 247, 249, 1);
  &-tab {
    display: flex;
    align-items: center;
    height: 30px;
    background: linear-gradient(180deg, #fff, #f2f7f9);
    box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
    &-li {
      width: 88px;
      height: 30px;
      font-size: 12px;
      line-height: 30px;
      text-align: center;
      cursor: pointer;
      background: #eef2f7;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
    }
    .active {
      font-weight: 600;
      color: #3953b3;
      background: linear-gradient(180deg, #fff, #f2f7f9);
    }
  }
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 90px);
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 346px !important;
      height: 100%;
      border-right: 4px solid #d1d6df;
      .ms-headline {
        .arrow {
          color: #22548c !important;
          cursor: pointer;
        }
      }
    }
    &-right {
      width: calc(100% - 346px);
    }
  }
}
</style>
