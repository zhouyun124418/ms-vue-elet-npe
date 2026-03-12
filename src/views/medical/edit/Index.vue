<template>
  <div class="medical-edit-index">
    <el-dialog :ref="`msHandleModel_${uid}`" custom-class="ms-dialog standard-dialog" :title="title" top="5vh" :visible.sync="editVisible" v-if="refresh" width="80%" :close-on-click-modal="false" v-el-drag-dialog>
      <div class="medical-edit-index-content">
        <!-- 左侧信息 -->
        <div class="medical-edit-index-content-left">
          <ms-headline title="人员信息" class="ms-headline">
            <div class="medical-edit-index-content-left-sign">
              <ms-sign innerBgColor="#ffaf01" v-if="convertType == 1" style="height:18px !important; line-height:18px;">职业转福利</ms-sign>
            </div>
          </ms-headline>
          <ms-scrollbar-y ref="msScrollbarY" style="width: 100%; height: 100%">
            <!-- 人员信息 -->
            <edit-user-index :showType="type" ref="editUserIndex" @eventChangePerCrptRid="eventChangePerCrptRid" @validateMsForm="validateMsForm">
              <!-- 转岗信息 -->
              <edit-transfer-index :showType="type" ref="editTransferIndex" @validateMsForm="validateMsForm"></edit-transfer-index>
            </edit-user-index>
          </ms-scrollbar-y>
        </div>
        <div class="medical-edit-index-content-right">
          <ms-drag-vertical class="ms-drag-vertical" :innerHeight="220" :innerMinHeight="180" :innerMaxHeight="300">
            <!-- 套餐、项目组合 -->
            <edit-plan-index :showType="type" ref="registerEditPlan" @eventComb="eventWorkInfoList"></edit-plan-index>
          </ms-drag-vertical>
          <!-- 收费项目 -->
          <edit-charge-index :showType="type" ref="registerEditCharge"></edit-charge-index>
        </div>
      </div>
      <!-- 取消、确认 -->
      <div class="medical-edit-index-footer">
        <template v-if="type !== 3">
          <el-button class="ms-button ms-button-secondary-28" @click="modelClose()">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="modelConfirm()">确认</el-button>
        </template>
        <el-button v-else class="ms-button ms-button-primary-28" type="primary" @click="modelClose()">关闭</el-button>
      </div>
    </el-dialog>
    <!-- 判断是否重新生成条码号 -->
    <el-dialog custom-class="ms-dialog" title="条码生成" width="360px" :visible.sync="barcodeVisible" :show-close="false" :close-on-click-modal="false" top="5vh" v-el-drag>
      <ms-scrollbar-y style="height:100%">
        <el-form class="ms-form" key="msForm" ref="msForm" label-position="right" style="padding: 8px 0 0 20px;">
          <el-form-item label="是否生成新条码号：" style="width:100% !important">
            <el-radio-group class="ms-radio-group" v-model="newBarCode">
              <el-radio class="ms-radio" :label="false">否</el-radio>
              <el-radio class="ms-radio" :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </ms-scrollbar-y>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmBarcode()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '../js/common'
