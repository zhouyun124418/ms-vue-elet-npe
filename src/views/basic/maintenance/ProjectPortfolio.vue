<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" :title="title ? '选择' + title : '选择体检项目'" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="bhkItmCancel" top="5vh" v-el-drag>
    <div class="container">
      <div class="aside" style="width:35%">
        <ms-headline :title="title ? '选择' + title : '项目'"></ms-headline>
        <div style="margin:8px 8px 8px 12px;">
          <el-input class="ms-input  ms-input-append-button" style="width:100% !important" v-model="itemNameSearch" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <el-divider></el-divider>
        <div style="flex:1;height:0">
          <ms-scrollbar-y style="height: 100%;">
            <el-tree check-on-click-node class="tree-line" :data="deptList" show-checkbox :node-key="nodeKey" ref="bhkItmTree" highlight-current :props="itemDefaultProps" :accordion="true" :filter-node-method="bhkitmFilterNode" @check-change="bhkItmTreeChange" :default-expanded-keys="defaultExpandedKeys">
              <div :title="node.label" class="show-c" slot-scope="{ node, data }">
                {{ node.label }}
              </div>
            </el-tree>
          </ms-scrollbar-y>
        </div>
      </div>
      <div class="main">
        <div class="main-content">
          <ms-headline :title="'已选' + (title ? title : '项目') + '（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div class="table-box">
            <div style="position:absolute;width:100%;height:100%;">
              <el-table class="ms-table" v-if="itemVisible" style="width: 100%;" row-key="rid" :data="undeterminedBhkitmList" border stripe height="100%">
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="name" label="危害因素" header-align="center" align="left" min-width="400" width="400"></el-table-column>
                <el-table-column label="操作" min-width="55" header-align="center" align="center">
                  <template slot-scope="scope" header-align="center">
                    <i class="el-icon-delete" style="color:#000" @click.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)"></i>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="itemVisible = false">取消</el-button>
      <el-button v-if="openType == 0" class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      <el-button v-if="openType == 1" class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirmOne">确认</el-button>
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
    },
    openType: {
      type: Number,
      require: true,
      default: 0
    },
    nodeKey: {
      type: String,
      require: true,
      default: 'rid'
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      itemNameSearch: '',
      undeterminedBhkitmList: [],
      // 体检项目父级禁用
      itemDefaultProps: {
        children: 'children',
        label: 'name'
        // disabled: (data, node) => {
        //   if (data.children && data.children.length) {
        //     return true
        //   } else {
        //     return false
        //   }
        // },
      },
      title: '',
      defaultExpandedKeys: [],
      defaultData: [] //默认选中数据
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
      if (this.defaultData.length == 0) return
      this.defaultExpandedKeys = this.defaultData.map(it => it[this.nodeKey])
      this.$nextTick(() => {
        this.$refs.bhkItmTree.setCheckedNodes(this.defaultData)
      })
    },
    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemNameSearch = null
      this.$refs.bhkItmTree.setCheckedNodes([])
      this.defaultData = []
    },
    // 确认
    async bhkItmConfirm() {
      const arr = this.undeterminedBhkitmList.filter(item => {
        return item.ifFinish
      })
      if (arr.length > 0) {
        const str = arr.map(it => it.badrsnName).join(',')
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm(str + '已有监护技术规范？请确认是否覆盖当前数据', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          const strArr = this.undeterminedBhkitmList.filter(item => {
            return !item.ifFinish
          })
          if (strArr.length > 0) {
            this.$emit('eventStdcombiConfirm', strArr)
          }
          this.itemVisible = false
        } else {
          this.$emit('eventStdcombiConfirm', this.undeterminedBhkitmList)
          this.itemVisible = false
        }
      } else {
        this.$emit('eventStdcombiConfirm', this.undeterminedBhkitmList)
        this.itemVisible = false
      }
    },
    bhkItmConfirmOne() {
      // if (this.undeterminedBhkitmList.length == 0) return
      this.$emit('eventStdcombiConfirm', this.undeterminedBhkitmList)
      this.itemVisible = false
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(index, rows) {
      rows.splice(index, 1)
      this.$refs.bhkItmTree.setCheckedNodes(rows)
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1 || data.pyxName.indexOf(value) !== -1 || data.pyxName.indexOf(value.toUpperCase()) !== -1
    },
    /**
     * 体检项目选中事件
     */
    bhkItmTreeChange(row) {
      // 获取选中的体检项目
      const dataList = this.$refs.bhkItmTree.getCheckedNodes(true)
      this.undeterminedBhkitmList = []
      // 判断是否选中数据
      if (dataList.length) {
        // 选中后取出科室级体检项目
        dataList.forEach(itemParent => {
          this.undeterminedBhkitmList.push(itemParent)
        })
      }
    }
  }
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  width: 100%;
  height: 100%;
  .aside {
    display: flex;
    flex-direction: column;
    width: 260px;
    height: 100%;
    // background: #f2f7f9 !important;
    border-right: 1px solid #c6cfde;
  }
  .main {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 0;
    height: 100%;
  }
}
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
