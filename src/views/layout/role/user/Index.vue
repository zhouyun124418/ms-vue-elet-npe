ms
<template>
  <div class="ms-role-user">
    <!-- 条件搜索部分 -->
    <el-dialog v-if="dialogVisible" custom-class="ms-dialog standard-dialog" :title="'人员分配（' + roleName + '）'" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
        <div style="margin-top:8px;">
          <el-form-item label-width="70px" label="地区：" prop="">
            <ms-cascader-area ref="areaIdArea" @loadOver="areaIdLoadOver()" :zoneCode12From="zoneCode12From" zoneTypeMax="0" zoneTypeMin="4" :showFullName="false" :disabled="false" :clearable="false" />
          </el-form-item>
          <el-form-item label-width="70px" label="机构名称：" prop="unitNameLike">
            <el-input class="ms-input" v-model="msForm.unitNameLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
          </el-form-item>
          <el-form-item label-width="95px" label="用户人员姓名：" prop="userNameLike">
            <el-input class="ms-input" v-model="msForm.userNameLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
          </el-form-item>
          <el-form-item label-width="70px" label="用户账号：" prop="userNoLike">
            <el-input class="ms-input" v-model="msForm.userNoLike" placeholder="请输入" @keyup.enter.native="search(1)" clearable />
          </el-form-item>
          <el-form-item>
            <div style="padding: 12px 10px;">
              <el-button class="ms-button ms-button-primary-28" type="primary" icon="el-icon-search" @click="search(1)">查询</el-button>
            </div>
          </el-form-item>
        </div>
      </el-form>
      <!-- 列表展示部分 -->
      <div style="flex:1;height:0">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef2], tableHeaderList2, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef2] && $refs[tableSortRef2].eventShowTh(event)">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList2" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'fullName'">
                {{ scope.row.fkByUnitId.fkByZoneId.fullName }}
              </template>
              <template v-else-if="header.prop === 'unitName'">
                {{ scope.row.fkByUnitId.unitName }}
              </template>
              <template v-else-if="header.prop === 'operation'">
                <el-checkbox class="ms-checkbox" v-if="users.ifSuperAdmin || users.uid !== scope.row.uid" v-model="scope.row.ifAuth" @click.native.prevent="userRoleDistribution(scope.row)">授权</el-checkbox>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef2" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef2], tableHeaderList2, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <!-- 分页器部分 -->
      <span slot="footer" class="dialog-footer" style="display:flex;align-items:center;justify-content:space-between;">
        <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
        <!-- <el-button class="ms-button ms-button-primary-28" type="primary">确认</el-button> -->
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsRoleUser',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      roleName: '',
      zoneCode12From: undefined,
      dialogVisible: false,
      msForm: {
        unitNameLike: '',
        userNameLike: '',
        userNoLike: ''
      },
      tableSortRef2: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList2: [
        { prop: 'fullName', label: '地区', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'unitName', label: '机构名称', width: '300', minWidth: '300', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'userName', label: '用户人员姓名', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'userNo', label: '用户账号', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true }
      ],
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0
    }
  },
  created() {
    this.$emit('breadcrumb', this.roleName, false)
    this.zoneCode12From = this.users.ifSuperAdmin ? '000000000000' : this.users.fkByUnitId.fkByZoneId.zoneCode12
  },
  mounted() {},
  watch: {
    dialogVisible: {
      handler(newV) {
        if (!newV) {
          this.closeDialog()
        }
      }
    }
  },
  computed: {},
  methods: {
    showUser(rid, roleName) {
      // 表格列选项初始化

      this.dialogVisible = true
      this.rid = rid
      this.roleName = roleName
      this.$nextTick(() => {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.tableHeaderInit(this, this.tableSortRef2, 'tableHeaderList2', () => (this.tableKey = this.$msSystem.uuid()))
        this.$refs.areaIdArea.initSearch(this.zoneCode12From)
        // this.$refs.roleUser.doLayout()
      })
    },
    currentChange(currentPage) {
      this.search(currentPage)
    },
    areaIdLoadOver() {
      this.search(this.currentPage)
    },
    search(currentPage) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      const data = {
        rid: this.rid,
        currentPage: this.currentPage,
        areaId: this.$refs.areaIdArea.getChooseArea()?.rid,
        unitNameLike: this.msForm.unitNameLike,
        userNameLike: this.msForm.userNameLike,
        userNoLike: this.msForm.userNoLike
      }
      this.$msSystem.get(this.api + '/systematic/getRoleUserInfoList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.userInfoList
        this.total = data.userInfoCount
        this.pageSize = data.pageSize
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    userRoleDistribution(row) {
      // this.$msSystem
      //   .windowTop()
      //   .vm.$confirm(row.ifAuth ? '确定要取消授权吗？' : '确定要授权吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
      //   .then(() => {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        userUid: row.uid,
        roleId: this.rid,
        ifCheck: !row.ifAuth
      }
      this.$msSystem.post(this.api + '/systematic/userRoleDistribution-1', data, true, true, this.userRoleDistributionSuccess, this.error)
      // })
      // .catch(() => {})
    },
    userRoleDistributionSuccess(data) {
      if (data.type === '00') {
        this.search(this.currentPage)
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
    closeDialog() {
      this.currentPage = 1
      this.$refs.msForm.resetFields()
      this.dataList = []
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__wrap {
  background: rgba(242, 247, 249, 1);
}
</style>

<style lang="less"></style>
