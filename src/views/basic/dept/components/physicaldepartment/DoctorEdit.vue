<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="编辑科室医生" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="bhkItmCancel" v-el-drag top="5vh">
    <div class="container">
      <div class="aside">
        <div style="margin:8px 8px 8px 12px;">
          <el-input placeholder="搜索用户名" class="ms-input  ms-input-append-button" style="width:100% !important" v-model="itemNameSearch" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <el-divider></el-divider>
        <div class="tree-box">
          <ms-scrollbar-y style="height:100%">
            <el-tree class="tree-line" :data="deptList" show-checkbox node-key="uid" ref="bhkItmTree" highlight-current :props="itemDefaultProps" :filter-node-method="bhkitmFilterNode" @check="bhkItmTreeChange" :default-expanded-keys="defaultExpandedKeys">
              <span class="custom-tree-node" slot-scope="{ node, data }">{{ node.level !== 3 ? data.name : `${data.name}(${data.userNo})` }}</span>
            </el-tree>
          </ms-scrollbar-y>
        </div>
      </div>
      <div class="main">
        <div class="main-content">
          <ms-headline :title="'已选人员（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div class="table-box">
            <el-table class="ms-table" height="100%" v-if="itemVisible" style="width: 100%;" :data="undeterminedBhkitmList" border stripe>
              <template slot="empty">
                <empty-index style="" :type="2"></empty-index>
              </template>
              <el-table-column prop="name" label="用户名" header-align="center" align="left" width="80"></el-table-column>
              <el-table-column prop="userNo" label="账号" header-align="center" align="left" width="80"></el-table-column>
              <el-table-column prop="unitName" label="所属机构" header-align="center" align="left" show-overflow-tooltip></el-table-column>
              <el-table-column prop="organName" label="所属科室" header-align="center" align="left" width="90"></el-table-column>
              <el-table-column label="负责人" header-align="center" align="center" width="65">
                <template slot-scope="scope">
                  <el-checkbox v-model="scope.row.isHeadUser" @change="changeHeadUser(scope.row)"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="55" header-align="center" align="center">
                <template slot-scope="scope">
                  <i class="el-icon-delete" style="color:#000" @click.prevent="deleteBhkItmRow(scope.row, scope.$index)"></i>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="itemVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  components: {},
  props: {
    title: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      deptList: [],
      itemNameSearch: '',
      undeterminedBhkitmList: [],
      startLength: 0,
      defaultExpandedKeys: [],
      // 体检项目父级禁用
      itemDefaultProps: {
        children: 'children',
        label: 'name',
        disabled: (data, node) => {
          if (data.children && data.children.length === 0) {
            return true
          } else {
            return false
          }
        }
      },
      bhkitmList: [],
      headUser: []
    }
  },
  watch: {
    itemNameSearch: {
      handler(newV) {
        this.$refs.bhkItmTree.filter(newV)
      }
    }
  },
  methods: {
    bhkItmOpened() {
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList || [])
      this.defaultExpandedKeys = this.bhkitmList.length == 0 ? [] : this.bhkitmList.map(item => item.uid)
      this.startLength = this.bhkitmList.length
      this.bhkItmTreeChange()
    },
    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      // this.undeterminedBhkitmList = this.bhkitmList
      // this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
      this.$parent.doctorEditRefShow = false
    },
    // 确认
    bhkItmConfirm() {
      this.itemVisible = false
      this.$emit('eventStdcombiConfirm', this.undeterminedBhkitmList)
    },
    // 修改负责人
    changeHeadUser() {
      this.headUser = this.undeterminedBhkitmList.filter(item => item.isHeadUser).map(i => i.uid)
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(row, index) {
      this.undeterminedBhkitmList.splice(index, 1)
      this.bhkitmList = this.bhkitmList.filter(item => {
        if (item.uid.substring(32) !== row.uid.substring(32)) {
          return item
        }
      })
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },

    getSelectNode(obj, arr) {
      if (obj.children === undefined) {
        return arr.push(obj)
      }
      obj.children.forEach(it => {
        this.getSelectNode(it, arr)
      })
    },
    /**
     * 体检项目选中事件
     */
    bhkItmTreeChange(data, node) {
      const totalArr = []
      this.deptList.forEach(item => {
        this.getSelectNode(item, totalArr)
      })
      // 获取选中的体检项目
      if (data !== undefined) {
        if (node.checkedNodes.length - this.startLength > 0) {
          this.bhkitmList = []
          const checkedKeys = [
            ...new Set(
              node.checkedKeys.map(item => {
                return item.substring(32)
              })
            )
          ]
          totalArr.forEach(i => {
            if (checkedKeys.includes(i.uid.substring(32))) {
              this.bhkitmList.push({
                uid: i.uid,
                name: i.name,
                unitName: i.unitName,
                organName: i.organName,
                unitUid: i.unitUid,
                userNo: i.userNo,
                organUid: i.organUid
              })
            }
          })
        } else {
          const currentArr = []
          this.getSelectNode(data, currentArr)
          const currentSelectNode = [...new Set(currentArr.map(item => item.uid.substring(32)))]
          const selectNode = this.bhkitmList.map(item => item.uid)
          selectNode.forEach(it => {
            if (currentSelectNode.includes(it.substring(32))) {
              this.bhkitmList.splice(
                this.bhkitmList.findIndex(i => {
                  return i.uid === it
                }),
                1
              )
            }
          })
        }
      }
      this.undeterminedBhkitmList = []
      // 判断是否选中数据
      if (this.bhkitmList.length) {
        // 选中后取出科室级体检项目
        this.bhkitmList.forEach(itemParent => {
          const obj = this.undeterminedBhkitmList.find(item => item.uid.substring(32) === itemParent.uid.substring(32))
          if (!obj) {
            const tempObj = JSON.parse(JSON.stringify(itemParent))
            this.$set(tempObj, 'isHeadUser', this.headUser.includes(tempObj.uid.substring(32)))
            this.undeterminedBhkitmList.push(tempObj)
          } else {
            const index = obj.organName.indexOf(itemParent.organName)
            if (index === -1) {
              obj.organName = obj.organName + ',' + itemParent.organName
            }
          }
        })
      }
      this.startLength = this.bhkitmList.length
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
    }
  }
}
</script>

<style lang="less" scoped>
.el-divider--horizontal {
  margin: 0 0 5px;
}
.container {
  display: flex;
  width: 100%;
  height: 100%;
  .aside {
    display: flex;
    flex-direction: column;
    width: 35%;
    background: #f2f7f9 !important;
    border-right: 1px solid #c6cfde;
    .tree-box {
      flex: 1;
      height: 0;
    }
  }
  .main {
    width: 65%;
    height: 100%;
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
        /deep/.el-table__body tr:last-of-type td {
          border-bottom: 1px solid #e3e7ed !important;
        }
      }
    }
  }
}
/deep/.tree-line {
  background: transparent;
  .custom-tree-node {
    font-size: 12px;
    color: #000;
  }
  .el-tree-node {
    //叶子节点显示复选框，其他节点不显示复选框
    .is-leaf ~ .el-checkbox .el-checkbox__inner {
      display: flex;
    }
    .el-checkbox__input > .el-checkbox__inner {
      display: none;
    }
  }
  & > .el-tree-node > .el-tree-node__content > .el-checkbox {
    display: none;
  }

  //非一级节点
  .el-tree-node__children {
    //节点展开显示复选框
    .el-checkbox .el-checkbox__inner {
      display: flex;
    }
  }
}
</style>
