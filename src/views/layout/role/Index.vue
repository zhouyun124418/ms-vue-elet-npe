<template>
  <div class="ms-role">
    <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="search()" @xz="add()" @eventExit="eventExit"></action-index>

    <ms-headline title="查询条件"></ms-headline>
    <!-- 条件搜索部分 -->
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <div style="max-width: 250px;padding:8px 0 0 15px;">
        <el-form-item label-width="70px" label="角色名称：">
          <el-input class="ms-input" v-model="msForm.roleNameLike" placeholder="请输入" @keyup.enter.native="search()" clearable />
        </el-form-item>
      </div>
    </el-form>
    <ms-headline title="查询结果"></ms-headline>

    <!-- 列表展示部分 -->
    <div class="tablebox">
      <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
          <template slot-scope="scope">
            <template v-if="header.prop === 'operation'">
              <el-button v-if="scope.row.ifCreateUser" class="ms-button" type="text" @click="menu(scope.row)">菜单分配</el-button>
              <el-button v-if="scope.row.ifCreateUser" class="ms-button" type="text" @click="user(scope.row)">人员分配</el-button>
              <el-button v-if="scope.row.ifCreateUser" class="ms-button" type="text" @click="homepage(scope.row)">首页配置</el-button>
              <el-button v-if="scope.row.ifCreateUser" class="ms-button" type="text" @click="edit(scope.row)">编辑</el-button>
              <el-button v-if="scope.row.ifCreateUser" class="ms-button" :style="scope.row.ifEnable ? 'color: #e72b00 !important;' : ''" type="text" @click="enable(scope.row)">{{ scope.row.ifEnable ? '停用' : '启用' }}</el-button>
              <el-button v-if="scope.row.ifCreateUser && !scope.row.ifEnable" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deletion(scope.row)"></el-button>
            </template>
            <template v-else>{{ scope.row[header.prop] }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <Menu ref="menu"></Menu>
    <User ref="user"></User>
    <Edit ref="edit" @updateRole="updateRole"></Edit>
    <Home ref="home"></Home>
  </div>
</template>

<script>
import Menu from './menu/Index.vue'
import User from './user/Index.vue'
import Edit from './edit/Index.vue'
import Home from './home/Index.vue'
export default {
  name: 'RoleIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '6f36301529451a47',
      btns: ['92200cb8fef4be1c'],
      layoutActionList: [{ name: 'cx' }, { name: 'xz' }],
      msForm: {
        roleNameLike: ''
      },
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'roleName', label: '角色名称', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'roleCode', label: '角色编码', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'roleDesc', label: '角色描述', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '300', minWidth: '300', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: []
    }
  },
  components: {
    Menu,
    User,
    Edit,
    Home
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.search()
  },
  activated() {
    // if (this.$route.params.fresh) this.search()
  },
  computed: {},
  methods: {
    updateRole() {
      this.search()
    },
    search() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        roleNameLike: this.msForm.roleNameLike
      }
      this.$msSystem.get(this.api + '/systematic/getRoleList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.roleList
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    enable(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm(row.ifEnable ? '确定要停用吗？' : '确定要启用吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          const data = { rid: row.rid, ifEnable: !row.ifEnable }
          this.$msSystem.post(this.api + '/systematic/modifyRoleState-1', data, true, true, this.enableSuccess, this.error)
        })
        .catch(() => {})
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
          this.$msSystem.post(this.api + '/systematic/deleteRole-1', data, true, true, this.deletionSuccess, this.error)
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
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    user(row) {
      this.$refs.user.showUser(row.rid, row.roleName)
    },
    add() {
      this.$refs.edit.showEdit()
    },
    homepage(row) {
      this.$refs.home.showHome(row.roleCode)
    },
    edit(row) {
      this.$refs.edit.showEdit(row.rid)
    },
    menu(row) {
      this.$refs.menu.showMenu(row.rid, row.roleName)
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
.ms-role {
  width: 100%;
  height: 100%;
  .tablebox {
    height: calc(100% - 160px);
  }
}
</style>

<style lang="less"></style>
