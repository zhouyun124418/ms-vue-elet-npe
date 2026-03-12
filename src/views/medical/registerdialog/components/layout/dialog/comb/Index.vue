<template>
  <!-- 组合编辑 -->
  <div class="register-dialog-comb-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="编辑项目组合" width="960px" append-to-body :visible.sync="combVisible" :close-on-click-modal="false" @open="openDialogComb" @closed="cancel" v-el-drag top="5vh">
      <div class="register-dialog-comb-index-box">
        <div class="register-dialog-comb-index-box-left">
          <div class="register-dialog-comb-index-box-title">待选项目组合</div>
          <div class="register-dialog-comb-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有项目组合 -->
          <div class="register-dialog-comb-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="combTree" :data="portfolioList" node-key="bhkitmcombiCode" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <el-tooltip :content="node.label" placement="top-start" :disabled="!data.upBhkitmcombiCode">
                    <span class="custom-tree-node-text">{{ node.label }}</span>
                  </el-tooltip>
                  <!-- 停用标记 -->
                  <i v-if="data.ifIncludeNotEnableChgitm" class="custom-tree-node-icon" :style="disabledIcon"></i>
                  <i v-if="!data.ifEnable" class="custom-tree-node-icon" :style="disabled2Icon"></i>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-comb-index-box-right">
          <div class="register-dialog-comb-index-box-right-title">
            <div class="register-dialog-comb-index-box-right-title-text">已选项目组合</div>
            <!-- <div class="register-dialog-comb-index-box-right-title-radio">
              <div class="register-dialog-comb-index-box-right-title-radio-label">套餐外收费方式：</div>
              <el-radio-group v-model="settMethodx" class="ms-radio-group" @change="settMethodxChange">
                <el-radio class="ms-radio" v-for="item in settMethods" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
              </el-radio-group>
            </div> -->
          </div>
          <div class="register-dialog-comb-index-box-right-table">
            <el-table class="ms-table" ref="msTable" style="width: 100%" height="100%" row-key="bhkitmcombiCode" :data="allSeclectList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderDiaCombList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <!-- :key="timeStamp" -->
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderDiaCombList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'bhkitmcombiName'">
                    <span class="red" v-if="scope.row.ifMust">*</span>
                    <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter && !scope.row.ifEqu"></i>
                    <span>{{ scope.row.bhkitmcombiName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                  <template v-if="header.prop === 'settMethod'">
                    <el-select v-if="scope.row.settMethod !== 3 && !scope.row.ifSett && !scope.row.ifChgdhx && !scope.row.ifExve && !scope.row.ifCollection" class="ms-select" popper-class="ms-select-popper" style="width: 90px !important" :ref="`selectSettMethod${scope.$index}`" placeholder="请选择" v-model="scope.row.settMethod">
                      <el-option v-for="(item, index) in settMethods" :key="index" :label="item.value" :value="item.key">{{ item.value }}</el-option>
                    </el-select>
                    <span v-else-if="scope.row.settMethod !== 3 && (scope.row.ifSett || scope.row.ifChgdhx || scope.row.ifExve || scope.row.ifCollection)">{{ commonJS.settMethodeFormat(scope.row.settMethod) }}</span>
                    <span v-else>套餐（{{ commonJS.settMethodeFormat(registerSettMethod) }}）</span>
                  </template>
                  <template v-if="header.prop === 'peType'">
                    <span v-if="!scope.row.ifAfter || scope.row.ifEqu">
                      {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
                    </span>
                    <span v-if="scope.row.ifAfter && !scope.row.ifEqu">
                      <el-select class="ms-select" popper-class="ms-select-popper" style="width: 185px !important" :ref="`selectPeType${scope.$index}`" multiple :append-to-body="false" placeholder="请选择" v-model="scope.row.peType" @change="changePeType(scope.row, scope.$index)">
                        <el-option v-for="(item, index) in selectTypeList" :key="index" :label="item.label" :value="item.workInfo"></el-option>
                      </el-select>
                    </span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column prop="progName" label="操作" min-width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)" v-if="((scope.row.ifAfter && !scope.row.ifEqu) || !scope.row.ifMust) && !scope.row.ifReplace && !scope.row.ifSett && !scope.row.ifChgdhx && !scope.row.ifExve && !scope.row.ifCollection"></el-button>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderDiaCombList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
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
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
import Tool from './js/tool'
import ToolsR from '@/views/medical/registerdialog/js/tool.js'
export default {
  name: 'RegisterDialogCombIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      toolsR: ToolsR,
      codeEnum: CodeEnum,
      commonJS: CommonJS,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderDiaCombList: Tool.tableHeaderDiaCombList(),
      workInfoList: [],
      sex: null,
      timeStamp: '',
      combVisible: false,
      defaultCheckedKeys: [],
      defaultCheckedKeysP: [],
      settMethodx: CodeEnum.PAY_PREPAID.key,
      settMethods: [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER],
      defaultProps: { children: 'children', label: 'bhkitmcombiName' },
      keyWords: '',
      portfolioList: [],
      originalList: [],
      checkList: [],
      collapseTags: true,
      tableDom: null,
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg')
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['combTree'] && this.$refs['combTree'].filter(newValue)
    },
    combVisible(newValue) {
      if (newValue) {
        this.$nextTick(() => {
          this.tableDom = this.$refs.msTable && this.$refs.msTable.bodyWrapper
          this.tableScroll()
        })
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    disabledIcon() {
      return `background: url(${this.icon1}) 100% no-repeat;`
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    // 获取vuex中套餐收费方式
    registerSettMethod() {
      return this.$store.state.RegisterDialog.registerSettMethod
    },
    // 获取vuex中套餐外收费方式
    registerAddSettMethod() {
      return this.$store.state.RegisterDialog.registerAddSettMethod
    },
    // 获取体检类型显示
    selectTypeList() {
      return Tool.getSelectTypeList(this)
    },
    // 获取vuex中的体检类型
    peTypeList() {
      return this.$store.state.RegisterDialog.registerPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.RegisterDialog.registerIfTransfer
    },
    // 获取vuex中的合并后的项目组合
    duplicateList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.duplicateList
    },
    // 获取vuex中套餐的项目组合
    bhkschList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
    },
    // 从vuex中获取后加的项目组合
    afterList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.afterList
    },
    // 从vuex中获取原有的危害因素项目组合
    allHazardsList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.allHazardsList
    },
    // 从vuex中获取危害因素项目组合
    hazardsList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
    },
    // 从vuex中获取复检的项目组合
    rhkList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.rhkList
    },
    // 后加的项目组合
    allSeclectList() {
      return CommonJS.unique([...this.checkList, ...this.originalList].sort(CommonJS.dichotomySort('num')))
    },
    // 从vuex中获取等价项目组合
    equBhkitmcombiList() {
      return this.$store.state.equBhkitmcombiList
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderDiaCombList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // settMethodxChange(e) {
    //   this.allSeclectList.forEach(item => {
    //     if (item.ifAfter && !item.ifEqu) {
    //       item.settMethod = e
    //     }
    //   })
    // },
    // 隐藏体检类型、收费方式下拉选择框
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.allSeclectList.some((e, i) => {
            this.$refs[`selectSettMethod${i}`] && this.$refs[`selectSettMethod${i}`].length && this.$refs[`selectSettMethod${i}`][0].blur()
            this.$refs[`selectPeType${i}`] && this.$refs[`selectPeType${i}`].length && this.$refs[`selectPeType${i}`][0].blur()
          })
        })
      })
    },

    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.bhkitmcombiName.indexOf(query) !== -1 || data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1
    },

    // 选择体检类型
    changePeType(row, index) {
      row.workInfoList = []
      this.selectTypeList.map(item => {
        if (row.peType.indexOf(item.workInfo) !== -1) {
          row.workInfoList.push(JSON.parse(JSON.stringify(item)))
        }
      })
    },

    // 获取选中的节点
    getNodeKeys(data) {
      if (!data.upBhkitmcombiCode) return this.$refs.chargeTree && this.$refs.chargeTree.setChecked(data.rid)
      const index = this.checkList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      const index1 = this.allSeclectList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
      // 判断是否是等价项目组合
      const equivalent = CommonJS.ifEquivalent(data)
      // 是否替换原有项目组合中的优先级低的等价项目组合
      const equivalentReplace = CommonJS.ifEquivalentReplace(this, data, this.allSeclectList)
      // 勾选
      if (index === -1 && index1 === -1) {
        // 判断是否有被替换掉的同类型的等价项目组合中优先级低的项目组合
        if (equivalentReplace) {
          // 被优先级高的替换 （套餐或危害因素带出的项目组合保留必检等信息,且体检类型不可被修改）
          data = CommonJS.keepEquivalentAttr(this, data, this.duplicateList)
        }
        // 项目组合编辑（后加）
        if (!equivalentReplace) {
          // 体检类型默认赋值
          data.peType = this.selectTypeList.length ? [`${this.selectTypeList[0].peType}-${this.selectTypeList[0].workState || ''}`] : []
          data.workInfoList = this.selectTypeList.length ? JSON.parse(JSON.stringify([this.selectTypeList[0]])) : JSON.parse(JSON.stringify([]))
        }
        // 新增选中的项目组合
        this.checkList.push(JSON.parse(JSON.stringify(data)))
        // 等价项目组合
        if (!equivalent) return
        // 处理等价项目组合、优先级低的要禁止选择或删除
        CommonJS.handlerEquivalent(this, data, this.duplicateList, this.portfolioList, this.checkList)
      } else if (index === -1 && index1 !== -1) {
        const index2 = this.originalList.findIndex(item => item.bhkitmcombiCode === data.bhkitmcombiCode)
        // 危害因素项目组合选检项目组合删除
        this.originalList.splice(index2, 1)
      } else if (index !== -1) {
        this.checkList.splice(index, 1)
        // 等价项目组合
        if (!equivalent) return
        // 获取套餐项目组合
        const bhkschList = this.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
        // 获取危害因素中的项目组合
        const hazardsList = this.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
        // 优先级低的要取消禁选
        CommonJS.removeDisabledEquivalent(this, data, this.portfolioList, bhkschList, hazardsList, this.originalList)
      }
    },

    // 接口获取项目组合
    openDialogComb() {
      Tool.bhkitmAndChgitmList(this)
    },

    // 删除项目组合
    deleteFul(val) {
      this.$refs.combTree.setChecked(val.bhkitmcombiCode)
      const index = this.checkList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      const index1 = this.allSeclectList.findIndex(e => e.bhkitmcombiCode === val.bhkitmcombiCode)
      if (index === -1 && index1 !== -1) {
        const index2 = this.originalList.findIndex(item => item.bhkitmcombiCode === val.bhkitmcombiCode)
        this.originalList.splice(index2, 1)
      } else if (index !== -1) {
        this.checkList.splice(index, 1)
        // 判断是否是等价项目组合
        const equivalent = CommonJS.ifEquivalent(val)
        // 等价项目组合
        if (!equivalent) return
        // 获取套餐项目组合
        const bhkschList = this.$store.state.Registration.registrationBhkitmcombi.bhkschList
        // 获取危害因素中的项目组合
        const hazardsList = this.$store.state.Registration.registrationBhkitmcombi.hazardsList
        // 优先级低的要取消禁选
        CommonJS.removeDisabledEquivalent(this, val, this.portfolioList, bhkschList, hazardsList, this.originalList || [])
      }
    },

    // 确认提交
    confirmEdit() {
      if (CommonJS.ifEnableNot(this.checkList, 2)) return this.$msSystem.message(`选择的项目组合已停用，或包含停用收费项目，不能添加`, 'error')
      this.combVisible = false
      this.getAfterBhkitmcombiList()
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.checkList = []
      this.originalList = []
      this.combVisible = false
    },

    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，给套餐项目组合（禁用）,外加的项目组合（回显）赋值
    setShow(sex, workInfoList) {
      this.sex = sex
      this.workInfoList = workInfoList
      this.combVisible = true
    },

    // 获取后加的项目组合afterBhkitmcombiList
    getAfterBhkitmcombiList() {
      ToolsR.handleRemoveBhkSchList(this, this.bhkschList, this.allSeclectList)
      CommonJS.delPackageBhkids(this, this.bhkschList, this.originalList, this.$store.state.RegisterDialog.registerChgitm.bhkchgList, this.$store.state.RegisterDialog.registerChgitm.nonMiffeList, 'REGISTER_BHKITMCOMBI_DIALOG', 'REGISTER_CHGITM_DIALOG')
      // 处理修改后的危害因素项目组合
      Tool.editHazardsList(this)
      // 处理复检的项目组合
      Tool.editRhkList(this)
      // 获取后加的项目组合
      Tool.portfolioList(this)
    }
  },
  beforeDestroy() {
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
  }
}
</script>

<style lang="less" scoped>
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
    &-right-title {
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
      &-text {
        font-size: 12px;
        font-weight: 500;
        line-height: 12px;
        color: #3953b3;
        text-align: left;
      }
      &-Tips {
        font-size: 12px;
        font-weight: 400;
        line-height: 12px;
        color: #58708e;
        text-align: left;
        span {
          color: #f00;
        }
      }
      &-radio {
        display: flex;
        align-content: center;
        justify-content: flex-start;
        &-label {
          font-size: 12px;
          font-weight: 500;
          line-height: 28px;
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
      background: #f2f7f9 !important;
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
      overflow: hidden;
      border-left: 2px solid #e3e7ed;
      &-table {
        flex: 1;
        width: 100%;
        height: 0;
        // overflow-y: auto;
        // border-bottom: 1px solid #d3dce6;
        background: rgba(242, 247, 249) !important;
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
    }
  }
}
</style>

<style lang="less">
.el-table,
.el-table__expanded-cell {
  background: none;
}
.el-tree {
  background: none;
}
</style>
