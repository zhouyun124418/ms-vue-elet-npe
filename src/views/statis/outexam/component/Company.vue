<template>
  <div class="company-index">
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择企业" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="closeDialog" top="5vh" v-el-drag>
      <div class="company-index-tip">
        <img src="~@/assets/ico/ic_xinxi.svg" alt="" />
        <div>请选择需要下载登记记录的企业</div>
      </div>
      <div class="container">
        <div class="aside" style="border-right:1px solid #C6CFDE;width:50%">
          <ms-headline title="待选企业"></ms-headline>
          <div style="margin:8px 8px 8px 12px;">
            <el-input class="ms-input  ms-input-append-button" placeholder="请输入企业名称" style="width:100% !important" v-model="itemNameSearch" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <el-divider></el-divider>
          <div style="flex:1;height:0">
            <!-- <ms-scrollbar-y style=" height: 100%;"> -->
            <el-table class="ms-table" v-if="itemVisible" height="100%" style="width: 100%;border-top: 1px solid #d0d5d7!important;" row-key="rid" :data="searchList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="选择" width="54" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked"></el-checkbox>
                </template>
              </el-table-column>
              <!-- <el-table-column prop="chgitmName" label="行政科室" header-align="center" align="center"></el-table-column> -->
              <el-table-column prop="crptName" label="企业名称" min-width="180" header-align="left" align="left" :show-overflow-tooltip="true"></el-table-column>
            </el-table>
            <!-- </ms-scrollbar-y> -->
          </div>
        </div>
        <div class="main">
          <div class="main-content">
            <ms-headline :title="'已选企业（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
            <div class="table-box">
              <el-table class="ms-table" height="100%" v-if="itemVisible" style="width: 100%;border-top: 1px solid #d0d5d7!important;" row-key="rid" :data="undeterminedBhkitmList" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="crptName" label="企业名称" min-width="180" header-align="left" align="left" :show-overflow-tooltip="true">
                  <template slot-scope="scope">
                    {{ scope.row.crptName }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" min-width="80" header-align="center" align="center">
                  <template slot-scope="scope" header-align="center">
                    <el-button class="ms-button ms-button-sign-delete-20" v-if="!scope.row.ifMust" icon="el-icon-delete" @click.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer" style="display:flex;align-items:center;justify-content:space-between;">
        <el-pagination class="ms-pagination" @current-change="getCurrentPageData()" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
        <div>
          <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      itemNameSearch: '',
      undeterminedBhkitmList: [], //右侧表格数据集合
      bhkitmList: [],
      searchList: [], //左侧表格数据集合
      currentPage: 1,
      pageSize: 50,
      total: 0,
      pageData: [],
    }
  },
  props: {
    companyList: {
      type: Array,
      require: true,
      default: () => [],
    },
  },
  // 方法集合
  methods: {
    // 弹窗关闭事件
    closeDialog() {
      this.itemNameSearch = null
      this.currentPage = 1
    },
    bhkItmOpened() {},
    //  体检项目弹框取消事件
    bhkItmCancel() {
      this.itemVisible = false
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.undeterminedBhkitmList = this.bhkitmList
    },
    // 确认
    bhkItmConfirm() {
      this.itemVisible = false
      // 如果确定则把未确认的值赋给选中的值，并更新Tree
      this.bhkitmList = this.undeterminedBhkitmList
      if (this.bhkitmList.length == 0) {
        return this.$msSystem.message('最少选择一个企业!', 'error')
      }
      this.$emit('eventCompanyConfirm', this.bhkitmList)
    },
    // 删除所在行
    deleteBhkItmRow(index) {
      this.companyList[this.undeterminedBhkitmList[index].index].checked = false
      this.undeterminedBhkitmList.splice(index, 1)
    },
    setSearchList(newV) {
      this.pageData = []
      this.companyList.forEach(item => {
        if (item.crptName.toUpperCase().indexOf(newV?.toUpperCase()) !== -1 || item.pyxName.toUpperCase().indexOf(newV?.toUpperCase()) !== -1) {
          this.pageData.push(item)
        }
      })
      this.total = this.pageData.length
      this.getCurrentPageData()
    },
    getCurrentPageData() {
      let begin = (this.currentPage - 1) * this.pageSize
      let end = this.currentPage * this.pageSize
      this.searchList = this.pageData.slice(begin, end)
    },
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    companyList: {
      handler(v) {
        this.total = v.length
        this.pageData = this.companyList
        this.getCurrentPageData()
        // this.searchList = this.companyList
        if (this.itemNameSearch) {
          this.setSearchList(this.itemNameSearch)
        }
        this.undeterminedBhkitmList = []
        v.forEach((item, index) => {
          item.index = index
          if (item.checked) this.undeterminedBhkitmList.push(item)
        })
        if (this.companyList.ifEnableList) {
          this.undeterminedBhkitmList = this.companyList.ifEnableList.concat(this.undeterminedBhkitmList)
        }

        this.undeterminedBhkitmList.sort((a, b) => a.num - b.num)
      },
      deep: true,
      immediate: true,
    },
    itemNameSearch: {
      handler(newV) {
        this.setSearchList(newV)
      },
    },
  },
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
  activated() {}, // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.el-divider--horizontal {
  margin: 0 0 5px 0;
}
.el-main {
  padding: 0;
}
.main-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .table-box {
    flex: 1;
    height: 0;
    position: relative;
    background: rgba(242, 247, 249);
    .el-table {
      border-bottom: none !important;
    }
  }
}
.company-index-tip {
  display: flex !important;
  align-items: center !important;
  box-shadow: 0px 1px 8px 0px rgba(195, 212, 231, 0.7) !important;
  padding: 7px 12px !important;
  background: #f4f9ff !important;
  border-bottom: 1px solid #dcdfe6;

  div {
    font-size: 12px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-weight: 400 !important;
    color: #004bc7 !important;
    line-height: 16px !important;
    margin-left: 6px !important;
  }
}
/deep/.el-scrollbar__view {
  height: 100% !important;
}
/deep/ .el-dialog__body {
  overflow: hidden;
}
</style>
