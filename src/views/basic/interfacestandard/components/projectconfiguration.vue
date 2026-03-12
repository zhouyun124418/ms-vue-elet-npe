<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择项目组合" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="closeDialog" v-el-drag top="5vh">
    <div class="container">
      <div class="aside" style="width:35%;background:#fff !important;border-right:1px solid #C6CFDE;">
        <ms-headline title="待选项目"></ms-headline>
        <div style="display:flex;flex:1;flex-direction: column;height:0;">
          <div style="margin:8px 8px 8px 12px;">
            <el-input class="ms-input  ms-input-append-button" style="width:100% !important" v-model="itemNameSearch" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <el-divider></el-divider>
          <div style="flex:1;height:0">
            <ms-scrollbar-y style=" height: 100%;">
              <el-tree :key="onlykey" class="ms-tree tree-line" style="margin-left:12px;" :data="deptList" show-checkbox node-key="rid" ref="bhkItmTree" highlight-current :props="itemDefaultProps" :default-checked-keys="defaultchecked" :default-expanded-keys="defaultchecked" :accordion="true" :filter-node-method="bhkitmFilterNode" @check="bhkItmTreeChange" check-on-click-node>
                <span class="span-ellipsis" slot-scope="{ node, data }">
                  <span>{{ node.label }}</span>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <div class="main">
        <div class="main-content">
          <ms-headline :title="'已选项目（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div class="table-box">
            <el-table class="ms-table" height="100%" v-if="itemVisible" style="width: 100%;" row-key="rid" :data="undeterminedBhkitmList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="bhkitmcombiName" label="项目名称" header-align="left" align="left">
                <template slot-scope="scope">
                  <span style="margin-left:-8px;color:red;" v-if="scope.row.ifMust">*</span>
                  {{ scope.row.bhkitmcombiName }}
                  <span v-if="!scope.row.ifEnable" class="disabled2"></span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope" header-align="center">
                  <el-button class="ms-button ms-button-sign-delete-20" v-if="!scope.row.ifMust" icon="el-icon-delete" @click.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      onlykey: this.$msSystem.uuid(),
      itemNameSearch: '',
      undeterminedBhkitmList: [],
      itemDefaultProps: {
        children: 'children',
        label: 'bhkitmcombiName'
      },
      bhkitmList: [],
      equBhkitmcombiList: [],
      deptList: [],
      defaultchecked: [],
      bhkitmcombiIdList: []
    }
  },
  computed: {},
  watch: {
    itemNameSearch: {
      handler(newV) {
        this.$refs.bhkItmTree.filter(newV)
      }
    },
    deptList: {
      handler(newV) {
        this.$nextTick(() => {
          this.bhkItmTreeChange()
        })
      }
    }
  },
  methods: {
    setData(uid) {
      this.itemVisible = true
      this.uid = uid
      this.getBhkitmcombiLisiByDockp()
    },
    // 根据平台获取已选择的体检项目组合LISI列表
    getBhkitmcombiLisiByDockp() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkitmcombiLisiByDockp-1',
        { dockpfUid: this.uid },
        true,
        true,
        data => {
          if (data.type === '00') {
            data.bhkitmcombiLisiList.forEach(obj => {
              this.defaultchecked.push(obj.fkByBhkitmcombiId.rid)
            })
            this.onlykey = this.$msSystem.uuid()
            this.$nextTick(() => {
              this.bhkItmTreeChange()
            })
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 弹窗关闭事件
    closeDialog() {
      this.itemVisible = false
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.undeterminedBhkitmList = this.bhkitmList
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
      this.defaultchecked = []
      this.bhkitmcombiIdList = []
    },
    bhkItmOpened() {},
    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemVisible = false
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.undeterminedBhkitmList = this.bhkitmList
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
    },
    // 确认
    bhkItmConfirm() {
      // 如果确定则把未确认的值赋给选中的值，并更新Tree
      this.bhkitmList = this.undeterminedBhkitmList
      this.bhkitmList.forEach(obj => {
        this.bhkitmcombiIdList.push(obj.rid)
      })
      this.addOrModifyBhkitmcombiLisi()
    },
    addOrModifyBhkitmcombiLisi() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyBhkitmcombiLisi-1',
        { dockpfUid: this.uid, bhkitmcombiIdList: this.bhkitmcombiIdList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.itemVisible = false
            this.$msSystem.message(data.mess, 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(index, rows) {
      // 删除的是停用项目,同时删除停用项目组合里对应的停用项目
      // this.deptList.ifEnableList.filter((obj, ind) => {
      //   if (obj.bhkitmcombiName == rows[index].bhkitmcombiName) {
      //     this.deptList.ifEnableList.splice(ind, 1)
      //   }
      // })
      rows.splice(index, 1)
      this.$refs.bhkItmTree.setCheckedNodes(rows)
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.bhkitmcombiName.toUpperCase().indexOf(value.toUpperCase()) !== -1 || data.pyxName.toUpperCase().indexOf(value.toUpperCase()) !== -1
    },
    /**
     * 项目组合选中事件
     */
    bhkItmTreeChange(row) {
      // 获取选中的项目组合
      const dataList = this.$refs.bhkItmTree?.getCheckedNodes(true) || []
      if (row) {
        if (row.ifMust) {
          row.disabled = true
        } else {
          const list = dataList.filter(obj => {
            return obj.equGroup == row.equGroup
          })
          if (list.length == 0 && row.equGroup) {
            this.checkedNoDisabled(this.deptList, row.equGroup)
          }
        }
      }
      const arr = []
      dataList.forEach(obj => {
        this.equBhkitmcombiList.forEach(item => {
          if (obj.rid == item.bhkitmcombiId) {
            item.checked = true
            if (arr.indexOf(item.equGroup) == -1) {
              arr.push(item.equGroup)
            }
          }
        })
      })
      this.undeterminedBhkitmList = []
      // 判断是否选中数据
      if (dataList.length) {
        // 选中后取出项目组合
        dataList.forEach(itemParent => {
          this.undeterminedBhkitmList.push(itemParent)
        })
        if (this.deptList.ifEnableList) {
          this.undeterminedBhkitmList = this.deptList.ifEnableList.concat(this.undeterminedBhkitmList)
        }
        this.undeterminedBhkitmList.sort((a, b) => a.num - b.num)
      }
    },
    checkedNoDisabled(arr, equGroup) {
      arr.forEach(item => {
        if (item.disabled !== undefined && item.equGroup == equGroup) {
          item.disabled = false
        }
        if (item.children) {
          this.checkedNoDisabled(item.children, equGroup)
        }
      })
    },
    // 项目组合
    getDeptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkitmAndChgitmList-1', {}, true, true, this.setDeptList, this.onError)
    },
    setDeptList(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        const arr = this.handleTree(data.bhkitmcombiList)
        this.deptList = arr
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },
    handleTree(arr) {
      const array = arr
      return array
        .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
        .map(e => {
          const list = array.filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode).filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
          e.children = list
          return e
        })
        .filter(obj => {
          return obj.children.length > 0
        })
    }
  },
  mounted() {
    this.getDeptList()
  }
}
</script>

