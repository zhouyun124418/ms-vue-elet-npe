<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" :title="title ? '选择' + title : '选择体检项目'" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="bhkItmCancel" v-el-drag top="5vh" :append-to-body="true">
    <div class="container">
      <div class="aside" style="width:350px">
        <ms-headline :title="title ? '选择' + title : '项目'"></ms-headline>
        <div style="margin:8px 8px 8px 12px;">
          <el-input class="ms-input  ms-input-append-button" style="width:100% !important" v-model="itemNameSearch" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <el-divider></el-divider>
        <div style="flex:1;height:0">
          <ms-scrollbar-y style="height:100%">
            <el-tree check-on-click-node class="tree-line ms-tree" :data="deptList" show-checkbox node-key="badrsnCode" ref="bhkItmTree" highlight-current :props="itemDefaultProps" :accordion="true" :filter-node-method="bhkitmFilterNode" @check-change="bhkItmTreeChange" :default-expanded-keys="expandedKeys">
              <div :title="node.label" class="show-c" slot-scope="{ node, data }">
                {{ node.label }}
              </div>
            </el-tree>
          </ms-scrollbar-y>
        </div>
      </div>
      <div class="main" style="width:65%">
        <div class="main-content">
          <ms-headline :title="'已选' + (title ? title : '项目') + '（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div class="table-box">
            <ms-scrollbar-y style=" height: 100%;">
              <el-table class="ms-table" v-if="itemVisible" :tree-props="{ children: 'children1' }" style="width: 100%;" row-key="badrsnCode" :data="undeterminedBhkitmList" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="badrsnName" label="危害因素" header-align="center" align="left"></el-table-column>
                <el-table-column label="操作" width="55" header-align="center" align="center">
                  <template slot-scope="scope">
                    <i class="el-icon-delete" style="color:#000;cursor: pointer;" @click.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)"></i>
                  </template>
                </el-table-column>
              </el-table>
            </ms-scrollbar-y>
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
    deptList: {
      type: Array,
      require: true,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      itemNameSearch: '',
      selectNode: [],
      undeterminedBhkitmList: [],
      expandedKeys: [],
      // 体检项目父级禁用
      itemDefaultProps: {
        children: 'children',
        label: 'badrsnName'
        // disabled: (data, node) => {
        //   if (data.children && data.children.length) {
        //     return true
        //   } else {
        //     return false
        //   }
        // },
      },
      title: ''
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
      this.$refs.bhkItmTree.setCheckedNodes([])
      this.expandedKeys = this.selectNode
      this.undeterminedBhkitmList = [...this.selectNode]
      this.$refs.bhkItmTree.setCheckedNodes(this.selectNode)
    },
    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemNameSearch = null
      this.expandedKeys = []
      this.undeterminedBhkitmList = []
      this.$refs.bhkItmTree.setCheckedNodes([])
    },
    // 确认
    bhkItmConfirm() {
      this.$emit('eventStdcombiConfirm', this.undeterminedBhkitmList || [])
      this.itemVisible = false
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(index, rows) {
      let rowData = JSON.parse(JSON.stringify(rows))
      let treeArr = []
      const arr = rowData[index].children || []
      if (arr.length > 0) {
        let badrsnCodeList = arr.map(item => item.badrsnCode)
        badrsnCodeList = [...badrsnCodeList, rowData[index].badrsnCode]
        treeArr = rowData.filter(item => {
          return !badrsnCodeList.includes(item.badrsnCode)
        })
      } else {
        const obj = rowData.splice(index, 1)
        const upBadrsnCode = obj[0].upBadrsnCode
        if (!rowData.some(item => item.upBadrsnCode === upBadrsnCode)) {
          rowData = rowData.filter(item => {
            return item.badrsnCode !== upBadrsnCode
          })
        }

        treeArr = [...rowData]
      }
      this.undeterminedBhkitmList = treeArr
      this.$refs.bhkItmTree.setCheckedNodes(treeArr)
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1 || data.pyxName.indexOf(value) !== -1 || data.pyxName.indexOf(value.toUpperCase()) !== -1 || data.pyxName.toUpperCase().indexOf(value) !== -1
    },
    /**
     * 体检项目选中事件
     */
    bhkItmTreeChange(row) {
      // 获取选中的体检项目
      const dataList = this.$refs.bhkItmTree.getCheckedNodes()
      dataList.forEach(itemParent => {
        if (this.undeterminedBhkitmList.findIndex(it => it.badrsnCode == itemParent.badrsnCode) == -1) {
          this.undeterminedBhkitmList.push(itemParent)
        }
      })
      this.undeterminedBhkitmList = this.undeterminedBhkitmList.filter(item => {
        return dataList.findIndex(it => it.badrsnCode == item.badrsnCode) !== -1
      })
    }
  }
}
</script>

<style lang="less" scoped>
.el-divider--horizontal {
  margin: 0 0 5px;
}
.el-main {
  padding: 0;
}
.el-aside {
  background: #f2f7f9 !important;
  border-right: 1px solid #c6cfde;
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
}
/deep/ .ms-table {
  .el-table__body tr:last-child td {
    border-bottom: 1px solid #c6cfde !important;
  }
  .el-table__empty-block {
    background: rgba(242, 247, 249);
  }
}
.tree-line {
  background: transparent !important;
  /deep/.el-tree-node__label {
    flex: 1;
    width: 0;
  }
  /deep/.show-c {
    flex: 1;
    width: 0;
    overflow: hidden;
    font-size: 12px;
    color: #000;
    text-overflow: ellipsis;
  }
  /deep/.el-tree-node__content {
    display: flex;
    width: 100%;
  }
}
</style>
