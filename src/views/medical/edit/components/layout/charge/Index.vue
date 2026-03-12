<template>
  <!-- 套餐收费方式 -->
  <div class="register-charge-index">
    <div class="register-charge-index-top">
      <div class="register-charge-index-top-radio" style="min-width: 60px;">
        <div class="register-charge-index-top-radio-label">收费信息</div>
      </div>
      <div class="register-charge-index-top-radio">
        <div class="register-charge-index-top-radio-left">
          <div class="register-charge-index-top-radio-charge">
            <div class="register-charge-index-top-radio-charge-label">套餐收费方式：</div>
            <el-radio-group v-model="planSettMethod" class="ms-radio-group" :disabled="showType == 3 || differenceType === 2 || differenceType === 3 || registerIfSett || registerIfChgdhx || registerIfExve || registerIfCollection || ifChgdrt">
              <el-radio class="ms-radio" v-for="item in settMethods" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
            </el-radio-group>
          </div>
          <el-divider class="register-pernum-index-divider" direction="vertical"></el-divider>
          <div class="register-charge-index-top-radio-charge">
            <div class="register-charge-index-top-radio-charge-label">加项收费方式：</div>
            <el-radio-group v-model="addSettMethod" class="ms-radio-group" :disabled="showType == 3 || registerEditIfDgn || ifChgdrt">
              <el-radio class="ms-radio" v-for="item in settMethods" :key="item.key" :label="item.key">{{ item.value }}</el-radio>
            </el-radio-group>
          </div>
        </div>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-edit" @click="chargeEdit" :disabled="showType == 3 || ifChgdrt">编辑</el-button>
      </div>
    </div>
    <div class="register-charge-index-table">
      <el-form class="ms-form ms-register-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
        <el-table class="ms-table ms-table-valiate" style="width: 100%" ref="table" height="100%" row-key="rid" :data="msForm.bhkchgList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderEditChargeList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderEditChargeList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
            <template slot-scope="scope">
              <template v-if="header.prop === 'chgitmName'">
                <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                <span style="padding-left: 8px">{{ scope.row.chgitmName }}</span>
                <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
              </template>
              <template v-if="header.prop === 'settMethod'">
                <span v-if="scope.row.ifAfter && !scope.row.ifSett && !scope.row.ifChgdhx">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="scope.row.settMethod" :ref="`selectSettMethod${scope.$index}`" :disabled="showType == 3">
                    <el-option v-for="item in commonJs.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                  </el-select>
                </span>
                <span v-else-if="scope.row.settMethod === 3">套餐（{{ commonJs.settMethodeFormat(registerSettMethod) }}）</span>
                <span v-else>{{ commonJs.settMethodeFormat(scope.row.settMethod) }}</span>
              </template>
              <template v-if="header.prop === 'amouMoney'">
                <span>{{ scope.row.amouMoney }}</span>
              </template>
              <template v-if="header.prop === 'cnum'">
                <el-form-item v-if="!scope.row.ifMefee && !scope.row.ifSett" style="margin-left: 7px" :prop="`bhkchgList.${scope.$index}.cnum`" :rules="rules.cnum">
                  <el-input class="ms-input" style="width: 50px !important" v-model="scope.row.cnum" maxlength="2" clearable @input="$msValidate.positiveInteger(scope.row, 'cnum')" :disabled="showType == 3"></el-input>
                </el-form-item>
                <span v-else>{{ scope.row.cnum }}</span>
              </template>
              <template v-if="header.label === '金额'">
                <span v-if="scope.row.ifMefee">{{ new bigNumber(scope.row.amoutReceivable || 0).toFormat(2) }}</span>
                <span v-else>{{ new bigNumber(scope.row.averageReceivable || 0).times((~~scope.row.cnum || 1) - (~~scope.row.freeCnum || 0)).toFormat(2) }}</span>
              </template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </el-form>
      <div style="width: 100%; height: 24px"></div>
    </div>
    <div class="register-charge-index-sum">
      合计金额：
      <span>{{ totalAmount }}</span>
    </div>
    <!-- 收费项目编辑 -->
    <register-dialog-charge-index ref="registerDialogCharge"></register-dialog-charge-index>
  </div>
</template>

