<template>
  <!-- 附表预览 -->
  <div class="report-compile-components-attachmentpreview">
    <div class="attachmentpreview_head">
      附件汇总
    </div>
    <div class="attachmentpreview_content">
      <div class="attachmentpreview_content_left">
        <div class="setbackground" style="min-width:160px;font-size:12px;" :class="{ clickstyle: showtitlestyle == index }" v-for="(title, index) in leftList" :key="index" @click="clickleftbar(index)">{{ title }}</div>
      </div>
      <div class="attachmentpreview_content_right">
        <div class="tablebox">
          <div>
            <Table10 v-show="tableHeadName === 'tableHeaderList10'" :tableHeaderList="tableHead1.tableHeaderList10" :dataList="dataList"></Table10>
            <Table11 v-show="tableHeadName === 'tableHeaderList11'" :tableHeaderList1="tableHead1.tableHeaderList11" :dataList="dataList"></Table11>
            <Table12 v-show="tableHeadName === 'tableHeaderList12'" :tableHeaderList2="tableHead1.tableHeaderList12" :dataList="dataList"></Table12>
            <Table13 v-show="tableHeadName === 'tableHeaderList13'" :tableHeaderList3="tableHead1.tableHeaderList13" :dataList="dataList"></Table13>
            <Table14 v-show="tableHeadName === 'tableHeaderList14'" :tableHeaderList4="tableHead1.tableHeaderList14" :dataList="dataList"></Table14>
            <Table15 v-show="tableHeadName === 'tableHeaderList15'" :tableHeaderList5="tableHead1.tableHeaderList15" :dataList="dataList"></Table15>
            <Table16 v-show="tableHeadName === 'tableHeaderList16'" :tableHeaderList6="tableHead1.tableHeaderList16" :dataList="dataList"></Table16>
            <Table17 v-show="tableHeadName === 'tableHeaderList17'" :tableHeaderList7="tableHead1.tableHeaderList17" :dataList="dataList"></Table17>
            <Table18 v-show="tableHeadName === 'tableHeaderList18'" :tableHeaderList8="tableHead1.tableHeaderList18" :dataList="dataList"></Table18>
            <Table19 v-show="tableHeadName === 'tableHeaderList19'" :tableHeaderList9="tableHead1.tableHeaderList19" :dataList="dataList"></Table19>
            <Table20 v-show="tableHeadName === 'tableHeaderList20'" :tableHeaderList20="tableHead2.tableHeaderList20" :dataList="dataList"></Table20>
            <Table21 v-show="tableHeadName === 'tableHeaderList21'" :tableHeaderList21="tableHead2.tableHeaderList21" :dataList="dataList"></Table21>
            <Table22 v-show="tableHeadName === 'tableHeaderList22'" :tableHeaderList22="tableHead2.tableHeaderList22" :dataList="dataList"></Table22>
            <Table23 v-show="tableHeadName === 'tableHeaderList23'" :tableHeaderList23="tableHead2.tableHeaderList23" :dataList="dataList"></Table23>
          </div>
        </div>
        <div class="pagebox">
          <el-pagination class="ms-pagination ms-small-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Table10 from './components/table.vue'
import Table11 from './components/table1.vue'
import Table12 from './components/table2.vue'
import Table13 from './components/table3.vue'
import Table14 from './components/table4.vue'
import Table15 from './components/table5.vue'
import Table16 from './components/table6.vue'
import Table17 from './components/table7.vue'
import Table18 from './components/table8.vue'
import Table19 from './components/table9.vue'
import Table20 from './components/table20.vue'
import Table21 from './components/table21.vue'
import Table22 from './components/table22.vue'
import Table23 from './components/table23.vue'

