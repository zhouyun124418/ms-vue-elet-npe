<template>
  <div class="scheme-list">
    <el-dialog class="dialog" custom-class="ms-dialog" title="收费方案" width="1200px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="schemeOpened" @close="closeDialog" top="5vh" v-el-drag>
      <div class="container">
        <div class="left-side">
          <div class="search-box" style="padding: 8px 12px;">
            <div class="ms-assembly">
              <el-input class="ms-input ms-input-append-button search-input" v-model.trim="schemeName" placeholder="关键词检索" clearable @clear="getSchemeList" style="width: 100% !important;">
                <el-button slot="append" icon="el-icon-search" @click="getSchemeList"></el-button>
              </el-input>
            </div>
          </div>
          <div style="flex: 1;height: 0;">
            <el-table class="ms-table" @row-click="showDetail" style="width: 100%;" ref="tableRef" row-key="rid" :data="dataList" highlight-current-row border stripe height="100%">
              <template slot="empty">
                <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
              </template>

              <el-table-column label="方案名称" header-align="center" show-overflow-tooltip prop="schemeName" align="center"></el-table-column>
              <el-table-column label="应收金额" width="100" header-align="center" align="center" prop="amoutReceivable"></el-table-column>
              <el-table-column label="操作" width="80" header-align="center" align="center">
                <template slot-scope="scope">
                  <i class="iconfont icon_op-Delete-L" style="font-size: 14px;cursor: pointer;" @click="deleteScheme(scope.row)"></i>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div class="right-side">
          <div style="flex:1;height:0;">
            <el-table class="ms-table" style="width: 100%;" ref="detailRef" row-key="rid" :data="detailList" highlight-current-row border stripe height="100%">
              <template slot="empty">
                <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
              </template>
              <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
              <el-table-column prop="benchPrice" width="80" header-align="center" align="center" label="单价"></el-table-column>
              <el-table-column prop="cnum" width="70" header-align="center" align="center" label="数量"></el-table-column>
              <el-table-column prop="agreeAmount" width="80" header-align="center" align="center" label="协议金额"></el-table-column>
              <el-table-column prop="reduAmount" width="80" header-align="center" align="center" label="减免金额"></el-table-column>
              <el-table-column prop="amoutReceivable" width="80" header-align="center" align="center" label="应收金额"></el-table-column>
            </el-table>
          </div>
          <div class="select-amout-receivable" v-if="currentRow">
            应收金额:
            <span>{{ currentRow.amoutReceivable }}</span>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="itemVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmLoad">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'SchemeList',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      dataList: [],
      currentRow: null,
      schemeName: '',
      detailList: [],
      selectRid: ''
    }
  },
  props: {},
  // 方法集合
  methods: {
    setSelectedRid(rid) {
      this.selectRid = rid
    },
    showDetail(row) {
      this.currentRow = row
      this.detailList = row.chgitmExpList
    },
    deleteScheme(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除"' + row.schemeName + '"该方案？', '信息提示', {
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
    confirmLoad() {
      if (!this.currentRow) {
        this.$msSystem.message('请选择方案', 'error')
        return
      }
      this.$emit('loadScheme', this.currentRow)
      this.itemVisible = false
    },
    confirmDelete(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/deleteTjChgScheme-1', { rid }, true, true, this.deleteSuccess, this.error)
    },

    deleteSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message('删除成功！', 'success')
        this.getSchemeList()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 弹窗关闭事件
    closeDialog() {
      this.currentRow = null
    },
    schemeOpened() {
      this.getSchemeList()
    },
    getSchemeList() {
      this.$msSystem.get(
        this.api + '/npe/getTjChgSchemeList-1',
        { schemeName: this.schemeName },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.dataList = data.tjChgSchemeList
            this.currentRow = null
            if (this.dataList.length > 0) {
              if (this.selectRid) {
                const result = this.dataList.find(item => item.rid === this.selectRid)
                if (result) {
                  this.$nextTick(() => {
                    this.$refs.tableRef.setCurrentRow(result)
                  })
                  this.showDetail(result)
                } else {
                  this.$nextTick(() => {
                    this.$refs.tableRef.setCurrentRow(this.dataList[0])
                  })
                  this.showDetail(this.dataList[0])
                }
              } else {
                this.$nextTick(() => {
                  this.$refs.tableRef.setCurrentRow(this.dataList[0])
                })
                this.showDetail(this.dataList[0])
              }
            }
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    //  体检项目弹框取消事件
    logCancel() {
      this.itemVisible = false
    },
    // 确认
    logConfirm() {},
    tableCurrentChange(row) {
      this.currentRow = row
    },
    error(a, b) {
      console.log(a, b)
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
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
.scheme-list {
  .container {
    display: flex;
    width: 100%;
    height: 600px;
    // max-height: 700px;
    .left-side {
      display: flex;
      flex-direction: column;
      width: 400px;
      height: 100%;
      border-right: 4px solid #e6e6e6;
    }
    .right-side {
      display: flex;
      flex-direction: column;
      width: calc(100% - 404px);
      height: 100%;
    }
    .select-amout-receivable {
      height: 30px;
      padding: 0 20px;
      font-size: 12px;
      line-height: 30px;
      text-align: right;
      span {
        color: red;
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