import Tool from './js/tool'
import EditUserIndex from './components/layout/user/Index.vue'
import EditTransferIndex from './components/layout/transfer/Index.vue'
import EditPlanIndex from './components/layout/plan/Index.vue'
import EditChargeIndex from './components/layout/charge/Index.vue'
export default {
  name: 'MedicalEditIndex',
  components: { EditUserIndex, EditTransferIndex, EditPlanIndex, EditChargeIndex },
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
      convertType: ''
    }
  },
  computed: {
    title() {
      return ~~this.type === 1 ? '登记信息修改' : ~~this.type === 2 ? '预约信息修改' : '预约信息详情'
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    differenceType() {
      return this.$store.state.RegisterEdit.registerEditDiff
    },
    // 获取vuex中的性别
    registerEditSex() {
      return this.$store.state.RegisterEdit.registerEditUserInfo.sex
    },
    // 获取vuex中的体检类型
    peTypeList() {
      return this.$store.state.RegisterEdit.registerEditPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.RegisterEdit.registerEditIfTransfer
    },
    // 获取vuex中套餐信息
    bhkschList() {
      return this.$store.state.RegisterEdit.registerEditBhkschList
    },
    // 获取vuex中项目组合信息
    bhkcombiList() {
      return this.$store.state.RegisterEdit.registerEditBhkitmcombi.duplicateList
    },
    // 获取收费项目信息
    bhkchgList() {
      return this.$refs.registerEditCharge.getBhkchgList()
    }
  },
  beforeCreate() {},
  async created() {
    // 设置_this
    Tool.setThat(this)
    CommonJs.setThat(this)
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
    // 主动监测企业缓存
    this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive: true, enableFlag: 1 }, true, true, async data => {
      if (data.type !== '00') return
      await this.$msJsStore.addJsStore([{ key: 'CURRENCY_' + this.$msSm.md5(CodeEnum.ACTIVE_CRPT_LIST.KEY), value: JSON.stringify(data.crptList || []) }])
    })
  },
  mounted() {},
  methods: {
    // 打开弹框
    setShow(objValue) {
      if (!objValue) return
      this.editVisible = true
      this.refresh = true
      this.uid = objValue.uid
      this.row = objValue.obj || null
      this.type = objValue.type
      // 获取详情
      Tool.getMedicalInfo(this)
    },
    // 企业信息修改，用工单位信息修改
    eventChangePerCrptRid({ perCrptRid, workCrptRid }) {
      // 用工单位rid存在 优先使用用工单位rid
      const rid = workCrptRid ? workCrptRid : perCrptRid
      // 套餐
      this.$refs.registerEditPlan.setPerCrpt(rid)
      // 部门
      if (this.ifTransfer) this.$refs.editTransferIndex.setOrgan(rid)
    },
    // 转岗信息校验提示文字位置优化
    validateMsForm() {
      this.$nextTick(() => {
        this.$msSystem.formErrorScrollbarY(this, this.$refs['msScrollbarY'])
      })
    },
    // 获取岗位信息
    eventWorkInfoList() {
      // 转岗和非转岗
      this.workInfoList = !this.ifTransfer ? this.$refs.editUserIndex.getWorkInfoList() : this.$refs.editTransferIndex.getWorkInfoList()
      this.$refs.registerEditPlan.setWorkInfoList(this.workInfoList || [])
    },
    // 确认提交
    async modelConfirm() {
      if (this.routerLoading) return
      // 人员信息必填验证
      if (!this.$refs.editUserIndex.getUserInfoValidate()) return
      // 转岗信息必填验证
      if (this.ifTransfer && !this.$refs.editTransferIndex.getWorkInfoListValidate()) return
      this.workInfoList = !this.ifTransfer ? this.$refs.editUserIndex.getWorkInfoList() : this.$refs.editTransferIndex.getWorkInfoList()
      // 项目组合必选验证
      if (this.$refs.registerEditPlan.getBhkitmcombiValidate(this.workInfoList)) return
      // 收费项目非体检费输入数量必填校验
      if (!this.$refs.registerEditCharge.getBhkchgListValidate()) return
      if (CommonJs.submitEnableNot(this.bhkcombiList, this.bhkchgList)) return this.$msSystem.message(`选择的项目组合中包含停用项目、或停用收费项目，不能添加`, 'error')
      try {
        // 获取提交数据
        Tool.getSubmitData(this)
        const bhkIdList = Array.of(this.submitData.rid)
        const bhkitmcombiList = []
        this.submitData.bhkcombiList.forEach(e => {
          bhkitmcombiList.push({
            bhkitmcombiId: e.bhkitmcombiId
          })
        })
        const { ifNewBarcode } = await CommonJs.ifRegenerateBarCode(this, bhkIdList, bhkitmcombiList)
        this.newBarCode = false
        // 提交
        if (!ifNewBarcode) return Tool.registerEditSubmit(this)
        this.editVisible = false
        // 弹框选择是否重新生成条码号
        this.barcodeVisible = true
      } catch (message) {
        this.$msSystem.message(message, 'error')
      }
    },
    // 新增加的项目组合是否重新生成条码号
    confirmBarcode() {
      this.barcodeVisible = false
      Tool.registerEditSubmit(this)
    },
    // 关闭
    modelClose() {
      // 清除vuex缓存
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
      // background: #f2f7f9 !important;
      border-right: 4px solid #d1d6df;
      &-sign {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding-left: 12px;
      }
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
