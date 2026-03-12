<template>
  <!-- 附表预览 -->
  <div class="components-annexed-table-index">
    <ms-headline title="附表预览" class="ms-headline"></ms-headline>
    <div class="components-annexed-table-index_content">
      <div class="components-annexed-table-index_content_left">
        <div class="setbackground" style="min-width:160px;font-size:12px;" :class="{ clickstyle: showtitlestyle == index }" v-for="(title, index) in leftList" :key="index" @click="clickleftbar(index)">{{ title }}</div>
      </div>
      <div class="components-annexed-table-index_content_right">
        <div class="tablebox">
          <div v-show="loading" style="height: 100%;">
            <el-table class="ms-table" ref="tableSortRef" style="width: 100%;" height="100%" row-key="bhkCode" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <template slot="empty">
                <empty-index :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'ifRhk'">
                    {{ scope.row.ifRhk ? '已复检' : '未复检' }}
                  </template>
                  <template v-else-if="header.prop === 'sex'">
                    {{ scope.row.sex && scope.row.sex === codeEnum.CODE_SEX_MAN.key ? '男' : scope.row.sex && scope.row.sex === codeEnum.CODE_SEX_WOMAN.key ? '女' : '' }}
                  </template>
                  <template v-else-if="header.prop === 'idc'">
                    {{ tools.baseIdcDesensitization(scope.row.idc) }}
                  </template>
                  <template v-else>{{ scope.row[header.prop] }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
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
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from '../js/tool'
export default {
  name: 'AnnexedTableIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      tools: Tools,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      leftList: ['人员名单汇总', '缺检人员名单', '异常名单汇总', '重大异常名单汇总', '复查名单汇总'],
      tableHeaderList: [],
      showtitlestyle: 0,
      key: -1,
      dataList: [],
      currentPage: 1,
      pageSize: 0,
      total: 0,
      loading: false,
      rid: ''
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  mounted() {},
  methods: {
    // 打开附表预览
    setShowReview(rid) {
      this.rid = rid
      // 初始化列表数据
      this.initTableHead(0)
    },
    // 列表打开初始化数据
    initTableHead(index) {
      this.currentPage = 1
      this.dataList = []
      this.key = index + 1
      this.showtitlestyle = index
      // 表格列选项初始化
      this.tableHeaderList = [...Tool[`tableHeaderPersonList${index}`]()]
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.getData(this.key, 1)
    },
    // 点击左侧列表
    clickleftbar(index) {
      this.loading = false
      // 初始化列表数据
      this.initTableHead(index)
    },
    cellstyle() {
      return 'font-size:12px;'
    },
    // 当前页
    currentChange(currentPage) {
      this.getData(this.key, currentPage)
    },
    //获取数据
    getData(chartType, currentPage) {
      if (!this.rid) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getGroupReportChartDataList-1', { rid: this.rid, chartType, currentPage }, true, true, data => this.settableData(data))
    },
    // 设置表格数据
    settableData(data) {
      if (data.type == '00') {
        this.loading = true
        this.dataList = data.chartDataList
        this.pageSize = data.pageSize
        this.total = data.chartDataCount
      } else if (data.type === '99') {
        this.loading = true
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.loading = true
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    error() {
      this.loading = true
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.components-annexed-table-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  &_content {
    display: flex;
    flex: 1;
    width: 100%;
    height: 100%;
    &_left {
      width: 182px;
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
    &_right {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: calc(100% - 182px);
      border-left: 1px solid rgba(198, 207, 222, 1);
      .tablebox {
        position: relative;
        flex: 1;
        height: 100%;
        // > div {
        //   position: absolute;
        //   width: 100%;
        //   height: 100%;
        // }
      }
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
