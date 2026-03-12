<template>
  <div class="physical-project-index">
    <div class="physical-project-index-filter">
      <div style="display:flex;align-items:center">
        <span style="margin-right:3px">体检套餐</span>
        <SelectPlan class="select-medical-box" ref="planRef" v-model="bhkschIdList" :ginsengInfo="ginsengInfo"></SelectPlan>
        <el-checkbox style="margin-left:15px" class="ms-checkbox" v-model="ifAbnItem">导出全部异常项目</el-checkbox>
        <el-checkbox style="margin-left:15px" class="ms-checkbox" v-model="exportAllItem">导出全部项目</el-checkbox>
      </div>
      <div>
        体检项目
        <el-input class="ms-input ms-input-append-button" v-model="searchValue" placeholder="请输入" clearable style="width:524px !important">
          <el-button slot="append" icon="el-icon-search"></el-button>
        </el-input>
      </div>
    </div>
    <div class="physical-project-index-tree">
      <div class="tree-box">
        <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
          <el-tree class="ms-tree" ref="bhkItmTree" :data="deptList" show-checkbox node-key="bhkitmCode" highlight-current :props="itemDefaultProps" :check-on-click-node="true" :default-expanded-keys="selectKey" :default-checked-keys="selectKey" :accordion="true" :filter-node-method="bhkitmFilterNode" @check="checkChange">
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
          <el-table-column prop="name" label="项目名称" header-align="center" align="left"></el-table-column>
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
import SelectPlan from '@/views/statis/export/components/selectPlan.vue'
export default {
  name: 'PhysicalProjectIndex',
  components: {
    SelectPlan
  },
  props: {
    ginsengInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      mealList: [],
      searchValue: '',
      selectValue: '',
      bhkschIdList: [],
      // 部门体检项目列表
      deptList: [],
      oldBhkschIdList: [],
      selectKey: [],
      selectDataList: [],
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
        // }
      },
      ifAbnItem: false,
      exportAllItem: false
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
    bhkschIdList: {
      handler(newV) {
        if (newV.length > 0) {
          if (this.oldBhkschIdList.length > 0) {
            //剔除操作
            const promiseArr = []
            this.oldBhkschIdList.forEach(item => {
              if (!newV.includes(item)) {
                promiseArr.push(
                  new Promise((resolve, reject) => {
                    this.deleteTreeSelect(item, resolve)
                  })
                )
              }
            })
            Promise.all(promiseArr).then(res => {
              this.setTreeSelect()
            })
          } else {
            this.setTreeSelect()
          }
        } else {
          if (this.oldBhkschIdList.length > 0) {
            //剔除操作
            const promiseArr = []
            this.oldBhkschIdList.forEach(item => {
              if (!newV.includes(item)) {
                promiseArr.push(
                  new Promise((resolve, reject) => {
                    this.deleteTreeSelect(item, resolve)
                  })
                )
              }
            })
            Promise.all(promiseArr).then(res => {
              this.$refs.bhkItmTree.setCheckedKeys(this.selectKey, true)
              this.checkChange()
            })
          }
        }
        this.oldBhkschIdList = [...newV]
      },
      deep: true
    },
    selectDataList: {
      handler(v) {
        this.$emit('selectProjectList', v)
      },
      deep: true
    }
  },
  methods: {
    // 设置全选或者反选
    setInfo(type) {
      if (!type) {
        this.selectKey = this.useDeptList.map(it => it.bhkitmCode)
      } else {
        const arr = this.$refs.bhkItmTree.getCheckedKeys(true)
        this.selectKey = this.useDeptList.filter(it => !arr.includes(it.bhkitmCode)).map(it => it.bhkitmCode)
      }
      this.$refs.bhkItmTree.setCheckedKeys([...this.selectKey])
      this.checkChange()
    },
    deleteFul(row, index) {
      this.selectDataList.splice(index, 1)
      this.$refs.bhkItmTree.setChecked(row, false)
    },
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          data.deptList.forEach((item, index) => {
            item.bhkitmCode = index + ''
          })
          this.deptList = data.deptList
          this.useDeptList = []
          this.deptList.forEach(it => {
            if (it.children) {
              this.useDeptList = [...this.useDeptList, ...it.children]
            }
          })
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },

    setTreeSelect() {
      this.$msSystem.get(this.api + '/npe/getBhkitmListByBhkschIds-1', { bhkSchIds: this.bhkschIdList.join(',') }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        const arr = res.bhkitemList.map(item => item.bhkitmCode)
        this.selectKey = [...new Set([...this.selectKey, ...arr])]
        this.$refs.bhkItmTree.setCheckedKeys(this.selectKey, true)
        this.checkChange()
      })
    },
    deleteTreeSelect(item, resolve) {
      this.$msSystem.get(this.api + '/npe/getBhkitmListByBhkschIds-1', { bhkSchIds: item }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        const arr = res.bhkitemList.map(item => item.bhkitmCode)
        arr.forEach(it => {
          this.selectKey.splice(
            this.selectKey.findIndex(i => i == it),
            1
          )
        })
        resolve()
      })
    },
    checkChange() {
      this.selectDataList = this.$refs.bhkItmTree.getCheckedNodes(true)
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1 || data.pyxName.toUpperCase().indexOf(value.toUpperCase()) !== -1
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
.physical-project-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  /deep/ .select-medical-box {
    .select-medical-plan-select {
      width: 524px !important;
    }
  }
  &-filter {
    padding: 8px 20px 0;
    font-size: 12px;
    border-bottom: 1px solid rgba(198, 207, 222, 1);
    > div {
      margin-bottom: 8px;
    }
  }
  &-tree {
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
        }
      }
    }
    .table-box {
      flex: 1;
      width: 0;
      height: 100%;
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
    .tree-node {
      display: flex;
      align-items: center;
      font-size: 12px;
      color: #000;
    }
  }
}
</style>
