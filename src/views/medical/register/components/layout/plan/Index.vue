<template>
  <!-- 方案和项目组合 -->
  <div class="register-plan-index">
    <div class="register-plan-index-top">
      <div class="register-plan-index-top-input">
        <el-input class="ms-input" :value="planInfo || ''" placeholder="已选方案" readonly />
      </div>
      <el-button class="ms-button ms-button-text-icon-28 ms-button-special-28" :disabled="differenceType === 2 || differenceType === 3 || registerIfSett || registerIfChgdhx || registerIfExve || registerIfCollection || ifChgdrt" @click="showPackage">套餐</el-button>
      <el-button class="ms-button ms-button-text-icon-28 ms-button-special-28" :disabled="!bhkschList.length || (bhkschList.length && !registerPackage && differenceType !== 2 && differenceType !== 3) || differenceType === 2 || differenceType === 3 || registerIfSett || registerIfChgdhx || registerIfExve || registerIfCollection || ifChgdrt" @click="updatePackage">更新</el-button>
      <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Replace-F" @click="portfolioReplacement" :disabled="!bhkschList.length || differenceType === 2 || differenceType === 3 || registerIfExve || registerIfCollection || ifChgdrt">
        替换
      </el-button>
      <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-edit" @click="portfolioEdit" :disabled="registerIfExve || registerIfDgn || ifChgdrt">编辑</el-button>
    </div>
    <div class="register-plan-index-table">
      <el-table class="ms-table" style="width: 100%" ref="table" height="100%" row-key="bhkitmcombiCode" :data="bhkitmcombiList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderPlanList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :cell-style="getCellStyle">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderPlanList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
          <template slot-scope="scope">
            <template v-if="header.prop === 'bhkitmcombiName'">
              <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter && !scope.row.ifEqu"></i>
              <span class="red" v-if="scope.row.ifMust">*</span>
              <span>{{ scope.row.bhkitmcombiName }}</span>
              <!-- 显示停用标记 -->
              <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
              <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
            </template>
            <template v-if="header.prop === 'settMethod'">
              <el-select v-if="scope.row.settMethod !== 3 && !scope.row.ifSett && !scope.row.ifChgdhx && !scope.row.ifExve && !scope.row.ifCollection" class="ms-select" popper-class="ms-select-popper" style="width: 90px !important" :ref="`selectSettMethod${scope.$index}`" placeholder="请选择" v-model="scope.row.settMethod">
                <el-option v-for="(item, idx) in commonJS.settMethods" :key="idx" :label="item.value" :value="item.key">{{ item.value }}</el-option>
              </el-select>
              <span v-else-if="scope.row.settMethod !== 3 && (scope.row.ifSett || scope.row.ifChgdhx || scope.row.ifExve || scope.row.ifCollection)">{{ commonJS.settMethodeFormat(scope.row.settMethod) }}</span>
              <span v-else>套餐（{{ commonJS.settMethodeFormat(registerSettMethod) }}）</span>
            </template>
            <template v-if="header.prop === 'peType'">
              {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderPlanList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <!-- 套餐选择 -->
    <register-dialog-plan-index ref="registerDialogPlan" @eventPlanChange="eventPlanChange"></register-dialog-plan-index>
    <!-- 项目组合替换 -->
    <register-dialog-replace-index ref="registerDialogRepalce"></register-dialog-replace-index>
    <!-- 项目组合编辑 -->
    <register-dialog-comb-index ref="registerDialogComb"></register-dialog-comb-index>
  </div>
</template>

<script>
import RegisterDialogPlanIndex from '../dialog/plan/Index.vue'
import RegisterDialogReplaceIndex from '../dialog/replace/Index.vue'
import RegisterDialogCombIndex from '../dialog/comb/Index.vue'
// import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common.js'
import Tool from './js/tool'
import ToolsR from '../../../js/tool.js'
export default {
  name: 'RegisterPlanIndex',
  components: {
    RegisterDialogPlanIndex,
    RegisterDialogReplaceIndex,
    RegisterDialogCombIndex
  },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJs,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderPlanList: Tool.tableHeaderPlanList(),
      planSelectList: [],
      bhkschList: [],
      hazardBhkList: [],
      planBhkitmcombiList: [],
      planBhkchgList: [],
      afterBhkitmcombiList: [],
      hazardBhkitmcombiList: [],
      replaceBhkitmcombiList: [],
      workInfoList: [],
      hazardList: [],
      ifAppoRhk: {
        ifAppo: true
      },
      msForm: {
        sex: null,
        crptId: null,
        peTypeList: null
      },
      flag: false,
      index: 1,
      tableDom: null,
      bhkitmcombiList: [],
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg'),
      ifChgdrt: false //是否减免
    }
  },
  watch: {
    // 监听套餐原始数据
    bhkschList: {
      handler(newVlue, oldValue) {
        // 清除原始套餐数据planSelectList
        this.removePlanSelectList()
        // 如果原始数据与vuex中的数据相同，则return
        if (Tool.packageSame(this)) return
        // 赋值vuex中的套餐
        this.$store.commit('REGISTER_BHKSCH_LIST', newVlue)
        // 赋值vuex中的套餐中的项目组合
        this.$store.commit('REGISTER_BHKITMCOMBI', {
          bhkschList: this.planBhkitmcombiList
        })
        // 赋值vuex中的套餐中的收费项目
        this.$store.commit('REGISTER_CHGITM', { bhkchgList: this.planBhkchgList })
        // 恢复vuex中的套餐中的项目组合的是否被替换为false-清除vuex中的替换的项目组合
        CommonJs.restoreBhkschList(this, this.$store.state.Register.registerBhkitmcombi.bhkschList, this.$store.state.Register.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI')
        // 套餐改变之前是否存在职业或放射套餐-是
        if (CommonJs.ifPeBhkSchList(oldValue)) {
          // 清除在岗状态、危害因素、危害因素项目组合
          ToolsR.clearHazardsInfo(this)
        }
        // 套餐改变之后是否存在职业或放射套餐-是
        if (CommonJs.ifPeBhkSchList(newVlue)) {
          // 清除在岗状态、危害因素、危害因素项目组合
          ToolsR.clearHazardsInfo(this)
          // 在岗状态，危害因素赋值
          Tool.setHazardsInfo(this)
        }
        // 清除vuex中的后加的项目组合与套餐中的重复的项目组合
        CommonJs.removeBhkAfterList(this, this.bhkschLists, this.afterList, 'REGISTER_BHKITMCOMBI')
        // 清除vuex中的后加的与套餐中的项目组合重复的项目组合、收费项目
        CommonJs.removechgAfterList(this, this.$store.state.Register.registerChgitm.bhkchgList, this.$store.state.Register.registerChgitm.afterList, 'REGISTER_CHGITM')
        // 清除vuex中的原套餐中的费体检收费项目
        const nonMiffeList = this.$store.state.Register.registerChgitm.nonMiffeList
        CommonJs.removeChgNonMiffList(this, newVlue, nonMiffeList, 'REGISTER_CHGITM')
      },
      deep: true
    },
    // 监听vuex中的套餐（rid、套餐名称、体检类型、在岗状态、性别）
    registerBhkschList: {
      handler(v) {
        // 如果原始数据与vuex中的数据相同，则return
        if (Tool.packageSame(this)) return
        // 赋值vuex中的转岗后危害因素集合给原始数据
        this.bhkschList = [...v]
      },
      deep: true
    },
    bhkitmcombiList: {
      handler(v) {
        if (Tool.portfolioSame(this)) return
        // 设置vuex中危害因素、编辑、复检
        Tool.setVuexBhkcombiList(this)
      },
      deep: true
    },
    // 监听项目组合（非套餐项目组合除外）收费项目的变化
    basicBhkitmcombiList: {
      handler(v) {
        if (Tool.portfolioSame(this)) return
        this.bhkitmcombiList = JSON.parse(JSON.stringify(v))
        if (!v.length)
          // 清除vuex中后加的收费项目
          CommonJs.clearVuexAfterChgList(this, this.$store.state.Register.registerBhkitmcombi.duplicateList, 'REGISTER_CHGITM')
      },
      deep: true
    },
    // 套餐外收费项目修改
    registerAddSettMethod(newValue) {
      // 设置项目组合收费项目
      CommonJs.setMetthodsCombList(this, newValue, this.afterList, 'afterList', 'REGISTER_BHKITMCOMBI')
      CommonJs.setMetthodsCombList(this, newValue, this.hazardsList, 'hazardsList', 'REGISTER_BHKITMCOMBI')
      CommonJs.setMetthodsCombList(this, newValue, this.rhkList, 'rhkList', 'REGISTER_BHKITMCOMBI')
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    getCellStyle() {
      return ({ column }) => {
        // 针对safari表格width与showOverflowTooltip兼容
        const tempWidth = column.realWidth || column.width
        if (column.showOverflowTooltip) {
          return {
            minWidth: tempWidth + 'px !important',
            maxWidth: tempWidth + 'px !important',
            overflow: 'hidden'
          }
        }
        return {}
      }
    },
    disabledIcon() {
      return `background: url(${this.icon1}) 100% no-repeat;`
    },
    disabled2Icon() {
      return `background: url(${this.icon2}) 100% no-repeat;;`
    },
    // 获取vuex中套餐收费方式
    registerSettMethod() {
      return this.$store.state.Register.registerSettMethod
    },
    // 获取vuex中套餐外收费方式
    registerAddSettMethod() {
      return this.$store.state.Register.registerAddSettMethod
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.Register.registerDiff
    },
    // 获取vuex中微信扫码登记套餐
    wxScancodeBhksch() {
      return this.$store.state.Register.registerWxScanCodeBhksch
    },
    // 获取vuex中的性别
    registerSex() {
      return this.$store.state.Register.registerUserInfo.sex
    },
    // 详情中是否有套餐
    registerPackage() {
      return this.$store.state.Register.registerPackage
    },
    // 获取vuex中是否已主检
    registerIfDgn() {
      return this.$store.state.Register.registerIfDgn
    },
    // 获取vuex中是否已结算
    registerIfSett() {
      return this.$store.state.Register.registerConditions.registerIfSett
    },
    // 获取vuex中是否合成通知单
    registerIfChgdhx() {
      return this.$store.state.Register.registerConditions.registerIfChgdhx
    },
    // 获取vuex中是否单科录入
    registerIfExve() {
      return this.$store.state.Register.registerConditions.registerIfExve
    },
    // 获取vuex中是否是否前置完成
    registerIfCollection() {
      return this.$store.state.Register.registerConditions.registerIfCollection
    },
    // 获取vuex中的体检类型
    peTypeList() {
      return this.$store.state.Register.registerPeTypeList
    },
    // 获取vuex中的在岗状态
    registerWorkState() {
      return this.$store.state.Register.registerUserInfo.workState
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Register.registerIfTransfer
    },
    // 获取vuex中的性别
    registerSex() {
      return this.$store.state.Register.registerUserInfo.sex
    },
    // 获取vuex中的套餐
    registerBhkschList() {
      return this.$store.state.Register.registerBhkschList
    },
    // 套餐名称拼接
    planInfo() {
      return this.bhkschList.length && this.bhkschList.map(e => e.progName).join('、')
    },
    // 套餐中的项目组合集合
    bhkschLists() {
      return this.$store.state.Register.registerBhkitmcombi.bhkschList
    },
    // vuex中获取套餐中的收费项目
    bhkchgLists() {
      return this.$store.state.Register.registerChgitm.bhkchgList
    },
    // 替换的项目组合集合
    replaceList() {
      return this.$store.state.Register.registerBhkitmcombi.replaceList
    },
    // 套餐中替换的等价项目组合
    equList() {
      return this.$store.state.Register.registerBhkitmcombi.equList
    },
    // 危害因素中的项目组合集合
    hazardsList() {
      return this.$store.state.Register.registerBhkitmcombi.hazardsList
    },
    // 复检的项目组合集合
    rhkList() {
      return this.$store.state.Register.registerBhkitmcombi.rhkList
    },
    // 后加的项目组合集合
    afterList() {
      return this.$store.state.Register.registerBhkitmcombi.afterList
    },
    // 获取项目组合
    basicBhkitmcombiList() {
      // 套餐中的项目组合被替换的（ifBeReplaced）,被同类型的优先级高的等价项目组合替换（ifBeEqu）的不显示 .filter(item => !item.ifBeEqu)
      const newBhkSchList = this.bhkschLists.filter(item => !item.ifBeReplaced).filter(item => !item.ifSchDel)
      const arr = [...this.afterList, ...newBhkSchList, ...this.replaceList, ...this.equList, ...this.hazardsList, ...this.rhkList]
      // 去重之后的业务项目组合集合
      const newArr = arr.sort(CommonJs.dichotomySort('num'))
      const duplicateList = CommonJs.unique(newArr)
      let editDuplicateList = []
      if (!this.ifTransfer) {
        // 在岗状态发生变化
        editDuplicateList = CommonJs.editBasicBhkitmCombi(this.registerWorkState, duplicateList || [])
      }
      this.$store.commit('REGISTER_BHKITMCOMBI', { duplicateList: !this.ifTransfer ? editDuplicateList : duplicateList || [] })
      return !this.ifTransfer ? editDuplicateList : duplicateList
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderPlanList', () => (this.tableKey = this.$msSystem.uuid()))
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
        this.bhkitmcombiList.some((e, i) => {
          this.$refs[`selectSettMethod${i}`] && this.$refs[`selectSettMethod${i}`].length && this.$refs[`selectSettMethod${i}`][0].blur()
        })
      })
    },
    // 显示套餐选择弹框,获取
    showPackage() {
      this.msForm.peTypeList = this.peTypeList.join(',')
      this.msForm.sex = this.registerSex
      this.$refs.registerDialogPlan.setShow()
      this.$refs.registerDialogPlan.setEchoList(this.msForm, this.planSelectList, this.ifTransfer)
    },
    // 更新套餐
    updatePackage() {
      this.$emit('updatePackage')
    },
    // 项目组合替换
    portfolioReplacement() {
      this.index = 1
      this.$emit('eventComb')
    },
    // 项目组合编辑
    portfolioEdit() {
      this.index = 2
      this.$emit('eventComb')
    },
    // 清除套餐原始数据
    removePlanSelectList() {
      if (!this.bhkschList.length) return (this.planSelectList = [])
      const arr = []
      this.bhkschList.map(item => {
        const index = this.planSelectList.findIndex(val => val.rid === item.rid)
        if (index !== -1) {
          arr.push(this.planSelectList[index])
        }
      })
      this.planSelectList = [...arr]
    },
    // 获取已选择的套餐项目组合
    eventPlanChange(flag) {
      const obj = this.$refs.registerDialogPlan.getPackagePlanList()
      this.planSelectList = [...obj.planSelectList]
      // 套餐（rid、套餐名称、体检类型、在岗状态、性别）
      this.bhkschList = []
      // 套餐项目组合（不去重）
      this.planBhkitmcombiList = []
      // 套餐收费项目（不去重）
      this.planBhkchgList = []
      // 赋值
      Tool.getPackageData(this, obj.planSelectList || [], flag)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 父组件调用，给perCrpt赋值
    setPerCrpt(rid) {
      this.msForm.crptId = rid
    },
    // 父组件调用，获取workInfoList
    setWorkInfoList(workInfoList) {
      this.workInfoList = workInfoList
      if (this.index === 2) {
        // 项目组合编辑
        this.$refs.registerDialogComb.setShow(this.registerSex, workInfoList)
      } else if (this.index === 1) {
        // 项目组合替换
        this.$refs.registerDialogRepalce.setShow(workInfoList)
        this.$refs.registerDialogRepalce.setPreList(this.bhkschLists, this.basicBhkitmcombiList, this.registerSex)
      }
    },
    // 父组件调用，预约、复检、今日登记套餐原始数据回显
    setData(bhkschList) {
      this.planSelectList = bhkschList
    },

    // 父组件调用，判断是否有对应的体检类型的信息要清除
    getIfClearPeTypeInfo(peType, mutexPeTypeList, ifTransfer) {
      const commonWorkState = [CodeEnum.WORK_BEFORE.key, CodeEnum.WORK_DURING.key, CodeEnum.WORK_LEAVE.key]
      let flag = false
      // 套餐
      if (this.planSelectList.length) {
        for (let i = 0, len = this.planSelectList.length; i < len; i++) {
          if (mutexPeTypeList.some(value => this.planSelectList[i].peTypeList.includes(value))) {
            flag = true
            break
          }
          // 同时存在职业&放射 判断套餐中的职业|放射套餐是否存在非共同的岗状态
          if ((peType === CodeEnum.PE_PROFESSIONAL.key && this.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) || (peType === CodeEnum.PE_RADIATION.key && this.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1)) {
            if ((this.planSelectList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || this.planSelectList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) && !commonWorkState.includes(this.planSelectList[i].workState)) {
              flag = true
              break
            }
          }
        }
      }
      // 外加的项目组合
      flag = Tool.ifRemoveBhkList(flag, mutexPeTypeList, this.afterList)
      // 危害因素-项目组合
      flag = Tool.ifRemoveBhkList(flag, mutexPeTypeList, this.hazardsList)
      return flag
    },
    // 父组件调用，判断项目组合必选验证
    getBhkitmcombiValidate(workInfoList) {
      this.flag = false
      if (!this.basicBhkitmcombiList.length) {
        this.$msSystem.message(`至少选择一个项目组合`, 'error')
        this.flag = true
      }
      if (!this.flag) {
        // 根据体检类型，xx体检请至少选择1个项目组合
        Tool.BhkitmcombiValidate(this, workInfoList)
      }
      return this.flag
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
.register-plan-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  &-top {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding: 9px 12px;
    box-shadow: 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
    &-input {
      width: 100% !important;
      margin-right: 4px;
      /deep/.ms-input {
        width: 100% !important;
      }
    }
    .ms-button-special-28 {
      & > :first-child {
        color: var(--buttonTextIcon28Color) !important;
      }
      &.is-disabled > :first-child {
        background: #fefeff !important;
        border-color: #d4dbe5 !important;
        box-shadow: none !important;
      }
    }
    /deep/.ms-button + .ms-button {
      margin-left: 6px !important;
    }
  }
  &-table {
    flex: 1;
    width: 100%;
    overflow: auto;
    border-bottom: 1px solid #c6cfde;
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
      .el-table__body tr td .cell {
        padding: 0 0 0 8px !important;
      }
    }
    .icon_td-Added-F {
      position: absolute;
      top: -7px;
      left: -1px;
      color: #ff984b;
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
}
</style>

<style lang="less"></style>
