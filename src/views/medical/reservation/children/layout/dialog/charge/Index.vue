<template>
  <!-- 收费编辑 -->
  <div class="register-dialog-charge-index">
    <el-dialog custom-class="ms-dialog" title="编辑收费项目" max-width="95vw" width="900px" :visible.sync="chargeVisible" :close-on-click-modal="false" @open="openDialogCharge" @closed="cancel" append-to-body>
      <div class="register-dialog-charge-index-box">
        <div class="register-dialog-charge-index-box-left">
          <div class="register-dialog-charge-index-box-title">收费项目</div>
          <div class="register-dialog-charge-index-box-left-info">
            <el-input class="ms-input ms-input-search" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
          </div>
          <div class="register-dialog-charge-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 402px">
              <el-tree class="ms-tree" ref="chargeTree" :data="chargeList" node-key="rid" :default-checked-keys="defaultCheckedKeys" :default-expanded-keys="defaultCheckedKeys" :props="defaultProps" show-checkbox @check="getNodeKeys" :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="register-dialog-charge-index-box-right">
          <ms-scrollbar-y style=" width: 100%;height: 100%">
            <div class="register-dialog-charge-index-box-title">已选收费项目</div>
            <div class="register-dialog-charge-index-box-right-table">
              <el-table class="ms-table" style="width: 100%" height="447px" :data="allBhkchgList" border stripe ref="msTable" row-key="rid">
                <!-- 空状态 -->
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
                </template>
                <el-table-column prop="rid" label="收费项目" min-width="200" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                    <span>{{ scope.row.chgitmName }}</span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  </template>
                </el-table-column>
                <el-table-column prop="settMethod" label="收费方式" min-width="100" header-align="center" align="left">
                  <template slot-scope="scope">
                    <span v-if="scope.row.ifAfter">
                      <el-select class="ms-select" :ref="`selectSettMethod${scope.$index}`" popper-class="ms-select-popper" v-model="scope.row.settMethod">
                        <el-option v-for="item in commonJS.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                      </el-select>
                    </span>
                    <span v-else-if="scope.row.settMethod === 3" style="padding-left: 8px">套餐（{{ commonJS.settMethodeFormat(reservationSettMethod) }}）</span>
                    <span v-else style="padding-left: 8px">{{ commonJS.settMethodeFormat(scope.row.settMethod) }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="amouMoney" label="单价" min-width="70" align="center" />
                <el-table-column prop="cnum" label="数量" min-width="60" align="center">
                  <template slot-scope="scope">
                    <el-input v-if="!scope.row.ifMefee" class="ms-input ms-input-num" style="width: 50px !important" v-model="scope.row.cnum" maxlength="2" clearable @input="$msValidate.positiveInteger(scope.row, 'cnum')"></el-input>
                    <span v-else>{{ scope.row.cnum }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="金额" min-width="60" align="center">
                  <template slot-scope="scope">
                    <span v-if="scope.row.ifMefee">{{ new bigNumber(scope.row.amoutReceivable || 0).toFormat(2) }}</span>
                    <span v-else>{{ new bigNumber(scope.row.averageReceivable || 0).times(new bigNumber(scope.row.cnum || 0)).toFormat(2) }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" min-width="48" align="center">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)" v-if="scope.row.ifAfter && !scope.row.ifSett && !scope.row.ifChgdhx"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </ms-scrollbar-y>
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
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import CommonJS from '../../../../../js/common'
import Tool from './js/tool'
export default {
  name: 'RegisterDialogChargeIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      bigNumber: BigNumber,
      chargeVisible: false,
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
        if (CommonJS.nonBhkchgListChgSame(this, nonBhkchgList, this.nonBhkchgList)) return
        // 设置vuex中非体检费的收费项目
        this.$store.commit('RESERVATION_CHGITM', { nonMiffeList: nonBhkchgList })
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
    reservationSettMethod() {
      return this.$store.state.Reservation.reservationSettMethod
    },
    // vuex中获取非体检费的收费项目
    nonBhkchgList() {
      return this.$store.state.Reservation.reservationChgitm.nonMiffeList
    },
    allBhkchgList() {
      return [...this.checkList, ...this.originalList].sort(CommonJS.dichotomySort('num'))
    }
  },
  created() {},
  mounted() {},
  methods: {
    tableScroll() {
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', () => {
        this.$nextTick(() => {
          this.allBhkchgList.some((e, i) => {
            if (this.$refs[`selectSettMethod${i}`]) this.$refs[`selectSettMethod${i}`].blur()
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
      if (CommonJS.ifEnableNot(this.checkList, 1)) return this.$msSystem.message(`选择的收费项目停用，不能添加`, 'error')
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
      this.$store.commit('RESERVATION_CHGITM', { afterList: arr })
    },

    // 取消
    cancel() {
      this.keyWords = ''
      this.checkList.length = 0
      this.chargeVisible = false
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
    },

    // 父组件调用，给bhkchgList赋值
    setShow(bhkchgList) {
      this.chargeVisible = true
      this.bhkchgList = bhkchgList
    }
  },
  beforeDestroy() {
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    // 清空数组
    this.list && this.list.splice(0, this.list.length)
    this.defaultCheckedKeys && this.defaultCheckedKeys.splice(0, this.defaultCheckedKeys.length)
    this.defaultCheckedKeysP && this.defaultCheckedKeysP.splice(0, this.defaultCheckedKeysP.length)
    this.chargeList && this.chargeList.splice(0, this.chargeList.length)
    this.chgitmAllList && this.chgitmAllList.splice(0, this.chgitmAllList.length)
    this.checkList && this.checkList.splice(0, this.checkList.length)
    this.originalList && this.originalList.splice(0, this.originalList.length)
    this.bhkchgList && this.bhkchgList.splice(0, this.bhkchgList.length)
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
  -webkit-app-region: no-drag !important;
}
/deep/.ms-input.ms-input-num .el-input__inner {
  height: 20px !important;
}
/deep/ .el-tree {
  background: transparent !important;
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
    height: 478px;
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
      width: 260px;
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
        padding-left: 18px;
      }
    }
    &-right {
      flex: 1;
      height: 100%;
      border-left: 2px solid #e3e7ed;
      &-table {
        width: 100%;
        // border-bottom: 1px solid #d3dce6;
        /deep/.ms-select {
          width: 90px !important;
          margin-left: 4px;
          .el-input__inner {
            background: transparent !important;
            border: 0 !important;
            box-shadow: 0 0 transparent !important;
          }
        }
        /deep/.el-table th.el-table__cell > .cell {
          padding: 0 !important;
        }
        /deep/.ms-table .el-table__body tr {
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
</style>

<style lang="less"></style>
