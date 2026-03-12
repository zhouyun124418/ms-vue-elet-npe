<template>
  <!-- 组合编辑 -->
  <div class="register-dialog-comb-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="编辑项目组合" width="960px" :visible.sync="combVisible" :close-on-click-modal="false" @open="openDialogComb" @closed="cancel" top="5vh" v-el-drag>
      <div class="register-dialog-comb-index-box">
        <div class="register-dialog-comb-index-box-left">
          <div class="register-dialog-comb-index-box-title">待选项目组合</div>
          <div class="register-dialog-comb-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="register-dialog-comb-index-box-left-tree">
            <ms-scrollbar-y style="width: 100%;height:100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="combTree" :data="portfolioListArr" node-key="bhkitmcombiCode" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-comb-index-box-right">
          <div class="register-dialog-comb-index-box-title">
            已选项目组合
          </div>
          <div class="register-dialog-comb-index-box-right-table">
            <el-table class="ms-table" ref="msTable" height="100%" style="width: 100%" row-key="bhkitmcombiCode" :data="checkList" border stripe>
              <!-- :key="timeStamp" -->
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column prop="rid" label="项目组合" min-width="300" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span class="red" v-if="scope.row.ifMust">*</span>
                  <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                  {{ scope.row.bhkitmcombiName }}
                </template>
              </el-table-column>
              <el-table-column prop="progName" label="操作" width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'RegisterDialogCombIndex',
  props: {
    portfolioList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      combVisible: false,
      portfolioListArr: [],
      defaultCheckedKeys: [],
      defaultProps: {
        children: 'children',
        label: 'bhkitmcombiName',
        disabled: (data, node) => {
          if (data.children !== undefined) {
            return true
          } else {
            return false
          }
        }
      },
      keyWords: '',
      checkList: [],
      bhkitmList: []
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['combTree'] && this.$refs['combTree'].filter(newValue)
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 接口获取项目组合
    openDialogComb() {
      this.portfolioListArr = JSON.parse(JSON.stringify(this.portfolioList))
      this.$nextTick(() => {
        this.checkList = this.$refs.combTree.getCheckedNodes(true)
      })
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.bhkitmcombiName.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },

    // 获取选中的节点
    getNodeKeys(data) {
      // this.$refs.combTree && this.$refs.combTree.setChecked(data.rid)
      const index = this.checkList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      // 勾选
      if (index === -1) {
        // 新增选中的项目组合
        this.checkList.push(JSON.parse(JSON.stringify(data)))
      } else {
        this.checkList.splice(index, 1)
      }
    },
    // 删除项目组合
    deleteFul(val) {
      this.$refs.combTree.setChecked(val.bhkitmcombiCode)
      const index = this.checkList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      this.checkList.splice(index, 1)
    },

    // 确认提交
    confirmEdit() {
      this.keyWords = ''
      this.combVisible = false
      this.$emit('eventStdcombiConfirm', this.checkList)
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.checkList = []
      this.defaultCheckedKeys = []
      this.combVisible = false
    },

    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
// /deep/.el-dialog.ms-dialog {
//   margin-top: 0 !important;
//   position: absolute !important;
//   top: 50% !important;
//   left: 50% !important;
//   transform: translate(-50%, -50%) !important;
// }
/deep/ .el-tree {
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
    }
  }
}
.register-dialog-comb-index {
  &-box {
    display: flex;
    width: 100%;
    height: 100%;
    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
      &-radio {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        &-label {
          font-weight: 500;
          color: #22548c;
          text-align: center;
        }
      }
    }
    &-left {
      display: flex;
      flex-direction: column;
      width: 260px;
      height: 100%;
      // background: #f2f7f9 !important;
      &-info {
        width: 100%;
        padding: 8px 12px;
        border-bottom: 1px solid #c6cfde;
        .ms-input {
          width: 100% !important;
        }
      }
      &-tree {
        flex: 1;
        height: 0;
        padding-left: 18px;
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 2px solid #e3e7ed;
      &-table {
        flex: 1;
        width: 100%;
        height: 0;
        background: rgba(242, 247, 249);
        // border-bottom: 1px solid #d3dce6;
        .red {
          position: absolute;
          margin: 2px 0 0 -9px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 400;
          color: #f00;
        }
        /deep/.ms-select {
          width: 100% !important;
          margin-left: -8px;
          .el-input__inner {
            background: transparent !important;
            border: 0 !important;
            box-shadow: 0 0 transparent !important;
          }
          .el-select__tags {
            flex-wrap: nowrap;
            overflow: hidden;
          }
          .el-select__tags-text {
            display: inline-block;
            max-width: 90px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .el-tag .el-icon-close {
            top: 2px !important;
            right: -1px !important;
            margin-bottom: 8px;
          }
          .el-tag--small {
            padding: 0 2px !important;
          }
          .el-input__icon {
            width: 22px !important;
            font-size: 8px !important;
            line-height: 28px !important;
            color: #6d87a3 !important;
          }
        }
        /deep/.ms-table {
          border-bottom: none;
          .el-table__body tr:last-of-type td {
            // border-bottom: 1px solid #e3e7ed !important;
          }
          .icon_td-Added-F {
            position: absolute;
            top: -7px;
            left: -1px;
            color: #ff984b;
          }
          th.el-table__cell > .cell {
            padding: 0 0 0 4px !important;
          }
          .el-table__body tr td {
            padding: 0 !important;
          }
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
