<template>
  <div class="package-log">
    <el-dialog class="dialog" custom-class="ms-dialog" title="套餐日志查询" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="logOpened" @close="closeDialog" top="5vh" v-el-drag>
      <div class="container">
        <div class="left-side">
          <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" row-key="rid" :data="dataList" @current-change="tableCurrentChange" highlight-current-row border stripe max-height="700px">
            <template slot="empty">
              <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
            </template>

            <el-table-column label="操作人" min-width="120" header-align="center" show-overflow-tooltip prop="operUser" align="center"></el-table-column>
            <el-table-column label="操作时间" width="180" header-align="center" align="center" show-overflow-tooltip prop="operTime"></el-table-column>
          </el-table>
        </div>
        <div class="right-side">
          <div v-if="currentRow && currentRow.operUser">
            <div class="content-1">
              <div class="left">操作人：</div>
              <div class="right">{{ currentRow.operUser }}</div>
            </div>
            <div class="content-1">
              <div class="left">操作时间：</div>
              <div class="right">{{ currentRow.operTime }}</div>
            </div>
            <div class="content-1">
              <div class="left">操作内容：</div>
              <div class="right" style="line-height: 22px;text-align: justify;white-space: pre-line;">{{ currentRow.operContent }}</div>
            </div>
          </div>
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
      currentRow: null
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
      this.currentRow = null
    },
    logOpened() {
      this.currentRow = this.dataList[0]
      this.$nextTick(() => {
        this.$refs.tableRef.setCurrentRow(this.dataList[0])
      })
    },
    //  体检项目弹框取消事件
    logCancel() {
      this.itemVisible = false
    },
    // 确认
    logConfirm() {},
    tableCurrentChange(row) {
      this.currentRow = row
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
.package-log {
  .container {
    display: flex;
    width: 100%;
    min-height: 400px;
    // max-height: 700px;
    .left-side {
      width: 320px;
      border: 1px solid #e6e6e6;
    }
    .right-side {
      width: calc(100% - 320px);
      max-height: 700px;
      padding: 10px;
      overflow-y: scroll;
      .content-1 {
        display: flex;
        padding: 5px 0;
        .left {
          width: 80px;
          text-align: right;
        }
        .right {
          width: calc(100% - 100px);
        }
      }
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
