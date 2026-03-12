<template>
  <!-- 套餐收费方式 -->
  <div class="children-charge-index">
    <ms-headline title="收费项目" class="ms-headline">
      <span class="children-charge-index-icon-btn" @click="chargeEdit">
        <i class="iconfont icon_op-Edit-F"></i>
        编辑
      </span>
    </ms-headline>
    <div class="children-charge-index-table">
      <el-form class="ms-form ms-register-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
        <el-table class="ms-table" style="width: 100%" ref="table" height="100%" row-key="rid" :data="msForm.bhkchgList" border stripe :key="timeStamp">
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column prop="chgitmName" label="收费项目" min-width="280" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
              <span style="padding-left: 8px">{{ scope.row.chgitmName }}</span>
              <!-- 显示包含停用/停用标记 -->
              <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
            </template>
          </el-table-column>
          <el-table-column prop="progName" label="收费方式" width="105" header-align="center" align="center">
            <template slot-scope="scope">
              <span v-if="scope.row.ifAfter">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="scope.row.settMethod" :ref="`selectSettMethod${scope.$index}`">
                  <el-option v-for="item in commonJS.settMethods" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
                </el-select>
              </span>
              <span v-else-if="scope.row.settMethod === 3">套餐（{{ commonJS.settMethodeFormat(registrationSettMethod) }}）</span>
              <span v-else>{{ commonJS.settMethodeFormat(scope.row.settMethod) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="amouMoney" label="单价" min-width="70" align="center"></el-table-column>
          <el-table-column prop="cnum" label="数量" min-width="70" align="center">
            <template slot-scope="scope">
              <el-form-item v-if="!scope.row.ifMefee" style="margin-left: 7px" :prop="`bhkchgList.${scope.$index}.cnum`" :rules="rules.cnum">
                <el-input class="ms-input" style="width: 50px !important" v-model="scope.row.cnum" maxlength="2" clearable @input="$msValidate.positiveInteger(scope.row, 'cnum')"></el-input>
              </el-form-item>
              <span v-else>{{ scope.row.cnum }}</span>
            </template>
          </el-table-column>
          <el-table-column label="金额" min-width="60" align="center">
            <template slot-scope="scope">
              <span v-if="scope.row.ifMefee">{{ new bigNumber(scope.row.amoutReceivable || 0).toFormat(2) }}</span>
              <span v-else>{{ new bigNumber(scope.row.averageReceivable || 0).times(new bigNumber(scope.row.cnum || 0)).toFormat(2) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <div style="width: 100%; height: 24px"></div>
    </div>
    <div class="children-charge-index-sum">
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
import CommonJS from '../../../../../js/common'
import Tool from './js/tool'
export default {
  name: 'ChildrenChargeIndex',
  components: { RegisterDialogChargeIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      tool: Tool,
      bigNumber: BigNumber,
      timeStamp: '0',
      differenceType: 3,
      bebhkchgList: [],
      hazardBhkitmcombiList: [],
      afterBhkchgList: [],
      afterBhkitmcombiList: [],
      totalAmount: 0,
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
      icon2: require('@/assets/ico/disable2.svg')
    }
  },
  watch: {
    'msForm.bhkchgList': {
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
        CommonJS.setVuexAfterChg(this.afterVuexList, v)
        // 如果原始数据与vuex中数据相同 return
        if (CommonJS.nonBhkchgListChgSame(this, nonBhkchgList, this.nonBhkchgList)) return
        // 设置vuex中非体检费的收费项目
        this.$store.commit('REGISTRATION_CHGITM', { nonMiffeList: nonBhkchgList })
      },
      deep: true
    },
    bhkchgList: {
      handler(v) {
        this.msForm.bhkchgList = []
        const arr = []
        v.map(item => {
          let newObj = JSON.parse(JSON.stringify(item))
          if (!item.ifMefee) {
            const obj = this.nonBhkchgList.find(e => e.rid === item.rid) || {}
            if (obj && obj.cnum < newObj.cnum) {
              obj.cnum = newObj.cnum
            }
            obj.freeCnum = item.freeCnum
            // newObj = Object.assign(newObj, obj)
          }
          arr.push(JSON.parse(JSON.stringify(newObj)))
        })
        this.msForm.bhkchgList = [...arr]
      },
      deep: true,
      immediate: true
    },
    nonBhkchgList: {
      handler(v) {
        // 判断套餐中的非体检费收费项目数量与非体检费收费项目数量是否一致
        const flag = CommonJS.ifChangeBhkChgList(v, this.bhkchgList)
        if (flag) return
        // 处理收费项目中的套餐项目的非体检收费项目数量
        CommonJS.handlerChangeBhkChgList(v, this.msForm.bhkchgList)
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
    registrationSettMethod() {
      return this.$store.state.Registration.registrationSettMethod
    },
    // 获取vuex中的体检类型
    registerPeTypeList() {
      return this.$store.state.Registration.registerPeTypeList
    },
    // vuex中获取套餐
    registrationBhkschList() {
      return this.$store.state.Registration.registrationBhkschList
    },
    // vuex中获取的套餐中的收费项目
    bhkchgLists() {
      return this.$store.state.Registration.registrationChgitm.bhkchgList
    },
    // vuex中获取危害因素项目组合
    hazardsList() {
      return this.$store.state.Registration.registrationBhkitmcombi.hazardsList
    },
    // 获取套餐的项目组合
    bhkschCombList() {
      return this.$store.state.Registration.registrationBhkitmcombi.bhkschList
    },
    // 获取vuex中的合并后的项目组合
    duplicateList() {
      return this.$store.state.Registration.registrationBhkitmcombi.duplicateList
    },
    // vuex中获取的后加的项目组合收费项目
    afterList() {
      return this.$store.state.Registration.registrationBhkitmcombi.afterList
    },
    // vuex中获取后加的收费项目
    afterVuexList() {
      return this.$store.state.Registration.registrationChgitm.afterList
    },
    // vuex中获取非体检费的收费项目
    nonBhkchgList() {
      return this.$store.state.Registration.registrationChgitm.nonMiffeList
    },
    // vuex中获取回显的原始数据
    originalMiffeList() {
      return this.$store.state.Registration.registrationChgitm.originalMiffeList
    },
    bhkchgList() {
      return Tool.mergeBbhkchgList(this)
    }
  },
  created() {},
  mounted() {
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
          if (this.$refs[`selectSettMethod${i}`]) this.$refs[`selectSettMethod${i}`].blur()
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
    this.$nextTick(() => {
      this.tableDom && this.tableDom.removeEventListener('scroll', this.tableScroll)
    })
    // 清空数组
    this.bebhkchgList && this.bebhkchgList.splice(0, this.bebhkchgList.length)
    this.afterBhkchgList && this.afterBhkchgList.splice(0, this.afterBhkchgList.length)
    this.hazardBhkitmcombiList && this.hazardBhkitmcombiList.splice(0, this.hazardBhkitmcombiList.length)
    this.bhkschList && this.bhkschList.splice(0, this.bhkschList.length)
    this.afterBhkitmcombiList && this.afterBhkitmcombiList.splice(0, this.afterBhkitmcombiList.length)
    this.msForm.bhkchgList && this.msForm.bhkchgList.splice(0, this.msForm.bhkchgList.length)
    this.portfolioNums && this.portfolioNums.splice(0, this.portfolioNums.length)
  }
}
</script>

<style lang="less" scoped>
.children-charge-index {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  &-icon-btn {
    display: flex !important;
    align-items: center !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    color: var(--buttonTextIcon28Color) !important;
    cursor: pointer !important;
    .iconfont {
      font-size: 16px !important;
      color: #2683eb !important;
      &::before {
        margin-right: 2px !important;
      }
    }
    & + & {
      margin-left: 10px !important;
    }
  }
  .ms-headline {
    border-top: 1px solid #c6cfde;
  }
  /deep/.ms-form .el-form-item.is-error .el-form-item__error {
    min-width: 80px !important;
    text-align: left !important;
  }
  .ms-register-form {
    height: calc(100% - 28px);
  }
  &-table {
    flex: 1;
    width: 100%;
    overflow: auto;
    border-bottom: 1px solid #c6cfde;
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
