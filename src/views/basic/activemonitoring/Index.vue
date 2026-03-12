<template>
  <div class="ms-code">
    <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="search(1)" @dr="dr" @dc="dc" @xz="add" @eventExit="eventExit"></action-index>

    <!-- 条件搜索部分 -->
    <ms-headline title="查询条件"></ms-headline>

    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <el-form-item label-width="70px" label="工种名称：" style="margin:8px 0 0 15px;">
        <el-input class="ms-input" v-model="msForm.workTypeLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
      </el-form-item>
      <el-form-item label-width="70px" label="行业名称：">
        <el-input class="ms-input" v-model="msForm.professionTypeLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
      </el-form-item>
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
            <template v-if="header.prop === 'operation'">
              <el-button class="ms-button ms-button-text-26" type="text" @click="handleModify(scope.row)">修改</el-button>
              <el-button class="ms-button ms-button-text-26" type="text" @click="handleDelete(scope.row)">删除</el-button>
            </template>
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
    <Edit ref="edit" @refresh="search(1)" />
    <ImportDialog ref="importDialog" @refresh="search(1)" />
  </div>
</template>

<script>
import Edit from '@/views/basic/activemonitoring/components/Edit.vue'
import ImportDialog from '@/views/basic/activemonitoring/components/ImportDialog.vue'
export default {
  name: 'ActiveMonitoring',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '537c0c998d1c1118',
      layoutActionList: [{ name: 'cx' }, { name: 'xz' }, { name: 'dr' }, { name: 'dc' }],
      msForm: {
        professionTypeLike: '',
        workTypeLike: ''
      },
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'workType', label: '工种编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workName', label: '工种名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'induClas', label: '行业编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'patformCode', label: '平台编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'induName', label: '行业名称', width: '420', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0
    }
  },
  components: {
    Edit,
    ImportDialog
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
        professionTypeLike: this.msForm.professionTypeLike,
        workTypeLike: this.msForm.workTypeLike
      }
      this.$msSystem.get(this.api + '/npe/getTbTjActiveMonitorWorkList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.tbTjActiveMonitorWorkList
        this.total = data.tbTjActiveMonitorWorkCount
        this.pageSize = data.pageSize
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    simpleCode(row) {
      this.$refs.simplecode.showCode(row.rid, row.codeTypeCode, row.codeTypeName, row.ifTree)

      // this.$router.push({ name: 'MsCodeSimpleCode', params: { codeTypeId: row.rid, codeTypeCode: row.codeTypeCode, codeTypeName: row.codeTypeName, codeTypeIfTree: row.ifTree } })
    },

    //修改
    handleModify(row) {
      this.$refs.edit.showEdit(row)
    },

    //删除
    handleDelete(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除' + row.workName + '？', '信息提示', {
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
          this.confirmDelete(row.rid)
        })
    },

    confirmDelete(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/npe/deleteTbTjActiveMonitorWork-1', { rid }, true, true, this.deleteSuccess, this.error)
    },

    deleteSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message('删除成功！', 'success')
        this.search(this.currentPage)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    //导入
    dr() {
      this.$refs.importDialog.dialogVisible = true
    },
    //导出
    dc() {
      const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
      this.$msSystem.downloadUrlFile(`主动监测工种${time}.xlsx`, this.api + '/npe/exportTbTjActiveMonitorWork-0?workTypeLike=' + this.msForm.workTypeLike + '&professionTypeLike=' + this.msForm.professionTypeLike)
    },
    //新增
    add() {
      this.$refs.edit.showAdd()
    },

    error() {
      this.$msSystem.message('网络连接失败', 'error')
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