<script>
import RegisterDialogChargeIndex from '../dialog/charge/Index.vue'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import CommonJs from '@/views/medical/js/common'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
export default {
  name: 'RegisterChargeIndex',
  components: { RegisterDialogChargeIndex },
  props: {
    showType: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJs: CommonJs,
      bigNumber: BigNumber,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderEditChargeList: Tool.tableHeaderChargeList(),
      settMethods: [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER],
      planSettMethod: CodeEnum.PAY_AFTER.key,
      addSettMethod: CodeEnum.PAY_PREPAID.key,
      timeStamp: '0',
      bebhkchgList: [],
      hazardBhkitmcombiList: [],
      afterBhkchgList: [],
      bhkschList: [],
      afterBhkitmcombiList: [],
      totalAmount: '0.00',
      msForm: {
        bhkchgList: []
      },
      rules: {
        cnum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return Tool.validatorNum(rule, value, callback, this)
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      portfolioNums: [],
      tableDom: null,
      icon2: require('@/assets/ico/disable2.svg'),
      ifChgdrt: false //是否已经经过减免
    }
  },
  watch: {
    planSettMethod(newValue) {
      if (newValue === this.registerSettMethod) return
      this.$store.commit('REGISTER_EDIT_SETT_METHOD', newValue)
    },
    addSettMethod(newValue) {
      if (newValue === this.registerAddSettMethod) return
      this.$store.commit('REGISTER_EDIT_ADD_SETT_METHOD', newValue)
    },
    registerSettMethod(newValue) {
      if (this.planSettMethod === newValue) return
      this.planSettMethod = newValue
    },
    registerAddSettMethod(newValue) {
      if (this.addSettMethod === newValue) return
      this.addSettMethod = newValue
    },
    'msForm.bhkchgList': {
      handler(v) {
        if (!v.length) return (this.totalAmount = '0.00')
        // 非体检费修改数量
        const nonBhkchgList = []
        v.map(item => {
          // 体检费
          if (item.ifMefee && ~~item.freeCnum !== 0) {
            item.amoutReceivable = 0
          }
          // 非体检费
          if (!item.ifMefee) {
            const obj = {
              rid: item.rid,
              bhkschRid: item.bhkschRid || '',
              cnum: item.cnum,
              averageAgreeAmount: item.averageAgreeAmount,
              agreeAmount: new BigNumber(item.averageAgreeAmount).times((~~item.cnum || 1) - (~~item.freeCnum || 0)).toFormat(2),
              averageReceivable: item.averageReceivable,
              amoutReceivable: new BigNumber(item.averageReceivable).times((~~item.cnum || 1) - (~~item.freeCnum || 0)).toFormat(2),
              benchPrice: item.benchPrice || item.amouMoney,
              progAgreeAmount: item.progAgreeAmount || 0,
              progAgreeDiscnt: item.progAgreeDiscnt || 0,
              averageReduAmount: item.averageReduAmount,
              reduAmount: new BigNumber(item.averageReduAmount || 0).times((~~item.cnum || 1) - (~~item.freeCnum || 0)).toFormat(2),
              reduDiscnt: item.reduDiscnt || 0
            }
            nonBhkchgList.push(obj)
          }
          return item
        })
        // 获取总金额
        Tool.totalAmount(v, this)
        // 设置vuex中后加的收费项目
        CommonJs.setVuexAfterChg(this.afterVuexList, v)
        // 如果原始数据与vuex中数据相同 return
        if (CommonJs.nonBhkchgListChgSame(this, nonBhkchgList, this.$store.state.RegisterEdit.registerEditChgitm.nonMiffeList)) return
        // 设置vuex中非体检费的收费项目
        this.$store.commit('REGISTER_EDIT_CHGITM', { nonMiffeList: nonBhkchgList })
      },
      deep: true
    },
    bhkchgList: {
      handler(v) {
        this.msForm.bhkchgList = []
        v.map(item => {
          let newObj = JSON.parse(JSON.stringify(item))
          if (!item.ifMefee) {
            const obj = this.nonBhkchgList.find(e => e.rid === item.rid) || {}
            if (obj && obj.cnum < newObj.cnum) {
              obj.cnum = newObj.cnum
            }
            obj.freeCnum = item.freeCnum
            newObj = Object.assign(newObj, obj)
          }
          this.msForm.bhkchgList.push(JSON.parse(JSON.stringify(newObj)))
        })
      },
      deep: true
    },
    nonBhkchgList: {
      handler(v) {
        // 判断套餐中的非体检费收费项目数量与非体检费收费项目数量是否一致
        const flag = CommonJs.ifChangeBhkChgList(v, this.bhkchgList)
        if (flag) return
        // 处理收费项目中的套餐项目的非体检收费项目数量
        CommonJs.handlerChangeBhkChgList(v, this.msForm.bhkchgList)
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
    // 获取接口请求成功标识
    registerEditIfRequest() {
      return this.$store.state.RegisterEdit.registerEditIfRequest
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.RegisterEdit.registerEditDiff
    },
    // 获取vuex中是否已主检
    registerEditIfDgn() {
      return this.$store.state.RegisterEdit.registerEditIfDgn
    },
    // 获取vuex中是否已结算
    registerIfSett() {
      return this.$store.state.RegisterEdit.registerEditConditions.registerIfSett
    },
    // 获取vuex中是否合成通知单
    registerIfChgdhx() {
      return this.$store.state.RegisterEdit.registerEditConditions.registerIfChgdhx
    },
    // 获取vuex中是否单科录入
    registerIfExve() {
      return this.$store.state.RegisterEdit.registerEditConditions.registerIfExve
    },
    // 获取vuex中是否是否前置完成
    registerIfCollection() {
      return this.$store.state.RegisterEdit.registerEditConditions.registerIfCollection
    },
    // 获取vuex中套餐收费方式
    registerSettMethod() {
      return this.$store.state.RegisterEdit.registerEditSettMethod
    },
    // 获取vuex中套餐外收费方式
    registerAddSettMethod() {
      return this.$store.state.RegisterEdit.registerEditAddSettMethod
    },
    // vuex中获取套餐
    registerEditBhkschList() {
      return this.$store.state.RegisterEdit.registerEditBhkschList
    },
    // vuex中获取套餐中项目组合
    bhkschCombList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList
    },
    // 获取vuex中的合并后的项目组合
    duplicateList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.duplicateList
    },
    // vuex中获取套餐中的收费项目
    bhkchgLists() {
      return this.$store.state.RegisterEdit.registerEditChgitm.bhkchgList
    },
    // vuex中获取危害因素项目组合
    hazardsList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.hazardsList
    },
    equList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.equList
    },
    // vuex中获取的后加的项目组合收费项目
    afterList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.afterList
    },
    // vuex中获取复检的项目组合集合
    rhkList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.rhkList
    },
    // vuex中获取后加的收费项目
    afterVuexList() {
      return this.$store.state.RegisterEdit.registerEditChgitm.afterList
    },
    // vuex中获取非体检费的收费项目
    nonBhkchgList() {
      return this.$store.state.RegisterEdit.registerEditChgitm.nonMiffeList
    },
    // vuex中获取回显的原始数据
    originalMiffeList() {
      return this.$store.state.RegisterEdit.registerEditChgitm.originalMiffeList
    },
    bhkchgList() {
      if (this.registerEditIfRequest) return []
      return Tool.mergeBbhkchgList(this)
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderEditChargeList', () => (this.tableKey = this.$msSystem.uuid()))
    this.$nextTick(() => {
      this.tableDom = this.$refs.table && this.$refs.table.bodyWrapper
      if (!this.tableDom) return
      this.tableDom.addEventListener('scroll', this.tableScroll)
    })
  },
  methods: {
    // 监听table列表滚动事件
    tableScroll() {
      this.$nextTick(() => {
        this.msForm.bhkchgList.some((e, i) => {
          this.$refs[`selectSettMethod${i}`] && this.$refs[`selectSettMethod${i}`].length && this.$refs[`selectSettMethod${i}`][0].blur()
        })
      })
    },
    // 编辑收费项目
    chargeEdit() {
      this.$refs.registerDialogCharge.setShow(this.msForm.bhkchgList)
    },
    // 父组件调用，提交获取收费项目校验
    getBhkchgListValidate() {
      let flag = false
      this.$refs.msForm.validate(valid => {
        if (valid) {
          flag = valid
        }
      })
      return flag
    },
    // 父组件调用，获取所有收费项目bhkchgList-originalMiffeList
    getBhkchgList() {
      return Tool.submitBhkschgList(this)
    }
  },
  beforeDestroy() {
    this.msForm.bhkchgList = []
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    this.ifChgdrt = false
  }
}
</script>

