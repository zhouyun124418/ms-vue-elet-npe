<template>
  <!-- 收费编辑 -->
  <div class="register-dialog-charge-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="编辑收费项目" width="960px" append-to-body :visible.sync="chargeVisible" :close-on-click-modal="false" @open="openDialogCharge" @closed="cancel" top="5vh" v-el-drag>
      <div class="register-dialog-charge-index-box">
        <div class="register-dialog-charge-index-box-left">
          <div class="register-dialog-charge-index-box-title">收费项目</div>
          <div class="register-dialog-charge-index-box-left-info">
            <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <div class="register-dialog-charge-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 100%">
              <el-tree class="ms-tree" ref="chargeTree" :data="chargeList" node-key="rid" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-charge-index-box-right">
          <div class="register-dialog-charge-index-box-title">已选收费项目</div>
          <div class="register-dialog-charge-index-box-right-table">
            <el-table class="ms-table" style="width: 100%" height="100%" :data="allBhkchgList" border stripe ref="msTable" row-key="rid" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderDiaChargeList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderDiaChargeList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'chgitmName'">
                    <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                    <span>{{ scope.row.chgitmName }}</span>
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  </template>
                  <template v-if="header.prop === 'settMethod'">
                    <span v-if="scope.row.ifAfter">
                      <el-select class="ms-select ms-select-noborder" :ref="`selectSettMethod${scope.$index}`" popper-class="ms-select-popper" v-model="scope.row.settMethod">
                        <el-option v-for="item in commonJs.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                      </el-select>
                    </span>
                    <span v-else-if="scope.row.settMethod === 3" style="padding-left: 8px">套餐（{{ commonJs.settMethodeFormat(registerSettMethod) }}）</span>
                    <span v-else style="padding-left: 8px">{{ commonJs.settMethodeFormat(scope.row.settMethod) }}</span>
                  </template>
                  <template v-if="header.prop === 'amouMoney'">
                    <span>{{ scope.row.amouMoney }}</span>
                  </template>
                  <template v-if="header.prop === 'cnum'">
                    <el-input v-if="!scope.row.ifMefee && !scope.row.ifSett" class="ms-input ms-input-20" style="width: 50px !important" v-model="scope.row.cnum" maxlength="2" clearable @input="$msValidate.positiveInteger(scope.row, 'cnum')"></el-input>
                    <span v-else>{{ scope.row.cnum }}</span>
                  </template>
                  <template v-if="header.label === '金额'">
                    <span v-if="scope.row.ifMefee">{{ new bigNumber(scope.row.amoutReceivable || 0).toFormat(2) }}</span>
                    <span v-else>{{ new bigNumber(scope.row.averageReceivable || 0).times(new bigNumber(scope.row.cnum || 0)).toFormat(2) }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)" v-if="scope.row.ifAfter && !scope.row.ifSett && !scope.row.ifChgdhx"></el-button>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="chargeConfirm()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// import Tools from '@/assets/js/tools.js'
