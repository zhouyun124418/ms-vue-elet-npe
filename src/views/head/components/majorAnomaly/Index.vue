<template>
  <div class="major-anomaly">
    <el-dialog class="dialog" custom-class="ms-dialog" title="重大异常消息提醒" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="logOpened" @close="closeDialog" top="5vh" v-el-drag>
      <div class="container">
        <div class="left-side">
          <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" row-key="rid" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe height="700px">
            <template slot="empty">
              <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
            </template>

            <el-table-column label="消息内容" min-width="120" header-align="center" prop="messageContent" align="left"></el-table-column>
            <el-table-column label="消息时间" width="180" header-align="center" align="center" prop="createTime"></el-table-column>
            <el-table-column label="是否已读" width="100" header-align="center" prop="createTime" align="center">
              <template slot-scope="scope">
                <span v-if="scope.row.messageState == 1" style="color: #41b678;">已读</span>
                <span v-else style="color: #e75d55;">未读</span>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>共 {{ total }} 条</span>
          </el-pagination>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PackageLog',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      dataList: [],
      currentRow: null,
      currentPage: 1,
      pageSize: 18,
      total: 0
    }
  },
  props: {
    // chargeList: {
    //   type: Array,
    //   require: true,
    //   default: () => []
    // }
  },
  // 方法集合
  methods: {
    // 弹窗关闭事件
    closeDialog() {
      this.dataList = []
      this.currentPage = 1
      this.$refs.tableRef && this.$refs.tableRef.setCurrentRow()
      this.currentRow = null
      this.$emit('refresh')
    },
    logOpened() {
      this.loadTips()
    },
    loadTips() {
      this.$msSystem.get(
        this.api + '/npe/getTjNotificationList-1',
        { currentPage: this.currentPage, pageSize: this.pageSize },
        true,
        true,
        data => {
          if (data.type !== '00') return
          this.dataList = data.tjNotificationList || []
          this.total = data.tjNotificationCount || 0
        },
        this.error
      )
    },
    getCurrentPageData() {
      this.loadTips()
    },
    //  体检项目弹框取消事件
    logCancel() {
      this.itemVisible = false
    },
    // 确认
    logConfirm() {},
    tableCurrentChange(row) {
      if (!row) return
      this.currentRow = row
      if (row.messageState == 1) return
      this.readTip(this.currentRow)
    },

    readTip(item) {
      this.$msSystem.postJson(
        this.api + '/npe/updateNotificationState-1',
        { ridList: [item.rid] },
        true,
        true,
        data => {
          if (data.type !== '00') return
          this.$set(this.currentRow, 'messageState', 1)
        },
        this.error
      )
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.major-anomaly {
  .container {
    display: flex;
    width: 100%;
    min-height: 400px;
    // max-height: 700px;
    .left-side {
      width: 100%;
      border: 1px solid #e6e6e6;
    }
  }
}
.el-divider--horizontal {
  margin: 0 0 5px;
}
.el-main {
  padding: 0;
}
// .main-content {
//   display: flex;
//   flex-direction: column;
//   width: 100%;
// }
// /deep/.el-scrollbar__view {
//   height: 100% !important;
// }
</style>