<style lang="less" scoped>
.register-charge-index {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 0;
  &-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    &-radio {
      display: flex;
      align-items: center;
      // flex-wrap: wrap;
      justify-content: flex-start;
      &-left {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
      }
      &-label {
        font-weight: 500;
        color: #22548c;
        text-align: center;
      }
      &-charge {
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
        &:last-of-type {
          margin-right: 12px;
        }
      }
    }
  }
  /deep/.ms-form .el-form-item.is-error .el-form-item__error {
    min-width: 80px !important;
    text-align: left !important;
  }
  .ms-register-form {
    width: 100%;
    height: calc(100% - 29px);
  }
  &-table {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    border-bottom: 1px solid #c6cfde;
    /deep/.ms-table {
      thead tr > th {
        border-top: 1px solid #e3e7ed !important;
      }
    }
    /deep/.ms-input .el-input__inner {
      height: 20px !important;
    }
    .icon_td-Added-F {
      position: absolute;
      top: -7px;
      left: -1px;
      color: #ff984b;
    }
    /deep/.ms-select {
      width: 90px !important;
      margin-left: -4px;
      .el-input__inner {
        background: transparent !important;
        border: 0 !important;
        box-shadow: 0 0 transparent !important;
      }
    }
    /deep/.ms-table .el-table__body tr td .cell {
      padding: 0 !important;
    }
  }
  &-sum {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 27px;
    padding-right: 16px;
    font-size: 12px;
    font-weight: 500;
    line-height: 27px;
    color: #22548c;
    text-align: center;
    text-align: right;
    background: #fff;
    box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.1);
    span {
      font-size: 14px;
      color: red;
    }
  }
}
</style>

<style lang="less"></style>
