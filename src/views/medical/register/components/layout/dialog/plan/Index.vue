<template>
  <!-- 选择套餐 -->
  <div class="register-dialog-plan-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="选择套餐" width="960px" :visible.sync="planVisible" :close-on-click-modal="false" @open="openDialog" @closed="cancel" top="5vh" v-el-drag>
      <div class="register-dialog-plan-index-dialog">
        <Shu ref="msDragHorizontalRef" :innerMinWidth="280" :innerMaxWidth="420" widthKey="packageWidthKey">
          <div class="register-dialog-plan-index-dialog-left">
            <div class="register-dialog-plan-index-dialog-left-tab">
              <div class="register-dialog-plan-index-dialog-left-tab-li" :class="{ active: tabIndex == '1' }" @click="changeTabIndex('1')">企业套餐</div>
              <div class="register-dialog-plan-index-dialog-left-tab-li" :class="{ active: tabIndex == '2' }" @click="changeTabIndex('2')">通用套餐</div>
            </div>
            <div class="register-dialog-plan-index-dialog-left-search">
              <el-input class="ms-input" v-model.trim="keyWords" placeholder="关键词检索" clearable @input="search"></el-input>
            </div>
            <div class="register-dialog-plan-index-dialog-left-table">
              <ms-scrollbar-y style="width: 100%; height:100%">
                <el-table class="ms-table" style="width: 100%;" :key="timeStamp" row-key="rid" :data="showDataList" border stripe :show-header="false">
                  <!-- 空状态 -->
                  <template slot="empty">
                    <empty-index style="margin-top: 50px !important;" v-if="true" :type="1"></empty-index>
                  </template>
                  <el-table-column prop="rid" width="54" align="center">
                    <template slot-scope="scope">
                      <el-checkbox v-model="scope.row.checked" @click.native.prevent="changePlan(scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                  <el-table-column prop="progName" min-width="100" align="left">
                    <template slot-scope="scope">
                      <span :class="['pertypename', commonJs.getPeTypeClass(scope.row.peTypeList)]">{{ commonJs.getPeTypeName(scope.row.peTypeList) }}</span>
                      <span>
                        {{ scope.row.progName }}
                        <span v-if="scope.row.workState">（{{ commonJs.workStateFormatter(scope.row.workState) }}）</span>
                      </span>
                      <!-- 显示包含停用/停用标记 -->
                      <i v-if="!scope.row.ifEnable" class="ms-table-disabled-icon" :style="disabled2Icon"></i>
                      <i v-if="scope.row.ifIncludeNotEnableItem" class="ms-table-disabled-icon" :style="disabledIcon"></i>
                    </template>
                  </el-table-column>
                </el-table>
              </ms-scrollbar-y>
            </div>
          </div>
        </Shu>
        <div class="register-dialog-plan-index-dialog-right">
          <div class="register-dialog-plan-index-dialog-right-title">
            <div class="register-dialog-plan-index-dialog-right-title-text">已选体检套餐</div>
          </div>
          <div class="register-dialog-plan-index-dialog-right-table" ref="tableTop">
            <!-- :key="timeStamp1" -->
            <el-table class="ms-table" style="width: 100%;" ref="msTable" max-height="300" row-key="rid" :data="checkDataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderDiaPlanList1, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin: 30px auto !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderDiaPlanList1" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'progName'">
                    <span>
                      {{ scope.row.progName }}
                      <span v-if="scope.row.workState">（{{ commonJs.workStateFormatter(scope.row.workState) }}）</span>
                    </span>
                    <!-- 显示包含停用/停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableItem" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                  <template v-if="header.prop === 'peType'">
                    <span>{{ commonJs.MixPeTypeFormatter(scope.row.peTypeList, scope.row.workState) }}</span>
                  </template>
                  <template v-if="header.prop === 'agreeAmount'">
                    <span>{{ scope.row.agreeAmount }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="60" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderDiaPlanList1, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort>
          </div>
          <div class="register-dialog-plan-index-dialog-right-title">
            <div class="register-dialog-plan-index-dialog-right-title-text">已选项目组合</div>
            <div class="register-dialog-plan-index-dialog-right-title-Tips">
              “
              <span>*</span>
              ”为必检项目
            </div>
          </div>
          <div class="register-dialog-plan-index-dialog-right-table register-dialog-plan-index-dialog-right-table1">
            <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="basicBhkitmcombiList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef2], tableHeaderDiaPlanList2, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef2] && $refs[tableSortRef2].eventShowTh(event)">
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderDiaPlanList2" :key="tableKey2 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'bhkitmcombiName'">
                    <span class="red" v-if="scope.row.ifMust">*</span>
                    <span>{{ scope.row.bhkitmcombiName }}</span>
                    <!-- 显示停用标记 -->
                    <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                    <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                  </template>
                  <template v-if="header.prop === 'peType'">
                    {{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef2" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef2], tableHeaderDiaPlanList2, () => (tableKey2 = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="planConfirm()">确认</el-button>
      </span>
    </el-dialog>
    <!-- 收费项目变更确认 二次确认弹框 -->
    <!-- <check-charge-index ref="checkChargeRef" @confirm="confirmCheck" @cancel="confirmNoCheck"></check-charge-index> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import Tool from './js/tool'
import ToolsR from '@/views/medical/register/js/tool.js'
import CheckChargeIndex from '../checkCharge/Index'
import Shu from '@/views/inspection/welfare/components/Shu.vue'

export default {
  name: 'RegisterDialogPlanIndex',
  props: {},
  components: { CheckChargeIndex, Shu },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      tool: Tool,
      toolsR: ToolsR,
      codeEnum: CodeEnum,
      commonJs: CommonJs,
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      tableSortRef2: 'tableSort_' + this.$msSystem.uuid(),
      tableKey2: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderDiaPlanList1: Tool.tableHeaderDiaPlanList1(),
      tableHeaderDiaPlanList2: Tool.tableHeaderDiaPlanList2(),
      timeStamp: '0',
      timeStamp1: '0',
      planVisible: false,
      keyWords: '',
      tabIndex: '2',
      workInfoList: [],
      ifTransfer: false,
      msForm: {
        crptId: null,
        peTypeList: null,
        sex: null
      },
      dataList: [],
      showDataList: [],
      checkDataList: [],
      echoList: [],
      icon1: require('@/assets/ico/disable.svg'),
      icon2: require('@/assets/ico/disable2.svg'),
      peTypeList: [CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE]
    }
  },
  watch: {
    checkDataList: {
      handler(v) {
        if (!v.length) return
        // 设置套餐付费方式
        const settMethod = Tool.planDefaultSettMethod(v)
        if (settMethod === this.registerSettMethod) return
        this.$store.commit('REGISTER_SETT_METHOD', settMethod)
      },
      deep: true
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
      return this.$store.state.Register.registerSettMethod
    },
    // 套餐中的项目组合集合
    bhkschLists() {
      return this.$store.state.Register.registerBhkitmcombi.bhkschList
    },
    // vuex中获取套餐中的收费项目
    bhkchgLists() {
      return this.$store.state.Register.registerChgitm.bhkchgList
    },
    // 从vuex中获取替换项目组合
    replaceList() {
      return this.$store.state.Register.registerBhkitmcombi.replaceList
    },
    // 项目组合去重，体检类型和在岗状态合并
    basicBhkitmcombiList() {
      const arr = []
      this.checkDataList.map(item => {
        arr.push(item.bhksch)
      })
      const newArr = arr.sort(CommonJs.dichotomySort('num'))
      return ToolsR.basicBhkitmcombiList(JSON.parse(JSON.stringify(newArr)))
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderDiaPlanList1', () => (this.tableKey1 = this.$msSystem.uuid()))
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef2, 'tableHeaderDiaPlanList2', () => (this.tableKey2 = this.$msSystem.uuid()))
  },
  methods: {
    // 弹框打开后的回调
    openDialog() {
      Tool.crptAndCurrencyBhkSchList(this)
    },
    // 切换套餐
    changeTabIndex(index) {
      this.tabIndex = index
      this.timeStamp = new Date().valueOf()
      Tool.tabShowDataList(this, this.dataList)
    },
    // 搜索项目组合
    search(value) {
      if (value.trim() === '' || value === null || value === undefined) {
        return Tool.tabShowDataList(this, this.dataList)
      }
      CommonJs.searchPlanFilterValue(this.tabIndex, value, this.showDataList, this.dataList)
    },
    // 切换套餐、判断是否存在项目组合替换
    changePlan(row) {
      if (this.replaceList.length) {
        this.$msSystem
          .windowTop()
          .vm.$msgbox({ customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', title: '信息提示', message: `存在替换项目组合，将会撤销替换情况`, confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            // 获取项目组合
            this.getBasicBhksch(row)
            // 清除替换项目组合
            CommonJs.restoreBhkschList(this, this.$store.state.Register.registerBhkitmcombi.bhkschList, this.$store.state.Register.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI')
          })
          .catch(() => {})
      } else {
        // 获取项目组合
        this.getBasicBhksch(row)
      }
    },
    // 获取项目组合、收费项目明细
    getBasicBhksch(row) {
      Tool.checkedControl(this, row)
      if (row.bhksch && row.bhksch.rid) {
        Tool.handlerCheckDataList(this)
      }
      Tool.basicBhksch(this, row.rid)
    },
    // 删除选中的套餐
    deleteFul(row) {
      const index = this.dataList.findIndex(item => item.rid === row.rid)
      this.dataList[index].checked = false
      this.checkDataList = this.checkDataList.filter(item => item.rid !== row.rid)
      Tool.handlerCheckDataList(this)
    },
    // 弹框确认
    planConfirm() {
      const obj = this.checkDataList.find(item => item.ifIncludeNotEnableItem)
      if (obj) return this.$msSystem.message(`选择的套餐中包含停用项目、停用收费项目，不能添加`, 'error')
      // const duplicateList = this.$store.state.Register.registerBhkitmcombi.duplicateList || []
      // if (!this.checkDataList.length || !duplicateList.length) {
      this.$emit('eventPlanChange', true)
      this.planVisible = false
      //   return
      // }
      // 判断是否有项目组合
      // return this.$refs.checkChargeRef.setShow()
    },
    // 确认变更收费信息
    confirmCheck() {
      this.$emit('eventPlanChange', true)
      this.planVisible = false
    },
    // 取消收费信息变更
    confirmNoCheck() {
      this.$emit('eventPlanChange', false)
      this.planVisible = false
    },
    // 取消选择
    cancel() {
      this.checkDataList.map(item => {
        item.checked = false
      })
      this.keyWords = ''
      Tool.handlerCheckDataList(this)
      this.timeStamp = new Date().valueOf()
      this.timeStamp1 = new Date().valueOf()
      this.planVisible = false
    },
    // 父组件调用，显示弹框,
    setShow() {
      this.planVisible = true
    },
    // 父组件调用，给msForm，checkList赋值
    setEchoList(data, planSelectList, ifTransfer) {
      this.ifTransfer = ifTransfer
      this.msFrom = Object.assign(this.msForm, data)
      if (!this.msForm.sex) {
        this.msForm.sex = null
      }
      this.echoList = planSelectList
    },
    // 父组件调用，获取已选的套餐、项目组合、收费方式
    getPackagePlanList() {
      // 判断套餐和原始套餐比较是否有变化
      CommonJs.packageUpdateSame(this, this.checkDataList, this.bhkschLists, this.bhkchgLists)
      const obj = {
        planSelectList: this.checkDataList
        // settMethod: this.settMethod
      }
      return obj
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-dialog-plan-index {
  .pertypename {
    padding: 1px 4px;
    color: #fff;
    // background: rgb(38, 131, 235) !important;
    &.color1 {
      background: #28d4b4 !important;
    }
    &.color2 {
      background: #964ce0 !important;
    }
    &.color3 {
      background: #f7687b !important;
    }
    &.color4 {
      background: #ffc53d !important;
    }
    &.color5 {
      background: #6494ec !important;
    }
    &.color6 {
      background: #6494ec !important;
    }
    &.color7 {
      background: #ff6d04 !important;
    }
  }
  &-dialog {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    height: 100%;
    // background: #f2f7f9;
    &-left {
      // width: 280px;
      width: 100%;
      height: 100%;
      &-tab {
        display: flex;
        align-items: center;
        cursor: pointer;
        border: 1px solid #c6cfde;
        border-right: 0;
        &-li {
          // width: 140px;
          width: 50%;
          height: 30px;
          font-size: 12px;
          line-height: 30px;
          text-align: center;
          background: #eef2f7;
          &:first-child {
            border-right: 1px solid #c6cfde;
          }
        }
        .active {
          font-weight: 600;
          color: #3953b3;
          background: linear-gradient(180deg, #fff, #f2f7f9);
        }
      }
      &-search {
        padding: 8px 12px;
        // background: #f2f7f9;
        border: 1px solid #c6cfde;
        border-top: 0;
        border-right: 0;
        .ms-input {
          width: 100% !important;
        }
      }
      &-table {
        height: calc(100% - 78px) !important;
        /deep/.ms-table {
          thead tr > th {
            border-top: 1px solid #e3e7ed !important;
          }
        }
      }
    }
    &-right {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-left: 1px solid #c6cfde;
      &-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 30px;
        padding: 0 12px;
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
      &-table {
        .red {
          position: absolute;
          margin: 2px 0 0 -9px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 400;
          color: #f00;
        }
        /deep/.ms-table {
          thead tr > th {
            border-top: 1px solid #e3e7ed !important;
          }
          &::before {
            height: 1px !important;
            background-color: #e3e7ed;
          }
        }
      }
      &-table1 {
        flex: 1;
        overflow: auto;
      }
    }
  }
}
</style>

<style lang="less"></style>
