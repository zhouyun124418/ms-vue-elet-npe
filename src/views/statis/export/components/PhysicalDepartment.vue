<template>
  <div class="physical-department-index">
    <div class="physical-department-index-filter">
      <div>
        体检科室
        <el-input class="ms-input ms-input-append-button" v-model="searchValue" placeholder="请输入" clearable style="width:524px !important">
          <el-button slot="append" icon="el-icon-search"></el-button>
        </el-input>
        <el-checkbox style="margin-left:15px" class="ms-checkbox" v-model="isChecked">体检项目所在全部科室</el-checkbox>
      </div>
    </div>
    <div class="physical-department-index-wrap">
      <div class="tree-box">
        <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
          <el-tree class="ms-tree" ref="bhkItmTree" :data="deptList" show-checkbox node-key="deptCode" highlight-current :props="itemDefaultProps" :check-on-click-node="true" :default-expanded-keys="selectKey" :default-checked-keys="selectKey" :accordion="false" :filter-node-method="bhkitmFilterNode" @check="checkChange">
            <div slot-scope="{ node, data }" class="tree-node">
              <div :style="{ color: data.ifEnable != undefined && !data.ifEnable ? '#e76969' : '' }">
                {{ data[itemDefaultProps.label] }}
              </div>
              <div v-if="data.ifEnable != undefined && !data.ifEnable" class="tag"><i class="icon disabled"></i></div>
            </div>
          </el-tree>
        </ms-scrollbar-y>
      </div>
      <div class="table-box">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="selectDataList" border stripe height="100%">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="name" label="科室名称" header-align="center" align="left"></el-table-column>
          <el-table-column label="操作" width="60" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row, scope.$index)"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
//  <el-option :value="1" label="体格类"></el-option>
//  <el-option :value="2" label="器械类"></el-option>
//  <el-option :value="3" label="化验类"></el-option>
export default {
  name: 'PhysicalDepartmentIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      searchValue: '',
      selectDataList: [],
      // 部门列表
      deptList: [
        {
          name: '体格类',
          children: [],
          deptCode: '0'
        },
        { name: '器械类', children: [], deptCode: '1' },
        { name: '化验类', children: [], deptCode: '2' }
      ],
      checkArr: [],
      selectKey: [],
      // 体检项目父级禁用
      itemDefaultProps: {
        children: 'children',
        label: 'name',
        disabled: (data, node) => {
          if (data.children && data.children.length) {
            return true
          } else {
            return false
          }
        }
      },
      isChecked: false
    }
  },
  props: {
    selectProjectListArr: {
      type: Array,
      default: () => []
    }
  },
  mounted() {
    this.getDeptList()
  },
  watch: {
    searchValue: {
      handler(newV) {
        this.$refs.bhkItmTree.filter(newV)
      }
    },
    isChecked(val) {
      if (val) {
        this.setDepartmentSelect()
      }
    }
  },
  methods: {
    setDepartmentSelect() {
      if (this.selectProjectListArr.length > 0 && this.isChecked) {
        const keys = this.selectProjectListArr.map(it => it.deptCode)
        this.setSelectKey(keys)
      }
    },
    getColor(data) {
      let obj = {}
      if (data.ifEnable != undefined && !data.ifEnable) {
        obj = { color: '#e76969' }
      } else if (data.ifNoStandard) {
        obj = { color: '#0968F3' }
      } else if (data.ifMust || (data.ifVopre !== undefined && !data.ifVopre)) {
        obj = { color: '#FA3B00' }
      }
      return obj
    },
    checkChange() {
      this.selectDataList = this.$refs.bhkItmTree.getCheckedNodes(true)
    },
    deleteFul(row, index) {
      this.selectDataList.splice(index, 1)
      this.$refs.bhkItmTree.setChecked(row, false)
    },
    // 设置全选或者反选
    setInfo(type) {
      if (!type) {
        this.selectKey = this.useDeptList.map(it => it.deptCode)
      } else {
        const arr = this.$refs.bhkItmTree.getCheckedKeys(true)
        this.selectKey = this.useDeptList.filter(it => !arr.includes(it.deptCode)).map(it => it.deptCode)
      }
      this.$refs.bhkItmTree.setCheckedKeys([...this.selectKey])
      this.checkChange()
    },

    //获取科室树形列表
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        const list = res.deptList
        this.getTree(list)
      })
    },
    getTree(list) {
      list.forEach(item => {
        this.deptList[item.genCategory - 1].children.push({
          name: item.deptName,
          pyxName: item.pyxName,
          deptCode: item.deptCode,
          ifEnable: item.ifEnable
        })
      })
      this.useDeptList = []
      this.deptList.forEach(it => {
        if (it.children) {
          this.useDeptList = [...this.useDeptList, ...it.children]
        }
      })
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1 || (data.pyxName && data.pyxName.toUpperCase().indexOf(value.toUpperCase()) !== -1)
    },
    getSelectKey() {
      return this.$refs.bhkItmTree && this.$refs.bhkItmTree.getCheckedKeys(true)
    },
    setSelectKey(list) {
      this.selectKey = [...list]
      this.$refs.bhkItmTree && this.$refs.bhkItmTree.setCheckedKeys(this.selectKey, true)
      this.checkChange()
    }
  }
}
</script>

<style lang="less" scoped>
.physical-department-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-filter {
    padding: 8px 20px 0;
    font-size: 12px;
    border-bottom: 1px solid rgba(198, 207, 222, 1);
    > div {
      margin-bottom: 8px;
    }
  }
  &-wrap {
    display: flex;
    flex: 1;
    height: 0;
    .tree-box {
      box-sizing: border-box;
      width: 260px;
      height: 100%;
      padding-left: 15px;
      border-right: 1px solid #c6cfde;
      /deep/.ms-tree {
        background: transparent !important;
        .el-tree-node {
          .is-leaf + .el-checkbox .el-checkbox__inner {
            display: inline-block;
          }
          .el-checkbox .el-checkbox__inner {
            display: none;
          }
        }
      }
    }
    .table-box {
      flex: 1;
      width: 0;
      height: 100%;
    }
  }
  .tree-node {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #000;
  }
  .tag {
    width: 14px;
    height: 14px;
    margin-left: 3px;
    line-height: 14px;
    text-align: center;
    &._enable {
      color: #e76969;
    }
    &._warn {
      color: #fe4066;
    }
    .icon {
      display: block;
      width: 100%;
      height: 100%;
      &.disabled {
        background: url('../../../../../src/assets/ico/disable2.svg');
      }
      &.disabled2 {
        background: url('../../../../../src/assets/ico/disable.svg');
      }
    }
  }
}
</style>
