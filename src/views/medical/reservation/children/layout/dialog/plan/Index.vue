<template>
  <!-- 选择套餐 -->
  <div class="reservation-dialog-plan-index">
    <!-- ifram-dialog  -->
    <el-dialog custom-class="ms-dialog standard-dialog" title="选择套餐" top="5vh" max-width="95vw" width="900px" :visible.sync="planVisible" :close-on-click-modal="false" @open="openDialog" @closed="cancel" append-to-body v-el-drag>
      <div class="reservation-dialog-plan-index-dialog">
        <div class="reservation-dialog-plan-index-dialog-left">
          <div class="reservation-dialog-plan-index-dialog-left-tab">
            <div class="reservation-dialog-plan-index-dialog-left-tab-li" :class="{ active: tabIndex == '1' }" @click="changeTabIndex('1')">企业套餐</div>
            <div class="reservation-dialog-plan-index-dialog-left-tab-li" :class="{ active: tabIndex == '2' }" @click="changeTabIndex('2')">通用套餐</div>
          </div>
          <div class="reservation-dialog-plan-index-dialog-left-search">
            <el-input class="ms-input" v-model.trim="keyWords" placeholder="关键词检索" clearable @input="search"></el-input>
          </div>
          <div class="reservation-dialog-plan-index-dialog-left-table">
            <ms-scrollbar-y style="width: 100%;height:100%">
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
                    <span :class="['pertypename', commonJS.getPeTypeClass(scope.row.peTypeList)]">{{ commonJS.getPeTypeName(scope.row.peTypeList) }}</span>
                    <span>
                      {{ scope.row.progName }}
                      <span v-if="scope.row.workState">（{{ commonJS.workStateFormatter(scope.row.workState) }}）</span>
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
        <div class="reservation-dialog-plan-index-dialog-right">
          <div class="reservation-dialog-plan-index-dialog-right-title">已选体检套餐</div>
          <div class="reservation-dialog-plan-index-dialog-right-table" ref="tableTop">
            <el-table class="ms-table" style="width: 100%;" ref="msTable" max-height="300" row-key="rid" :key="timeStamp1" :data="checkDataList" border stripe>
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin: 30px auto !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column prop="progName" label="套餐名称" min-width="200" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span>
                    {{ scope.row.progName }}
                    <span v-if="scope.row.workState">（{{ commonJS.workStateFormatter(scope.row.workState) }}）</span>
                  </span>
                  <!-- 显示包含停用/停用标记 -->
                  <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  <i v-if="scope.row.ifIncludeNotEnableItem" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                </template>
              </el-table-column>
              <el-table-column prop="peType" label="体检类型" width="250" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span>{{ commonJS.MixPeTypeFormatter(scope.row.peTypeList, scope.row.workState) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="agreeAmount" label="协议金额" min-width="88" header-align="center" align="center"></el-table-column>
              <el-table-column label="操作" min-width="50" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="reservation-dialog-plan-index-dialog-right-title">
            <div class="reservation-dialog-plan-index-dialog-right-title-text">已选项目组合</div>
            <div class="reservation-dialog-plan-index-dialog-right-title-Tips">
              “
              <span>*</span>
              ”为必检项目
            </div>
          </div>
          <div class="reservation-dialog-plan-index-dialog-right-table reservation-dialog-plan-index-dialog-right-table1">
            <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="basicBhkitmcombiList" border stripe>
              <!-- 空状态 -->
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
              </template>
              <el-table-column prop="bhkitmcombiName" label="体检项目组合" min-width="400" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span class="red" v-if="scope.row.ifMust">*</span>
                  <span>{{ scope.row.bhkitmcombiName }}</span>
                  <!-- 显示包含停用/停用标记 -->
                  <i v-if="!scope.row.ifEnable" class="ms-table-ifEnable-icon" :style="disabled2Icon"></i>
                  <i v-if="scope.row.ifIncludeNotEnableChgitm" class="ms-table-ifEnable-icon" :style="disabledIcon"></i>
                </template>
              </el-table-column>
              <el-table-column prop="requestIp" label="体检类型" min-width="209" header-align="center" align="left">
                <template slot-scope="scope">
                  {{ commonJS.workInfoListFormatter(scope.row.workInfoList) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="planConfirm()">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'
import Tool from './js/tool'
export default {
  name: 'ReservationDialogPlanIndex',
  props: {
    ifPortfolio: {
      type: Number,
      default: 2
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJS: CommonJS,
      tool: Tool,
      codeEnum: CodeEnum,
      timeStamp: '0',
      timeStamp1: '0',
      planVisible: false,
      keyWords: '',
      tabIndex: '2',
      workInfoList: [],
      msForm: {
        crptId: '',
        peTypeList: ''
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
  watch: {},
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
    // 获取vuex中的体检类型
    reservationPeType() {
      return this.$store.state.Reservation.reservationPeType
    },
    // 获取vuex中是否转岗
    ifTransfer() {
      return this.$store.state.Reservation.reservationIfTransfer
    },
    // 获取vuex中的企业信息
    reservationPerCrpt() {
      return this.$store.state.Reservation.reservationPerCrpt
    },
    // 获取当选人群分类性别
    sex() {
      return this.$store.state.Reservation.reservationUserInfo.sex
    },
    // 项目组合去重，体检类型和在岗状态合并
    basicBhkitmcombiList() {
      const arr = []
      this.checkDataList.map(item => {
        if (item.bhksch) {
          arr.push(item.bhksch)
        } else {
          arr.push(item)
        }
      })
      return CommonJS.basicBhkitmcombiList(arr)
    }
  },
  created() {},
  mounted() {},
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
      CommonJS.searchPlanFilterValue(this.tabIndex, value, this.showDataList, this.dataList)
    },
    // 切换套餐、判断是否存在项目组合替换
    changePlan(row) {
      // 获取项目组合
      this.getBasicBhksch(row)
    },
    // 获取项目组合、收费项目明细
    getBasicBhksch(row) {
      Tool.checkedControl(this, row)
      if (row.bhksch && row.bhksch.rid) {
        Tool.handlerCheckDataList(this)
        return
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
      this.planVisible = false
      this.$emit('eventPlanChange', this.checkDataList)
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
    setShow(echoList) {
      this.planVisible = true
      this.echoList = echoList
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {
    // 清空数组
    this.workInfoList && this.workInfoList.splice(0, this.workInfoList.length)
    this.dataList && this.dataList.splice(0, this.dataList.length)
    this.showDataList && this.showDataList.splice(0, this.showDataList.length)
    this.checkDataList && this.checkDataList.splice(0, this.checkDataList.length)
    this.echoList && this.echoList.splice(0, this.echoList.length)
  }
}
</script>

<style lang="less" scoped>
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
/deep/.el-dialog.ifram-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  margin-top: 0 !important;
  transform: translate(-50%, -50%) !important;
  -webkit-app-region: no-drag !important;
}
.reservation-dialog-plan-index {
  &-dialog {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    height: 100%;
    background: #f2f7f9;
    &-left {
      width: 280px;
      height: 100%;
      &-tab {
        display: flex;
        align-items: center;
        cursor: pointer;
        border: 1px solid #c6cfde;
        border-top: none;
        border-right: 0;
        &-li {
          width: 140px;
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
        background: #f2f7f9;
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
          background: #f2f7f9 !important;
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
        font-size: 12px;
        font-weight: 500;
        line-height: 12px;
        color: #3953b3;
        text-align: left;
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
            border-top: 1px solid #c6cfde !important;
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
