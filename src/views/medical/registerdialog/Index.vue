<template>
  <div class="medical-edit-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="预约登记" top="5vh" :visible.sync="editVisible" width="80%" v-if="refresh" @close="modelClose" :close-on-click-modal="false" v-el-drag-dialog>
      <div class="medical-edit-index-top" style="padding:10px">
        <register-pe-index ref="registerPeIndex" @eventPeTypeList="eventPeTypeList" @eventClearRelatedTypeInfo="eventClearRelatedTypeInfo"></register-pe-index>
      </div>
      <div class="medical-edit-index-content">
        <!-- 左侧信息 -->
        <div class="medical-edit-index-content-left">
          <ms-headline title="人员信息 " class="ms-headline"></ms-headline>
          <ms-scrollbar-y ref="msScrollbarY" style="width: 100%; height: 100%">
            <!-- 人员信息 -->
            <register-user-index ref="registerUserIndex" @eventChangePerCrptRid="eventChangePerCrptRid" @validateMsForm="validateMsForm">
              <!-- 转岗信息 -->
              <register-transfer-index ref="RegisterTransferIndex" @validateMsForm="validateMsForm"></register-transfer-index>
            </register-user-index>
          </ms-scrollbar-y>
        </div>
        <div class="medical-edit-index-content-right">
          <ms-drag-vertical class="ms-drag-vertical" :innerHeight="360" :innerMinHeight="200" :innerMaxHeight="420">
            <!-- 套餐、项目组合 -->
            <register-plan-index ref="registerPlan" @eventComb="eventWorkInfoList" @updatePackage="updatePackage"></register-plan-index>
          </ms-drag-vertical>
          <!-- 收费项目 -->
          <register-charge-index ref="registerCharge"></register-charge-index>
        </div>
      </div>
      <!-- 取消、确认 -->
      <div class="medical-edit-index-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="modelClose()">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJs from '@/views/medical/js/common.js'
import Tool from './js/tool'
import RegisterUserIndex from '@/views/medical/registerdialog/components/layout/user/Index.vue'
import RegisterTransferIndex from '@/views/medical/registerdialog/components/layout/transfer/Index.vue'
import RegisterPeIndex from '@/views/medical/registerdialog/components/system/pe/Index.vue'
import RegisterPlanIndex from '@/views/medical/registerdialog/components/layout/plan/Index.vue'
import RegisterChargeIndex from '@/views/medical/registerdialog/components/layout/charge/Index.vue'

