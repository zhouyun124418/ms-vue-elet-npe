<template>
  <div class="ms-code">
    <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="search(1)" @eventExit="eventExit"></action-index>

    <!-- 条件搜索部分 -->
    <ms-headline title="查询条件"></ms-headline>

    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <div style="max-width: 250px;height:45px;padding:8px 0 0 15px;">
        <el-form-item label-width="70px" label="类别名称：">
          <el-input class="ms-input" v-model="msForm.codeTypeNameLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
        </el-form-item>
      </div>
    </el-form>

    <!-- 列表展示部分 -->
    <ms-headline title="查询结果"></ms-headline>
    <div class="tablebox">
      <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
          <template slot-scope="scope">
            <template v-if="header.prop === 'ifTree'">
              <ms-status color="#4BC940" value="是" v-if="scope.row.ifTree"></ms-status>
              <ms-status color="#A09F9F" value="否" v-else></ms-status>
            </template>
            <template v-else-if="header.prop === 'operation'"><el-button class="ms-button ms-button-text-26" type="text" @click="simpleCode(scope.row)">码表维护</el-button></template>
            <template v-else>{{ scope.row[header.prop] }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <!-- 分页器部分 -->
    <div class="pagination">
      <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
    <SimpleCode ref="simplecode"></SimpleCode>
  </div>
</template>

<script>
import MsStatus from './components/mstatus.vue'
import SimpleCode from './simple/code/Index.vue'
export default {
  name: 'CodeIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'fa5668a32a3c812f',
      layoutActionList: [{ name: 'cx' }],
      btns: ['d06b90b5f803e72d'],
      msForm: {
        codeTypeNameLike: ''
      },
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'codeTypeCode', label: '类别编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'codeTypeName', label: '类别名称', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'ifTree', label: '树形', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0
    }
  },
  components: {
    MsStatus,
    SimpleCode
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.search(this.currentPage)
  },
  activated() {
    // if (this.$route.params.fresh) this.search(this.currentPage)
  },
  computed: {},
  methods: {
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    currentChange(currentPage) {
      this.search(currentPage)
    },
    search(currentPage) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      const data = {
        currentPage: this.currentPage,
        codeTypeNameLike: this.msForm.codeTypeNameLike
      }
      this.$msSystem.get(this.api + '/systematic/getCodeTypeList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.codeTypeList
        this.total = data.codeTypeCount
        this.pageSize = data.pageSize
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.notify('错误', data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    simpleCode(row) {
      this.$refs.simplecode.showCode(row.rid, row.codeTypeCode, row.codeTypeName, row.ifTree)

      // this.$router.push({ name: 'MsCodeSimpleCode', params: { codeTypeId: row.rid, codeTypeCode: row.codeTypeCode, codeTypeName: row.codeTypeName, codeTypeIfTree: row.ifTree } })
    },
    error() {
      this.$msSystem.notify('错误', '网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.el-button {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  font-size: 12px !important;
}
.ms-code {
  width: 100%;
  height: 100%;
  .tablebox {
    height: calc(100% - 200px);
  }
}
.pagination {
  position: fixed;
  bottom: 0;
  width: 100%;
}
</style>

<style lang="less"></style>