<style lang="less" scoped>
.span-ellipsis {
  width: 100%;
  overflow: hidden;
  font-size: 12px;
  color: #000;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/deep/ .el-tree {
  // background: #f2f7f9;
  // 不可全选样式
  .el-tree-node {
    // .is-leaf + .el-checkbox .el-checkbox__inner {
    //   display: inline-block;
    // }
    // .el-checkbox .el-checkbox__inner {
    //   display: none;
    //   // border: 1px solid #2683eb !important;
    // }
  }
}
.el-divider--horizontal {
  margin: 0 0 5px;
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
    position: relative;
    flex: 1;
    height: 0;
    background: rgba(242, 247, 249);
    .el-table {
      border-bottom: none !important;
    }
  }
  .disabled2 {
    display: inline-block;
    width: 14px;
    height: 14px;
  }
}
/deep/.el-tree-node__label {
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
  font-size: 12px !important;
  color: #000;
}
/deep/.el-tree-node__content > label.el-checkbox {
  margin-right: 4px !important;
}
// /deep/.tree-line {

//   .el-tree-node {
//     position: relative;
//     // padding-left: 37px; // 缩进量
//   }
//   .el-tree-node__children {
//     padding-left: 37px; // 缩进量
//   }

//   // 竖线
//   .el-tree-node::before {
//     background:#f2f7f9;

//     content: '';
//     height: 100%;
//     width: 1px;
//     position: absolute;
//     left: -3px;
//     top: -26px;
//     border-width: 1px;
//     border-left: 1px solid #c6cfde;
//   }
//   // 当前层最后一个节点的竖线高度固定
//   .el-tree-node:last-child::before {
//     height: 38px; // 可以自己调节到合适数值
//   }

//   // 横线
//   .el-tree-node::after {
//     content: '';
//     width: 10px;
//     height: 20px;
//     position: absolute;
//     left: -3px;
//     top: 12px;
//     border-width: 1px;
//     border-top: 1px solid #c6cfde;
//   }

//   // 去掉最顶层的虚线，放最下面样式才不会被上面的覆盖了
//   & > .el-tree-node::after {
//     border-top: none;
//   }
//   & > .el-tree-node::before {
//     border-left: none;
//   }

//   // 展开关闭的icon
//   .el-tree-node__expand-icon {
//     font-size: 16px;
//     // 叶子节点（无子节点）
//     &.is-leaf {
//       color: transparent;
//       display: none; // 也可以去掉
//     }
//   }
// }
</style>