// import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import CommonJs from '../../../../../js/common'
import Tool from './js/tool'
export default {
  name: 'RegisterDialogChargeIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJs: CommonJs,
      bigNumber: BigNumber,
      chargeVisible: false,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderDiaChargeList: Tool.tableHeaderChargeList(),
      keyWords: '',
      list: [],
      defaultProps: { children: 'children', label: 'chgitmName' },
      defaultCheckedKeys: [],
      defaultCheckedKeysP: [],
      chargeList: [],
      chgitmAllList: [],
      checkList: [],
      originalList: [],
      bhkchgList: [],
      tableDom: null,
      icon2: require('@/assets/ico/disable2.svg')
    }
  },
  watch: {
    keyWords(newValue) {
      this.$refs['chargeTree'] && this.$refs['chargeTree'].filter(newValue)
    },
    chargeVisible(newValue) {
      if (newValue) {
        this.$nextTick(() => {
          this.tableDom = this.$refs.msTable && this.$refs.msTable.bodyWrapper
          this.tableScroll()
        })
      }
    },
    allBhkchgList: {
      handler(v) {
        // 非体检费修改数量
        const nonBhkchgList = []
        v.map(item => {
          if (!item.ifMefee) {
            const obj = {
              rid: item.rid,
              bhkschRid: item.bhkschRid || '',
              cnum: item.cnum,
              averageAgreeAmount: item.averageAgreeAmount,
              agreeAmount: new BigNumber(item.averageAgreeAmount).times(new BigNumber(item.cnum || 0)).toFormat(2),
              averageReceivable: item.averageReceivable,
              amoutReceivable: new BigNumber(item.averageReceivable).times(new BigNumber(item.cnum || 0)).toFormat(2),
              benchPrice: item.benchPrice || item.amouMoney,
              progAgreeAmount: item.progAgreeAmount || 0,
              progAgreeDiscnt: item.progAgreeDiscnt || 0,
              averageReduAmount: item.averageReduAmount,
              reduAmount: new BigNumber(item.averageReduAmount).times(new BigNumber(item.cnum || 0)).toFormat(2),
              reduDiscnt: item.reduDiscnt || 0
            }
            nonBhkchgList.push(obj)
          }
          return item
        })
        // 如果原始数据与vuex中数据相同 return
        if (CommonJs.nonBhkchgListChgSame(this, nonBhkchgList, this.$store.state.RegisterDialog.registerChgitm.nonMiffeList)) return
        // 设置vuex中非体检费的收费项目
        this.$store.commit('REGISTER_CHGITM_DIALOG', { nonMiffeList: nonBhkchgList })
      },
      deep: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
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
    allBhkchgList() {
      return [...(this.checkList || []), ...(this.originalList || [])].sort(CommonJs.dichotomySort('num'))
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderDiaChargeList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.allBhkchgList.some((e, i) => {
            this.$refs[`selectSettMethod${i}`] && this.$refs[`selectSettMethod${i}`].length && this.$refs[`selectSettMethod${i}`][0].blur()
          })
        })
      })
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return data.chgitmName.indexOf(query) !== -1 || (data.pyxName && data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
    },

    // 打开收费项目编辑
    openDialogCharge() {
      Tool.chgitmAllList(this)
    },

    // 获取选择的收费项目
    getNodeKeys(data) {
      if (data.codeTypeCode) return this.$refs.chargeTree.setChecked(data.rid)
      const index = this.checkList.findIndex(item => item.rid === data.rid)
      // 勾选
      if (index === -1) {
        // 新增选中的项目组合
        data.cnum = 1
        this.checkList.push(JSON.parse(JSON.stringify(data)))
      } else {
        this.checkList.splice(index, 1)
      }
    },

    // 删除收费项目
    deleteFul(val) {
      this.$refs.chargeTree.setChecked(val.rid)
      const index = this.checkList.findIndex(e => e.rid === val.rid)
      this.checkList.splice(index, 1)
    },

    // 确认
    chargeConfirm() {
      if (CommonJs.ifEnableNot(this.checkList, 1)) return this.$msSystem.message(`选择的收费项目停用，不能添加`, 'error')
      this.chargeVisible = false
      // 如果原始数据与vuex中数据相同 return
      if (Tool.afterListChgSame(this)) return
      const arr = []
      this.checkList.map(e => {
        const obj = {
          chgCode: e.chgCode,
          chgSimpleCode: e.chgSimpleCode,
          num: e.num,
          chgitmName: e.chgitmName,
          disabled: e.disabled,
          settMethod: e.settMethod,
          ifEnable: e.ifEnable,
          ifMefee: e.ifMefee,
          pyxName: e.pyxName,
          rid: e.rid,
          amouMoney: e.amouMoney,
          agreeAmount: e.agreeAmount,
          averageAgreeAmount: new BigNumber(e.agreeAmount).div(new BigNumber(e.cnum)).toFormat(2),
          amoutReceivable: e.amoutReceivable || e.agreeAmount,
          averageReceivable: new BigNumber(e.amoutReceivable).div(new BigNumber(e.cnum)).toFormat(2),
          averageReduAmount: new BigNumber(e.reduAmount || 0).div(new BigNumber(e.cnum)).toFormat(2),
          reduAmount: e.reduAmount || 0,
          ifAfter: true,
          cnum: 1
        }
        arr.push(obj)
      })
      // 设置vuex中后加的收费项目
      this.$store.commit('REGISTER_CHGITM_DIALOG', { afterList: arr })
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.chargeVisible = false
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，给bhkchgList赋值
    setShow(bhkchgList) {
      this.checkList = []
      this.originalList = []
      this.chargeVisible = true
      this.bhkchgList = bhkchgList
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
/deep/.el-dialog.ms-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  margin-top: 0 !important;
  transform: translate(-50%, -50%) !important;
}
/deep/.ms-input.ms-input-20 .el-input__inner {
  height: 20px !important;
}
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
.register-dialog-charge-index {
  &-box {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    overflow: hidden;
    &-title {
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 500;
      line-height: 30px;
      color: #3953b3;
      text-align: left;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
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
      border-left: 2px solid #e3e7ed;
      &-table {
        flex: 1;
        width: 100%;
        height: 0;
        // border-bottom: 1px solid #d3dce6;
        /deep/.ms-select {
          width: 90px !important;
          margin-left: 4px;
        }
        /deep/.el-table th.el-table__cell > .cell {
          padding: 0 !important;
        }
        /deep/.ms-table {
          thead tr > th {
            border-top: 1px solid #e3e7ed !important;
          }
          .el-table__body tr {
            .icon_td-Added-F {
              position: absolute;
              top: -7px;
              left: -1px;
              color: #ff984b;
            }
            td:not(:first-child) .cell {
              padding: 0 !important;
            }
          }
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
