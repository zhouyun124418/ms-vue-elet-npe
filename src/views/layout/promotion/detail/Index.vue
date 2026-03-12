<template>
  <div class="ms-menu-detail">
    <!-- 基础信息部分 -->
    <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="960px" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag>
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" label-position="right">
        <div style="margin:15px;20px" class="box">
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="commit()">开始升级</el-button>
          <div class="progress">
            <el-progress class="public-businessoverview-index-content-container-progress" :color="colors" style="width:300px"></el-progress>
          </div>
        </div>

        <div class="versions">
          <span class="title">升级内容</span>
        </div>
        <!-- <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span> -->
      </el-form>

      <!-- 列表展示部分 -->
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsMenuDetail',
  data() {
    return {
      color: [{ color: '#f56c6c', percentage: 20 }],
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      dialogVisible: false,
      menuTypes: ['目录', '内部菜单', '外部菜单'],
      dataList: [],
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'menuNotice', label: '体检机构', width: '200', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuTitle', label: '联系人', width: '200', minWidth: '200', headerAlign: 'left', align: 'left', resizable: true },
        { prop: 'menuCode', label: '是否升级完成', width: '340', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'menuType', label: '最近升级', width: '200', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      msForm: {}
    }
  },
  created() {},
  mounted() {
    // this.detail()
  },
  computed: {},
  methods: {
    showDetail() {
      this.dialogVisible = true
    },
    // detail() {
    //   this.$store.commit('ROUTER_LOADING', true)
    //   const data = {
    //     rid: this.rid
    //   }
    //   this.$msSystem.get(this.api + '/systematic/getMenu-1', data, true, true, this.detailSuccess, this.error)
    // },
    // detailSuccess(data) {
    //   if (data.type === '00') {
    //     this.dataList.push({ key: '菜单编号：', value: data.menu.menuNotice })
    //     this.dataList.push({ key: '菜单标题：', value: data.menu.menuTitle })
    //     this.dataList.push({ key: '菜单编码：', value: data.menu.menuCode })
    //     this.dataList.push({ key: '菜单图标：', value: data.menu.menuIcon })
    //     this.dataList.push({ key: '菜单子图标：', value: data.menu.menuChildIcon })
    //     this.dataList.push({ key: '菜单类别：', value: this.menuTypes[data.menu.menuType] })
    //     if (data.menu.menuType !== 0) this.dataList.push({ key: '菜单URL：', value: data.menu.menuUrl })
    //     this.$store.commit('ROUTER_LOADING', false)
    //   } else if (data.type === '99') {
    //     this.$router.push({ name: 'MsError', params: { mess: data.mess } })
    //   } else {
    //     this.$msSystem.message(data.mess, 'error')
    //     this.$store.commit('ROUTER_LOADING', false)
    //   }
    // },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeDialog() {
      this.dataList = []
    }
  }
}
</script>

<style lang="less" scoped>
.box {
  display: flex;
}
.message {
  display: flex;
}
.box-two {
  display: flex;
  margin-top: 150px;
}
.mrssageleft {
  width: 3px !important;
  height: 16px !important;
  margin-left: 12px !important;
  background: #f29542 !important;
}
.mrssagelright {
  -webkit-box-flex: 0 !important;
  -ms-flex: none !important;
  flex: none !important;
  margin-left: 6px !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  color: var(--subtitleSpanColor) !important;
}
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.el-scrollbar__view {
  height: 100% !important;
}
.ms-menu {
  width: 100%;
  height: 100%;
  .tablebox {
    height: calc(100% - 200px);
  }
  .pagination {
    width: 100%;
    position: fixed;
    bottom: 0;
  }
}
.title {
  margin-left: 15px;
  color: rgba(57, 83, 179, 1);
}
.versions {
  width: 100;
  height: 719px;
  background-color: rgba(242, 247, 249, 1);
}
.progress {
  margin-top: 5px;
  margin-left: 30px;
}
</style>

<style lang="less"></style>