export default {
  name: 'MedicalReservationIndex',
  components: { RegisterPeIndex, RegisterUserIndex, RegisterTransferIndex, RegisterPlanIndex, RegisterChargeIndex },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      uid: '',
      row: null,
      type: '',
      editVisible: false,
      refresh: false,
      barcodeVisible: false,
      newBarCode: false,
      that: this,
      checkList: [],
      printCode: null,
      peType: '',
      mutexPeTypeList: [],
      workInfoList: [],
      medicalInfo: {}
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-submit.svg')}) center center no-repeat`
    },
    searchIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-search.svg')}) center center no-repeat`
    },

    // 获取vuex中的体检类型
    PeTypeList() {
      return this.$store.state.RegisterDialog.registerPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.RegisterDialog.registerIfTransfer
    },
    // 获取vuex中套餐信息
    bhkschList() {
      return this.$store.state.RegisterDialog.registerBhkschList
    },
    // 获取vuex中项目组合信息
    bhkcombiList() {
      return this.$store.state.RegisterDialog.registerBhkitmcombi.duplicateList
    },
    // 获取收费项目信息
    bhkchgList() {
      return this.$refs.registerCharge.getBhkchgList()
    }
  },
  beforeCreate() {},
  created() {},
  mounted() {},
  methods: {
    // 打开弹框
    setShow() {
      this.editVisible = true
      this.refresh = true
      // 设置_this
      CommonJs.setThat(this)
      // 获取等价项目组合列表（缓存）
      // CommonJs.equBhkitmcombiList(this)

      // 获取本地磁盘缓存，获取登记提交后的配置清除信息
      Tool.storeGetClear(this)
    },
    // 提交
    async submit() {
      if (this.routerLoading) return
      // 人员信息必填验证
      if (!this.$refs.registerUserIndex.getUserInfoValidate()) return
      // 转岗信息必填验证
      if (this.ifTransfer && !this.$refs.RegisterTransferIndex.getWorkInfoListValidate()) return
      this.workInfoList = !this.ifTransfer ? this.$refs.registerUserIndex.getWorkInfoList() : this.$refs.RegisterTransferIndex.getWorkInfoList()
      // 项目组合必选验证
      if (this.$refs.registerPlan.getBhkitmcombiValidate(this.workInfoList)) return
      // 收费项目非体检费输入数量必填校验
      if (!this.$refs.registerCharge.getBhkchgListValidate()) return
      // 项目组合中是否停用，是否包含有停用的收费项目
      if (CommonJs.submitEnableNot(this.bhkcombiList, this.bhkchgList)) return this.$msSystem.message(`选择的项目组合中包含停用项目、或停用收费项目，不能添加`, 'error')
      // 获取提交数据
      Tool.getSubmitData(this)
      this.registerApi()
    },

    registerApi() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + `/npe/addOrModifyBebhk-1`,
        this.submitData,
        true,
        true,
        async data => {
          if (data.type !== '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
            return
          }
          Tool.accordingConfigClear(this)
          //关闭当前页面
          clearTimeout(this.viewDialogTimeOut)
          // 延迟页面关闭
          this.viewDialogTimeOut()
          this.$msSystem.message(`${data.mess}`, 'success')
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    // 添加延迟器
    viewDialogTimeOut() {
      this.modelClose()
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 获取岗位信息
    eventWorkInfoList() {
      // 转岗和非转岗
      this.workInfoList = !this.ifTransfer ? this.$refs.registerUserIndex.getWorkInfoList() : this.$refs.RegisterTransferIndex.getWorkInfoList()
      this.$refs.registerPlan.setWorkInfoList(this.workInfoList || [])
    },

    // 更新套餐
    updatePackage() {
      if (this.medicalInfo.flag) {
        this.ifToday = this.medicalInfo.flag
      }
      // 登记信息套餐更新
      Tool.getDetails(this, this.medicalInfo, true)
    },

    // 体检类型、转岗切换
    eventPeTypeList({ peType, mutexPeTypeList, ifTransfer }) {
      this.peType = peType
      this.mutexPeTypeList = mutexPeTypeList
      // 转岗按钮切换
      if (~~this.peType === 7 && !mutexPeTypeList.length) {
        this.mutexPeTypeList = [CodeEnum.PE_RADIATION.key, CodeEnum.PE_PROFESSIONAL.key]
      }
      // 人员信息
      const ifEemplyInfo = this.$refs.registerUserIndex.getIfClearPeTypeInfo(peType, mutexPeTypeList, ifTransfer)
      // 转岗
      const ifTransferFlag = this.$refs.RegisterTransferIndex && this.$refs.RegisterTransferIndex.getIfClearPeTypeInfo(mutexPeTypeList, ifTransfer)
      // 项目组合信息
      const ifBhkSchList = this.$refs.registerPlan.getIfClearPeTypeInfo(peType, this.mutexPeTypeList, ifTransfer)
      // 判断有没有要清除的对应的体检类型的套餐或是项目组合
      const arr = []
      arr.push(ifEemplyInfo, ifTransferFlag, ifBhkSchList)
      const flag = arr.indexOf(true) !== -1 ? true : false
      // 提示信息
      this.$refs.registerPeIndex.setMessageInfo(flag, peType)
    },

    // 清除对应的体检类型信息
    eventClearRelatedTypeInfo() {
      // 人员信息
      this.$refs.registerUserIndex.setClearRelatedPeTypeInfo(this.peType, this.mutexPeTypeList)
      // 清除vuex中对应的体检类型的套餐
      Tool.removePeTypeBhkschList(this, this.mutexPeTypeList, true)
      // 清除危害因素对应项目组合中的的体检类型
      Tool.removePeTypeHazardsList(this, this.mutexPeTypeList)
      // 清除vuex中的后加的对应的体检类型的项目组合
      Tool.removePeTypeAfterList(this, this.mutexPeTypeList)
      // 点击转岗按钮的切换
      if (~~this.peType === 7) {
        // 清除转岗信息
        this.$refs.RegisterTransferIndex && this.$refs.RegisterTransferIndex.setClearRelatedPeTypeInfo()
        // 清除vuex中的职业和放射套餐
        Tool.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 清除在岗状态、危害因素、危害因素项目组合
        Tool.clearHazardsInfo(this)
        // 清除vuex中的后加的职业和放射的项目组合
        Tool.removePeTypeAfterList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
      }
    },

    // 企业信息修改，用工单位信息修改
    eventChangePerCrptRid({ perCrptRid, workCrptRid }) {
      // 用工单位rid存在 优先使用用工单位rid
      const rid = workCrptRid ? workCrptRid : perCrptRid
      // 套餐
      this.$refs.registerPlan.setPerCrpt(rid)
      // 部门
      if (this.ifTransfer) this.$refs.RegisterTransferIndex.setOrgan(rid)
    },

    // 转岗信息校验提示文字位置优化
    validateMsForm() {
      this.$nextTick(() => {
        this.$msSystem.formErrorScrollbarY(this, this.$refs['msScrollbarY'])
      })
    },

    // 关闭
    modelClose() {
      Tool.accordingConfigClear(this, false)
      this.$refs.registerPlan.bhkitmcombiList = []
      this.editVisible = false
      this.refresh = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/ .standard-dialog {
  display: flex;
  flex-direction: column;
  min-width: 900px;
  min-height: 40vh;
  max-height: 95vh;
  .el-dialog__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
  }
}
.medical-edit-index {
  -webkit-app-region: no-drag !important;
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    padding: 0 12px;
    background: #22548c;
    -webkit-app-region: drag !important;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-top {
    padding: 10px;
    border-bottom: 1px solid #d1d6df;
  }
  &-content {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 486px !important;
      min-width: 486px !important;
      max-width: 486px !important;
      height: 100%;
      padding-bottom: 28px;
      background: #f2f7f9 !important;
      border-right: 4px solid #d1d6df;
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      min-width: 400px;
      height: 100%;
    }
  }
  &-footer {
    box-sizing: border-box;
    height: 48px;
    padding: 10px 12px 10px 0 !important;
    text-align: right;
    box-shadow: 0 1px 0 0 #d3dce6 inset !important;
  }
}
</style>
