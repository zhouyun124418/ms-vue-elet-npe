<template>
  <div class="ms-menu-btn">
    <!-- 条件搜索部分 -->
    <el-dialog custom-class="ms-dialog standard-dialog" :title="`功能按钮维护（${menuTitle}）`" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" top="5vh" v-el-drag>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
        <div style="margin-top:8px;">
          <el-form-item label-width="80px" label="状态：" prop="ifEnables">
            <el-checkbox-group class="ms-checkbox-group" v-model="msForm.ifEnables">
              <el-checkbox class="ms-checkbox" :label="true">启用</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="false">停用</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label-width="10px">
            <el-button class="ms-button ms-button-primary-28" type="primary" icon="el-icon-search" @click="search()">查询</el-button>
            <el-button class="ms-button ms-button-secondary-28" icon="el-icon-plus" @click="add()" v-if="$msValidate.checkbtns(btns[0])">添加</el-button>
          </el-form-item>
        </div>
      </el-form>
      <!-- 列表展示部分 -->
      <div style="flex:1;height:0">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'operation1'">
                <el-button class="ms-button ms-button-text-26" type="text" @click="edit(scope.row)" v-if="$msValidate.checkbtns(btns[0])">编辑</el-button>
                <el-button class="ms-button ms-button-text-26" :style="scope.row.ifEnable ? 'color: #e72b00 !important;' : ''" type="text" @click="enable(scope.row)" v-if="$msValidate.checkbtns(btns[0])">{{ scope.row.ifEnable ? '停用' : '启用' }}</el-button>
                <el-button v-if="!scope.row.ifEnable && $msValidate.checkbtns(btns[0])" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deletion(scope.row)"></el-button>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span>
      <Edit ref="edit" @updateEdit="updateEdit"></Edit>
    </el-dialog>
  </div>
</template>

<script>
import Edit from './edit/Index.vue'

export default {
  name: 'MsMenuBtn',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      btns: ['e96660be58dfbf6c'],
      rid: '',
      menuTitle: '',
      dialogVisible: false,
      msForm: {
        ifEnables: []
      },
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'btnName', label: '按钮名称', width: '150', minWidth: '150', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'btnCode', label: '按钮编码', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'operation1', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: []
    }
  },
  components: {
    Edit
  },
  created() {
    // this.$emit('breadcrumb', this.menuTitle, false)
  },
  mounted() {
    // this.search()
  },
  activated() {
    // if (this.$route.params.fresh) this.search()
  },
  computed: {},
  methods: {
    updateEdit() {
      this.search()
    },
    showBtn(rid, menuTitle) {
      // 表格列选项初始化
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      })
      this.rid = rid
      this.menuTitle = menuTitle
      this.search()
    },
    search() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        menuId: this.rid,
        ifEnable: this.msForm.ifEnables.length === 1 ? this.msForm.ifEnables[0] : null
      }
      this.$msSystem.get(this.api + '/systematic/getBtnList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.btnList
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    enable(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const data = { rid: row.rid, ifEnable: !row.ifEnable }
      this.$msSystem.post(this.api + '/systematic/modifyBtnState-1', data, true, true, this.enableSuccess, this.error)
    },
    enableSuccess(data) {
      if (data.type === '00') {
        this.search()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    deletion(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('确定要删除吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          const data = { rid: row.rid }
          this.$msSystem.post(this.api + '/systematic/deleteBtn-1', data, true, true, this.deletionSuccess, this.error)
        })
        .catch(() => {})
    },
    deletionSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.search()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    add() {
      this.$refs.edit.showEdit({ menuId: this.rid, title: '添加' })
    },
    edit(row) {
      this.$refs.edit.showEdit({ rid: row.rid, title: '编辑' })
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeDialog() {
      this.$refs.msForm.resetFields()
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.el-scrollbar__view {
  height: 100% !important;
}
// /deep/.el-table__body tr:last-of-type td {
//   border-bottom: 1px solid #e3e7ed !important;
// }
// /deep/.el-button {
//   padding-top: 0 !important;
//   padding-bottom: 0 !important;
//   font-size: 12px !important;
// }
</style>

<style lang="less"></style>
