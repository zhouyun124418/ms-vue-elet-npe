<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择项目组合" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @close="bhkItmCancel" v-el-drag top="5vh">
    <div class="container">
      <div class="aside" style="width:35%;border-right:1px solid #C6CFDE;">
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
              <el-tree class="ms-tree tree-line" style="margin-left:12px;" :data="deptList" show-checkbox node-key="rid" ref="bhkItmTree" highlight-current :props="itemDefaultProps" :default-checked-keys="deptList.defaultchecked" :default-expanded-keys="deptList.defaultchecked" :accordion="true" :filter-node-method="bhkitmFilterNode" @check="bhkItmTreeChange" check-on-click-node check-strictly>
                <span class="span-ellipsis" slot-scope="{ node, data }">
                  <span>{{ node.label }}</span>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <div class="main">
        <!-- 职业、放射 在岗状态+危害因素 必检项目组合、选检项目组合 -->
        <div class="comb-index-top" v-if="peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) != -1 || peTypes.indexOf(codeEnum.PE_RADIATION.key) != -1">
          <!-- 必检项目组合 -->
          <div class="tablebox" style="border-right: 1px solid #e3e7ed;">
            <el-table ref="multipleMustTable" class="ms-table ms-table-specical" style="width: 100% !important;" row-key="rid" :data="mustCheckList" border stripe height="100%" @select-all="mustCheckboxAllChange" @select="mustCheckboxChange" highlight-current-row>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column type="selection" width="54" header-align="center" align="center"></el-table-column>
              <el-table-column label="必检项目组合" min-width="240" header-align="center" align="left">
                <template slot-scope="scope">
                  <span class="red">*</span>
                  <span>{{ scope.row.bhkitmcombiName }}</span>
                  <!-- 显示包含停用/停用标记 -->
                  <span v-if="!scope.row.ifEnable" class="disabled2"></span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <!-- 选检项目组合 -->
          <div class="tablebox">
            <el-table ref="multipleSelectTable" class="ms-table" style="width: 100% !important;" row-key="rid" :data="selectCheckList" border stripe height="100%" @select-all="selectCheckboxAllChange" @select="mustCheckboxChange" highlight-current-row>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column type="selection" width="54" header-align="center" align="center"></el-table-column>
              <el-table-column label="选检项目组合" min-width="250" header-align="center" align="left">
                <template slot-scope="scope">
                  <span>{{ scope.row.bhkitmcombiName }}</span>
                  <!-- 显示包含停用/停用标记 -->
                  <span v-if="!scope.row.ifEnable" class="disabled2"></span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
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
              <el-table-column prop="peTypes" label="体检类型" header-align="center" align="left" width="200" minWidth="200">
                <template slot-scope="scope">
                  <el-select class="ms-select" popper-class="ms-select-popper" style="width: 100% !important" :ref="`selectPeType${scope.$index}`" multiple :append-to-body="false" placeholder="请选择" v-model="scope.row.peTypes">
                    <el-option v-for="(item, index) in selectTypeList" :key="index" :label="getLabel(item.value)" :value="item.key"></el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)"></el-button>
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
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
import Tool from '../js/Tool.js'
export default {
  name: '',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      itemVisible: false,
      itemNameSearch: '',
      deptList: [],
      // undeterminedBhkitmList: [],
      itemDefaultProps: {
        children: 'children',
        label: 'bhkitmcombiName'
      },
      mustCheckList: [],
      selectCheckList: [],
      mustCheckSelectList: [],
      selectCheckSelectList: [],
      sex: '',
      peTypes: '',
      icon2: require('@/assets/ico/disable2.svg'),
      bhkComList: []
    }
  },
  computed: {
    defaultchecked() {
      return this.deptList.defaultchecked
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    // 获取体检类型显示
    selectTypeList() {
      return Tool.getSelectTypeList(this)
    },
    undeterminedBhkitmList() {
      return this.bhkComList.sort((a, b) => a.num - b.num)
    }
  },
  watch: {
    itemNameSearch: {
      handler(newV) {
        this.$refs.bhkItmTree.filter(newV)
      }
    }
    // undeterminedBhkitmList: {
    //   handler(newV) {
    //     newV.forEach(obj => {
    //       if (obj.equGroup) {
    //         this.checkedDisabledLowLevel(this.deptList, obj.equGroup, obj.equLevel, obj.ifMust)
    //       }
    //     })
    //   },
    //   immediate: true
    // }
  },
  methods: {
    getLabel(str) {
      return str.substring(0, str.length - 2)
    },
    // 打开弹框
    async setShow(msForm) {
      this.bhkComList = JSON.parse(JSON.stringify(msForm.basicBhkitmcombiList || []))
      this.itemVisible = true
      this.sex = msForm.sex
      this.peTypes = msForm.bhkschPeTypeList
      // 获取左侧树项目组合
      await Tool.getDeptList(this, msForm).then(res => {
        this.deptList = res
        // this.deptList.forEach(obj => {
        //   if (obj.equGroup && this.deptList.defaultchecked.indexOf(obj.rid)) {
        //     obj.eqReplace = true
        //   }
        // })
      })
      if ((this.peTypes.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && this.peTypes.indexOf(CodeEnum.PE_RADIATION.key) == -1) || !msForm.bhkschbadrsnList.length) {
        this.mustCheckList = []
        this.selectCheckList = []
        this.mustCheckSelectList = []
        this.selectCheckSelectList = []
        this.$refs['multipleMustTable'] && this.$refs['multipleMustTable'].clearSelection()
        this.$refs['multipleSelectTable'] && this.$refs['multipleSelectTable'].clearSelection()
        return
      }
      // 职业、放射体检类型（根据在岗状态 + 危害因素获取项目组合）
      await Tool.getHazardCombList(this, msForm.workState, msForm.bhkschbadrsnList)
        .then(data => {
          // this.newBasicBhkitmcombiList = data
          const hazardsBhkSchList = []
          data.map(val => {
            hazardsBhkSchList.push(...val)
          })
          const temp = CommonJS.uniqueHazards(hazardsBhkSchList || [], 'rid')
          // 根据性别过滤
          const filterArr = CommonJS.filterSexBhkitmList(temp || [], this.sex, false)
          this.mustCheckList = filterArr.filter(e => e.ifMust && e.ifEnable).sort((a, b) => a.num - b.num)
          this.selectCheckList = filterArr.filter(e => !e.ifMust && e.ifEnable).sort((a, b) => a.num - b.num)
          const dataList = this.$refs.bhkItmTree.getCheckedNodes(true)
          this.mustCheckSelectList = CommonJS.getSamePortfolio(this.mustCheckList, dataList)
          this.selectCheckSelectList = CommonJS.getSamePortfolio(this.selectCheckList, dataList)
          // 设置table列表选中
          this.setCheckSelection(this.mustCheckSelectList, 'multipleMustTable')
          this.setCheckSelection(this.selectCheckSelectList, 'multipleSelectTable')
        })
        .catch(err => {
          this.mustCheckList = []
          this.selectCheckList = []
        })
    },

    // 必检全线项目组合
    mustCheckboxAllChange(selection) {
      // 获取变化的项目组合
      const { delList, addList } = CommonJS.geChangetList(this.mustCheckSelectList, selection)
      this.mustCheckSelectList = JSON.parse(JSON.stringify(selection))
      this.setCheckTree(delList, false)
      this.setCheckTree(addList, true)
    },

    // 选检全线项目组合
    selectCheckboxAllChange(selection) {
      // 获取变化的项目组合
      const { delList, addList } = CommonJS.geChangetList(this.selectCheckSelectList, selection)
      this.selectCheckSelectList = JSON.parse(JSON.stringify(selection))
      this.setCheckTree(delList, false)
      this.setCheckTree(addList, true)
    },

    // 必检 | 选检选择项目组合
    mustCheckboxChange(selection, row) {
      if (row.ifMust) {
        // 必检
        this.mustCheckSelectList = JSON.parse(JSON.stringify(selection))
      } else {
        // 选检
        this.selectCheckSelectList = JSON.parse(JSON.stringify(selection))
      }
      const index = selection.findIndex(e => e.rid === row.rid)
      // 左侧树组件 勾选 | 取消
      const flag = index !== -1 ? true : false
      this.$refs.bhkItmTree.setChecked(row.rid, flag)
      // 左侧树列表添加 | 删除
      this.bhkItmTreeChange(row)
    },

    // 控制左侧树勾选|去选
    setCheckTree(selection, flag) {
      selection.forEach(row => {
        // 左侧树组件 勾选 | 取消
        this.$refs.bhkItmTree.setChecked(row.rid, flag)
        // 左侧树列表添加 | 删除
        this.bhkItmTreeChange(row)
      })
    },

    // 设置选中
    setCheckSelection(arr, refName) {
      if (!arr.length) return
      arr.forEach(row => {
        this.$nextTick(() => {
          this.$refs[`${refName}`] && this.$refs[`${refName}`].toggleRowSelection(row)
        })
      })
    },
    // 设置禁用
    checkedDisabledLowLevel(arr, equGroup, equLevel, ifMust) {
      arr.forEach(item => {
        if (equGroup == item.equGroup && equLevel !== item.equLevel) {
          item.ifMust = ifMust
          if (equLevel > item.equLevel) {
            item.disabled = true
            this.undeterminedBhkitmList.forEach((obj, index) => {
              if (item.rid == obj.rid) {
                this.deleteBhkItmRow(index, this.undeterminedBhkitmList)
              }
            })
          }
        }
        if (item.children) {
          this.checkedDisabledLowLevel(item.children, equGroup, equLevel, ifMust)
        }
      })
    },

    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemVisible = false
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.$refs.bhkItmTree && this.$refs.bhkItmTree.setCheckedNodes([])
      this.$refs['multipleMustTable'] && this.$refs['multipleMustTable'].clearSelection()
      this.$refs['multipleSelectTable'] && this.$refs['multipleSelectTable'].clearSelection()
    },
    // 确认
    bhkItmConfirm() {
      this.itemVisible = false
      // 如果确定则把未确认的值赋给选中的值，并更新Tree
      this.$emit('eventCombConfirm', this.undeterminedBhkitmList)
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(index, rows) {
      const row = rows[index]
      // 必检项目组合 | 选检项目组合取消勾选
      this.toggleSelection(row, false)
      // 删除的是停用项目,同时删除停用项目组合里对应的停用项目
      this.deptList.ifEnableList.filter((obj, ind) => {
        if (obj.bhkitmcombiName == rows[index].bhkitmcombiName) {
          this.deptList.ifEnableList.splice(ind, 1)
        }
      })
      const dataList = this.$refs.bhkItmTree.getCheckedNodes(true)
      const list = dataList.filter(obj => {
        return obj.equGroup == rows[index].equGroup
      })
      if (list.length != 0 && rows[index].equGroup) {
        this.checkedNoDisabled(this.deptList, rows[index].equGroup)
      }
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
    bhkItmTreeChange(data) {
      if (!data.upBhkitmcombiCode) return
      const index = this.bhkComList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      if (index === -1) {
        // 勾选-新增
        // 体检类型默认赋值
        data.peTypes = this.selectTypeList.length ? Array.of(this.selectTypeList[0].key) : []
        const res = this.mustCheckList.find(e1 => e1.rid === data.rid)
        data.ifMust = res?.ifMust
        data.ifImportant = res?.ifImportant
        this.bhkComList.push(JSON.parse(JSON.stringify(data)))
      } else {
        // 删除
        this.bhkComList.splice(index, 1)
      }
      const flag = index === -1 ? true : false
      // 必检项目组合 | 选检项目组合勾选 | 删除
      this.toggleSelection(data, flag)
    },

    // 必检 | 选检项目组合勾选 | 取消
    toggleSelection(data, flag) {
      const mustRow = this.mustCheckList.find(e => e.rid === data.rid)
      if (mustRow) return this.$refs['multipleMustTable'].toggleRowSelection(mustRow, flag)
      const selectRow = this.selectCheckList.find(e => e.rid === data.rid)
      if (selectRow) return this.$refs['multipleSelectTable'].toggleRowSelection(selectRow, flag)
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
    }
  },
  mounted() {}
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
  background: #f2f7f9;
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
      // border: 1px solid #2683eb !important;
    }
  }
}
.el-divider--horizontal {
  margin: 0 0 5px;
}
.main {
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 0;
  height: 100%;
  overflow: hidden;
  border-left: 2px solid #e3e7ed;
  .comb-index-top {
    display: flex;
    height: 300px;
    max-height: 350px;
    .tablebox {
      width: 50%;
    }
    /deep/.ms-table.ms-table-specical thead tr th {
      color: red !important;
      background: rgba(255, 0, 140, 0.03) !important;
    }
    .red {
      position: absolute;
      margin: 2px 0 0 -9px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px;
      font-weight: 400;
      color: #f00;
    }
  }
  .main-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    .table-box {
      flex: 1;
      width: 100%;
      height: 0;
      background: rgba(242, 247, 249);
      .el-table {
        border-bottom: none !important;
      }
    }
    /deep/.ms-table {
      .el-table__body tr:last-of-type td {
        border-bottom: 1px solid #e3e7ed !important;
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
  .disabled2 {
    display: inline-block;
    width: 14px;
    height: 14px;
    background: url('../../../../src/assets/ico/disable2.svg');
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
</style>
