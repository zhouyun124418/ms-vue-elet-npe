<template>
  <div class="ms-role-menu">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="'菜单分配（' + roleName + '）'" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" top="5vh" v-el-drag>
      <div style="padding: 12px 20px;">
        <span style="font-size:12px;color: #202937;">菜单标题：</span>
        <el-input class="ms-input" v-model="menuTitle" placeholder="请输入" @keyup.enter.native="search()" clearable />
        <el-button class="ms-button ms-button-primary-28" style="margin-left:8px;" type="primary" icon="el-icon-search" @click="search()">查询</el-button>
      </div>
      <!-- 列表展示部分 -->
      <div style="flex:1;width:100%;height:0">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderList1, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList1" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="['operation'].indexOf(header.prop) == -1">
            <template slot-scope="scope">
              <template v-if="header.prop === 'menuTitle'">
                <template v-for="item in scope.row.menuNotice.split('.').length - 1" :row-key="item">{{ '\xa0\xa0\xa0' }}</template>
                <template>{{ scope.row.menuTitle }}</template>
              </template>
              <template v-else-if="header.prop === 'operation'">
                <el-checkbox class="ms-checkbox" v-model="scope.row.ifRoleMenu" @click.native.prevent="addRoleMenu(scope.row)">查看</el-checkbox>
                <template v-if="scope.row.menuType !== 0">
                  <el-checkbox class="ms-checkbox" v-for="(item, index) in scope.row.btnList" v-model="item.ifRoleMenuBtn" @click.native.prevent="scope.row.ifRoleMenu && modifyRoleMenuBtnAuthState(item)" :disabled="!scope.row.ifRoleMenu" :key="index">{{ item.btnName }}</el-checkbox>
                </template>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderList1, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>

      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsRoleMenu',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      roleName: '',
      menuTitle: '',
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList1: [
        { prop: 'menuNotice', label: '菜单编号', width: '100', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuTitle', label: '菜单标题', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true }
      ],
      dataList: [],
      dialogVisible: false
    }
  },
  created() {
    this.$emit('breadcrumb', this.roleName, false)
  },
  mounted() {
    // this.search()
  },
  computed: {},
  methods: {
    showMenu(rid, roleName) {
      this.dialogVisible = true
      this.rid = rid
      this.roleName = roleName
      this.search()
      this.$nextTick(() => {
        // 表格列选项初始化
        this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderList1', () => (this.tableKey = this.$msSystem.uuid()))
        // this.$refs.roleMenu.doLayout()
      })
    },
    search() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = { rid: this.rid }
      this.$msSystem.get(this.api + '/systematic/getRoleMenuBtnList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        if (this.menuTitle == '') {
          this.dataList = data.menuList
        } else {
          this.dataList = data.menuList.filter(obj => {
            if (obj.menuTitle.indexOf(this.menuTitle) !== -1) {
              return obj
            }
          })
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    addRoleMenu(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        roleId: this.rid,
        menuId: row.rid,
        ifCheck: !row.ifRoleMenu
      }
      this.$msSystem.post(this.api + '/systematic/addRoleMenu-1', data, true, true, this.authSuccess, this.error)
    },
    modifyRoleMenuBtnAuthState(row) {
      const data = {
        roleId: this.rid,
        menuId: row.fkByMenuId.rid,
        btnId: row.rid,
        ifAuth: !row.ifRoleMenuBtn
      }
      this.$msSystem.post(this.api + '/systematic/modifyRoleMenuBtnAuthState-1', data, true, true, this.authSuccess, this.error)
    },
    authSuccess(data) {
      if (data.type === '00') {
        this.search()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 关闭弹窗
    closeDialog() {
      this.menuTitle = ''
      this.dataList = []
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .el-table__fixed-right-patch {
  background: transparent;
}
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__wrap {
  background: rgba(242, 247, 249, 1);
}
</style>

<style lang="less"></style>
