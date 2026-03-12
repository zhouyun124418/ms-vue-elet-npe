<template>
  <div class="ms-menu">
    <action-index ref="actionindex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="search(1)" @xz="add()" @eventExit="eventExit"></action-index>
    <ms-headline title="查询条件"></ms-headline>

    <!-- 条件搜索部分 -->
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <div style="max-width: 722px;height:45px;padding:8px 0 0 15px;">
        <el-form-item label-width="70px" label="菜单编号：">
          <el-input class="ms-input" v-model="msForm.menuNoticeLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
        </el-form-item>
        <el-form-item label-width="70px" label="菜单标题：">
          <el-input class="ms-input" v-model="msForm.menuTitleLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
        </el-form-item>
        <el-form-item label-width="42px" label="状态：">
          <el-checkbox-group class="ms-checkbox-group" v-model="msForm.ifEnables">
            <el-checkbox class="ms-checkbox" :label="true">启用</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">停用</el-checkbox>
          </el-checkbox-group>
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
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'menuTitle'">
              <template v-for="item in scope.row.menuNotice.split('.').length - 1" :row-key="item">{{ '\xa0\xa0\xa0' }}</template>
              <template>{{ scope.row.menuTitle }}</template>
            </template>
            <template v-else-if="header.prop === 'menuType'">
              <template v-if="scope.row.menuType === 0">目录</template>
              <template v-if="scope.row.menuType === 1">内部菜单</template>
              <template v-else-if="scope.row.menuType === 2">外部菜单</template>
            </template>
            <template v-else-if="header.prop === 'menuUrl'">
              <template v-if="scope.row.menuType === 0">{{ '' }}</template>
              <template v-else>{{ scope.row.menuUrl }}</template>
            </template>
            <template v-else-if="header.prop === 'operation'">
              <el-button class="ms-button ms-button-text-26" type="text" @click="detail(scope.row)">查看</el-button>
              <el-button class="ms-button ms-button-text-26" type="text" @click="edit(scope.row)" v-if="$msValidate.checkbtns(btns[0])">编辑</el-button>
              <el-button class="ms-button ms-button-text-26" type="text" @click="btn(scope.row)" v-if="scope.row.menuType !== 0">功能按钮维护</el-button>
              <el-button class="ms-button ms-button-text-26" :style="scope.row.ifEnable ? 'color: #e72b00 !important;' : ''" type="text" @click="enable(scope.row)" v-if="$msValidate.checkbtns(btns[0])">{{ scope.row.ifEnable ? '停用' : '启用' }}</el-button>
              <el-button v-if="!scope.row.ifEnable && $msValidate.checkbtns(btns[0])" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deletion(scope.row)"></el-button>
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
    <Detail ref="detail"></Detail>
    <Edit ref="edit" @updateMenu="updateMenu"></Edit>
    <Btn ref="btn"></Btn>
  </div>
</template>

<script>
import Detail from './detail/Index.vue'
import Edit from './edit/Index.vue'
import Btn from './btn/Index.vue'

export default {
  name: 'MsMenu',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      btns: ['e96660be58dfbf6c'],
      menuCode: '79d55d6c9a64ab28',
      layoutActionList: [{ name: 'cx' }, { name: 'xz' }],
      msForm: {
        menuTitleLike: '',
        menuNoticeLike: '',
        ifEnables: [true]
      },

      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'menuNotice', label: '菜单编号', width: '100', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuTitle', label: '菜单标题', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuCode', label: '菜单编码', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'menuType', label: '菜单类别', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'menuUrl', label: '菜单URL', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0
    }
  },
  components: {
    Detail,
    Edit,
    Btn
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
    currentChange(currentPage) {
      this.search(currentPage)
    },
    search(currentPage) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      const data = {
        currentPage: this.currentPage,
        menuTitleLike: this.msForm.menuTitleLike,
        menuNoticeLike: this.msForm.menuNoticeLike,
        ifEnable: this.msForm.ifEnables.length === 1 ? this.msForm.ifEnables[0] : null
      }
      this.$msSystem.get(this.api + '/systematic/getMenuList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.menuList
        this.total = data.menuCount
        this.pageSize = data.pageSize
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
          this.$msSystem.post(this.api + '/systematic/modifyMenuState-1', data, true, true, this.enableSuccess, this.error)
        })
        .catch(() => {})
    },
    enableSuccess(data) {
      if (data.type === '00') {
        this.search(this.currentPage)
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
          this.$msSystem.post(this.api + '/systematic/deleteMenu-1', data, true, true, this.deletionSuccess, this.error)
        })
        .catch(() => {})
    },
    deletionSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.search(this.currentPage)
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
    add() {
      this.$refs.edit.showEdit(undefined, '添加')
    },
    edit(row) {
      this.$refs.edit.showEdit(row.rid, '编辑')
    },
    detail(row) {
      this.$refs.detail.showDetail(row.rid)
    },
    btn(row) {
      this.$refs.btn.showBtn(row.rid, row.menuTitle)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    updateMenu() {
      this.search(this.currentPage)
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
.ms-menu {
  width: 100%;
  height: 100%;
  .tablebox {
    height: calc(100% - 200px);
  }
  .pagination {
    position: fixed;
    bottom: 0;
    width: 100%;
  }
}
</style>

<style lang="less"></style>