import { tableHead1, tableHead2 } from './index.js'
export default {
  name: 'ReportCompileCpmponentsAttachmentpreview',
  props: {
    peType: {
      type: [Number, String]
    }
  },
  components: {
    Table10,
    Table11,
    Table12,
    Table13,
    Table14,
    Table15,
    Table16,
    Table17,
    Table18,
    Table19,
    Table20,
    Table21,
    Table22,
    Table23
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      leftList: ['人员一览表', '未见异常人员一览表', '复查人员一览表', '职业禁忌证一览表', '疑似职业病一览表', '其他疾病或异常一览表', '重点关注一览表', '缺项人员名单', '异常率表', '不予评价人员名单'],
      showtitlestyle: 0,
      key: -1,
      dataList: [],
      reportId: null,
      currentPage: 1,
      pageSize: 0,
      total: 0,
      tableHeadName: 'tableHeaderList10',
      tableHead1: tableHead1,
      tableHead2: tableHead2
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    // 点击左侧列表
    clickleftbar(index) {
      this.currentPage = 1
      this.dataList = []
      this.key = index + 1
      this.showtitlestyle = index
      if (this.peType === 3) {
        this.tableHeadName = `tableHeaderList1${index}`
        this.leftList = ['人员一览表', '未见异常人员一览表', '复查人员一览表', '职业禁忌证一览表', '疑似职业病一览表', '其他疾病或异常一览表', '重点关注一览表', '缺项人员名单', '异常率表', '不予评价人员名单']
        this.getData(this.key, 1)
      }
      if (this.peType === 4) {
        this.tableHeadName = `tableHeaderList2${index}`
        this.leftList = ['体检结果一览表', '适任性评价一览表', '缺项情况表', '不予评价人员名单']
        if (this.key === 4) {
          this.getData('10', 1)
        } else {
          this.getData('1' + this.key, 1)
        }
      }
    },
    cellstyle() {
      return 'font-size:12px;'
    },
    // 当前页
    currentChange(currentPage) {
      if (this.peType === 3) {
        this.getData(this.key, currentPage)
      } else {
        if (this.key === 4) {
          this.getData('10', currentPage)
        } else {
          this.getData('1' + this.key, currentPage)
        }
      }
    },
    // 设置reportId
    setDataList(reportId) {
      this.reportId = reportId
      this.clickleftbar(0)
    },
    //获取数据
    getData(chartType, currentPage) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getReportChartDataList-1', { reportId: this.reportId, chartType, currentPage }, true, true, data => this.settableData(data))
    },
    // 设置表格数据
    settableData(data) {
      // this.$nextTick(() => {
      //   this.$refs.tableSortRef?.doLayout()
      // })
      if (data.type == '00') {
        this.dataList = data.chartDataList
        this.pageSize = data.pageSize
        this.total = data.chartDataCount
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  mounted() {}
}
</script>

<style lang="less" scoped>
.report-compile-components-attachmentpreview {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-top: 1px solid rgba(198, 207, 222, 1);
  .attachmentpreview_head {
    height: 34px;
    padding-left: 12px;
    line-height: 34px;
  }
  .attachmentpreview_content {
    display: flex;
    flex: 1;
    width: 100%;
    height: 100%;
    .attachmentpreview_content_left {
      width: 182px;
      border-top: 1px solid rgba(198, 207, 222, 1);
      .setbackground {
        height: 28px;
        padding-left: 12px;
        line-height: 28px;
        &:hover {
          cursor: pointer;
        }
      }
      .clickstyle {
        background: rgba(255, 212, 121, 1);
      }
    }
    .attachmentpreview_content_right {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: space-between;
      border-left: 1px solid rgba(198, 207, 222, 1);
      .tablebox {
        position: relative;
        flex: 1;
        // overflow: scroll;
        height: 100%;
        > div {
          position: absolute;
          width: 100%;
          height: 100%;
        }
      }
      // .pagebox {
      //   border-top: 1px solid rgba(198, 207, 222, 1);
      // }
    }
    /deep/.attachmentpreview_content_right {
      .ms-table thead tr th {
        border-top: 1px solid rgba(211, 220, 230, 1) !important;
      }
    }
    /deep/.ms-table .el-table__body tr td:last-child .cell {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
    /deep/.el-table__body {
      overflow: hidden !important;
    }
  }
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 600px;
}
</style>
