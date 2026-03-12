<template>
  <!-- 转岗 v-if="ifTransfer"-->
  <div class="register-transfer-index" v-show="ifTransfer">
    <ms-headline title="转岗情况" class="ms-headline"></ms-headline>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div class="register-transfer-index-box">
        <!-- 转岗前 -->
        <div class="register-transfer-index-box-inner">
          <span class="register-transfer-index-box-inner-subtitle">转岗前类型</span>
          <el-form-item label-width="60px" label="部门" prop="preTransfer.orgName">
            <organ-index v-if="ifTransfer" ref="preTransferOrgan" :innerWidth="154" @eventInputContentChange="preTransferOrganChange"></organ-index>
          </el-form-item>
          <el-form-item label-width="41px" label="工号" prop="preTransfer.workNum">
            <el-input v-if="ifTransfer" class="ms-input" style="width: 99px !important" v-model="msForm.preTransfer.workNum" clearable></el-input>
          </el-form-item>
          <!-- :rules="rules.preWorkType" -->
          <el-form-item label-width="41px" label="工种" prop="preTransfer.workType">
            <compre-work-type-index v-if="ifTransfer" ref="preTransferWorkType" @eventSimpleCodeChange="preChangeWorkType" :innerWidth="143"></compre-work-type-index>
          </el-form-item>
          <el-form-item label-width="102px" label="危害因素类别" prop="preTransfer.badrsnList" :rules="rules.preBadrsnList">
            <el-tooltip :content="msForm.preTransfer.badrsn" placement="top-start" :disabled="msForm.preTransfer.badrsn === undefined || msForm.preTransfer.badrsn === null || msForm.preTransfer.badrsn.trim() === ''">
              <hazard-index ref="preHazardIndex" :innerWidth="513" @eventConfirmCustom="preEventHazardConfirmCustom" :disabled="hazardDisabled" :needConfirmCustom="true"></hazard-index>
            </el-tooltip>
          </el-form-item>
        </div>
        <!-- 转岗后 -->
        <div class="register-transfer-index-box-inner">
          <span class="register-transfer-index-box-inner-subtitle">转岗后类型</span>
          <el-form-item label-width="60px" label="部门" prop="afterTransfer.orgName">
            <organ-index v-if="ifTransfer" ref="afterTransferOrgan" :innerWidth="154" @eventInputContentChange="afterTransferOrganChange"></organ-index>
          </el-form-item>
          <el-form-item label-width="41px" label="工号" prop="afterTransfer.workNum">
            <el-input v-if="ifTransfer" style="width: 99px !important" class="ms-input" v-model="msForm.afterTransfer.workNum" placeholder="" clearable></el-input>
          </el-form-item>
          <!-- :rules="rules.afterWorkType" -->
          <el-form-item label-width="41px" label="工种" prop="afterTransfer.workType">
            <compre-work-type-index v-if="ifTransfer" ref="afterTransferWorkType" @eventSimpleCodeChange="afterChangeWorkType" :innerWidth="143"></compre-work-type-index>
          </el-form-item>
          <el-form-item label-width="102px" label="危害因素类别" prop="afterTransfer.badrsnList" :rules="rules.afterBadrsnList">
            <el-tooltip :content="msForm.afterTransfer.badrsn" placement="top-start" :disabled="msForm.afterTransfer.badrsn === undefined || msForm.afterTransfer.badrsn === null || msForm.afterTransfer.badrsn.trim() === ''">
              <hazard-index ref="afterHazardIndex" :innerWidth="513" @eventConfirmCustom="afterEventHazardConfirmCustom" :disabled="hazardDisabled" :needConfirmCustom="true"></hazard-index>
            </el-tooltip>
          </el-form-item>
        </div>
        <el-divider class="register-transfer-index-divider" v-if="msForm.beforeGuard.ifShow || msForm.duringGuard.ifShow || msForm.afterGuard.ifShow || msForm.radiationGuard.ifShow"></el-divider>
        <!-- 在岗状态 上岗前-->
        <template v-if="ifTransfer">
          <div class="register-transfer-index-box-inner" v-if="msForm.beforeGuard.ifShow">
            <div class="register-transfer-index-box-inner-box">
              <span class="register-transfer-index-box-inner-box-subtitle">上岗前危害因素</span>
              <div class="register-transfer-index-box-inner-box-content" style="width: 512px;" @mouseenter.stop="mouseenterHandler('1', msForm.beforeGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('1')">
                {{ msForm.beforeGuard.badrsnName }}
              </div>
              <div class="box-card" v-if="show1">
                {{ msForm.beforeGuard.badrsnName }}
              </div>
            </div>
            <el-form-item label-width="102px" label="接触危害因素" prop="beforeGuard.expoHazards" :rules="rules.beforeExpoHazards">
              <el-input class="ms-textarea" style="width: 512px !important" type="textarea" v-model="msForm.beforeGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
            </el-form-item>
          </div>
          <!-- 在岗状态 在岗期间 -->
          <div class="register-transfer-index-box-inner" v-if="msForm.duringGuard.ifShow">
            <div class="register-transfer-index-box-inner-box">
              <span class="register-transfer-index-box-inner-box-subtitle">在岗期间危害因素</span>
              <div class="register-transfer-index-box-inner-box-content" style="width: 501px" @mouseenter.stop="mouseenterHandler('2', msForm.duringGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('2')">
                {{ msForm.duringGuard.badrsnName }}
              </div>
              <div class="box-card" v-if="show2">
                {{ msForm.duringGuard.badrsnName }}
              </div>
            </div>
            <el-form-item label-width="102px" label="接触危害因素" prop="duringGuard.expoHazards" :rules="rules.duringExpoHazards">
              <el-input class="ms-textarea" style="width: 512px !important" type="textarea" v-model="msForm.duringGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
            </el-form-item>
          </div>
          <!-- 在岗状态 离岗时 -->
          <div class="register-transfer-index-box-inner" v-if="msForm.afterGuard.ifShow">
            <div class="register-transfer-index-box-inner-box">
              <span class="register-transfer-index-box-inner-box-subtitle">离岗时危害因素</span>
              <div class="register-transfer-index-box-inner-box-content" style="width: 512px" @mouseenter.stop="mouseenterHandler('3', msForm.afterGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('3')">
                {{ msForm.afterGuard.badrsnName }}
              </div>
              <div class="box-card" v-if="show3">
                {{ msForm.afterGuard.badrsnName }}
              </div>
            </div>
            <el-form-item label-width="102px" label="接触危害因素" prop="afterGuard.expoHazards" :rules="rules.afterExpoHazards">
              <el-input class="ms-textarea" style="width: 512px !important" type="textarea" v-model="msForm.afterGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
            </el-form-item>
          </div>
          <!-- 放射因素 在岗状态 上岗前、离岗时、在岗期间 -->
          <div class="register-transfer-index-box-inner" v-if="msForm.radiationGuard.ifShow">
            <div class="register-transfer-index-box-inner-box">
              <span class="register-transfer-index-box-inner-box-subtitle">{{ commonJs.workStateFormatter(msForm.radiationGuard.workState) }}放射危害因素</span>
              <el-popover popper-class="ms-popper-class" style="width: 476px" placement="bottom-end" title="" width="490" trigger="manual" :content="msForm.radiationGuard.badrsnName" :popper-options="boundaries">
                <div class="register-transfer-index-box-inner-box-content" slot="reference">
                  {{ msForm.radiationGuard.badrsnName }}
                </div>
              </el-popover>
            </div>
            <el-form-item label-width="102px" label="接触危害因素" prop="radiationGuard.expoRaHazards" :rules="rules.radiationExpoRaHazards">
              <el-input class="ms-textarea" style="width: 512px !important" type="textarea" v-model="msForm.radiationGuard.expoRaHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="100" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="102px" label="照射种类" prop="radiationGuard.prfraysrtList" :rules="rules.prfraysrtList" key="randoms">
              <exposure-index ref="exposureIndexTransfer" :innerWidth="512" @eventConfirm="eventExposureConfirm"></exposure-index>
            </el-form-item>
          </div>
        </template>
      </div>
    </el-form>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import Tool from './js/tool'
import ToolsR from '../../../js/tool.js'
export default {
  name: 'RegisterTransferIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      commonJs: CommonJs,
      toolsR: ToolsR,
      workInfoList: [],
      show1: false,
      show2: false,
      show3: false,
      boundaries: null,
      timer: null,
      crptRid: '',
      originalMsForm: {
        rid: ''
      },
      msForm: {
        preTransfer: {
          workState: null,
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsn: '',
          badrsnList: []
        },
        afterTransfer: {
          workState: null,
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsn: '',
          badrsnList: []
        },
        beforeGuard: {
          ifShow: false,
          peType: CodeEnum.PE_PROFESSIONAL.key,
          workState: CodeEnum.WORK_BEFORE.key,
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsnList: [],
          badrsnName: '',
          expoHazards: ''
        },
        duringGuard: {
          ifShow: false,
          peType: CodeEnum.PE_PROFESSIONAL.key,
          workState: CodeEnum.WORK_DURING.key,
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsnList: [],
          badrsnName: '',
          expoHazards: ''
        },
        afterGuard: {
          ifShow: false,
          peType: CodeEnum.PE_PROFESSIONAL.key,
          workState: CodeEnum.WORK_LEAVE.key,
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsnList: [],
          badrsnName: '',
          expoHazards: ''
        },
        radiationGuard: {
          ifShow: false,
          peType: CodeEnum.PE_RADIATION.key,
          workState: '',
          orgName: '',
          workNum: '',
          workType: '',
          workOther: '',
          badrsnList: [],
          prfraysrtList: [],
          badrsnName: '',
          expoRaHazards: ''
        }
      },
      rules: {
        preWorkType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择工种')
            },
            trigger: ['change', 'blur']
          }
        ],
        preBadrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素')
            },
            trigger: ['change']
          }
        ],
        afterWorkType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择工种')
            },
            trigger: ['change', 'blur']
          }
        ],
        afterBadrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素')
            },
            trigger: ['change']
          }
        ],
        beforeExpoHazards: [{ required: true, validator: Tool.validateExpoHazards, trigger: ['change', 'blur'] }],
        duringExpoHazards: [{ required: true, validator: Tool.validateExpoHazards, trigger: ['change', 'blur'] }],
        afterExpoHazards: [{ required: true, validator: Tool.validateExpoHazards, trigger: ['change', 'blur'] }],
        radiationExpoRaHazards: [{ required: true, validator: Tool.validateExpoHazards, trigger: ['change', 'blur'] }],
        prfraysrtList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择照射种类')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      preBadrsnList: [],
      afterBadrsnList: [],
      expoPreBadrsnList: [],
      expoAfterBadrsnList: []
    }
  },
  watch: {
    msForm: {
      handler(v) {
        this.$emit('validateMsForm')
      },
      deep: true
    },
    // 监听转岗前危害因素 vuex赋值
    'msForm.preTransfer.badrsnList': {
      handler(v) {
        this.msForm.preTransfer.badrsn = v.map(item => item.badrsnName).join('、')
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, v, this.beforeExpoHazardsList)) return
        this.$store.commit('REGISTER_TRANSFER', {
          beforeExpoHazardsList: ToolsR.hazardsHandler(v)
        })
        // 非转岗
        if (!this.ifTransfer) return
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsR.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 调取危害因素获取对应项目组合接口
        ToolsR.getHazardList(this)
      },
      deep: true
    },
    // 监听vuex中转岗前危害因素，赋值给原始数据
    beforeExpoHazardsList: {
      handler(v) {
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, this.msForm.preTransfer.badrsnList, v)) return
        // 赋值vuex中的危害因素集合去除套餐ID之后给原始数据
        this.msForm.preTransfer.badrsnList = []
        // 去重/去除rid之后赋值给原始数据
        this.msForm.preTransfer.badrsnList = this.duplicateRemove(v)
        // 已收费、禁止修改 registerIfSett 设置禁用集合 在「设置集合回显」前调用
        if (this.registerIfSett) {
          const disabledBadrsnCodes = CommonJs.filterBadrsnListDisabled(this.msForm.preTransfer.badrsnList)
          this.$refs.hazardIndex && this.$refs.hazardIndex.setDisabledDataCodeList(disabledBadrsnCodes)
        }
        // 危害因素组件回显
        this.$refs.preHazardIndex && this.$refs.preHazardIndex.setEchoCheckDataCodeList(this.badrsnCodeList(this.msForm.preTransfer.badrsnList))
        // 清除校验
        if (!v || !v.length) {
          this.$nextTick(() => {
            this.$refs['msForm'].clearValidate(['afterTransfer.badrsnList'])
          })
        }
      },
      deep: true
    },
    // 监听转岗后危害因素 vuex赋值
    'msForm.afterTransfer.badrsnList': {
      handler(v) {
        this.msForm.afterTransfer.badrsn = v.map(item => item.badrsnName).join('、')
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, v, this.afterExpoHazardsList)) return
        this.$store.commit('REGISTER_TRANSFER', {
          afterExpoHazardsList: ToolsR.hazardsHandler(v)
        })
        // 非转岗
        if (!this.ifTransfer) return
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsR.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 调取危害因素获取对应项目组合接口
        ToolsR.getHazardList(this)
      },
      deep: true
    },
    // 监听vuex中转岗后危害因素，赋值给原始数据
    afterExpoHazardsList: {
      handler(v) {
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, this.msForm.afterTransfer.badrsnList, v)) return
        // 赋值vuex中的危害因素集合去除套餐ID之后给原始数据
        this.msForm.afterTransfer.badrsnList = []
        // 去重/去除rid之后赋值给原始数据
        this.msForm.afterTransfer.badrsnList = this.duplicateRemove(v)
        // 已收费、禁止修改 registerIfSett 设置禁用集合 在「设置集合回显」前调用
        if (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection) {
          const disabledBadrsnCodes = CommonJs.filterBadrsnListDisabled(this.msForm.afterTransfer.badrsnList)
          this.$refs.hazardIndex && this.$refs.hazardIndex.setDisabledDataCodeList(disabledBadrsnCodes)
        }
        // 危害因素组件回显
        this.$refs.afterHazardIndex && this.$refs.afterHazardIndex.setEchoCheckDataCodeList(this.badrsnCodeList(this.msForm.afterTransfer.badrsnList))
        // 清除校验
        if (!v || !v.length) {
          this.$nextTick(() => {
            this.$refs['msForm'].clearValidate(['afterTransfer.badrsnList'])
          })
        }
      },
      deep: true
    },
    ifTransfer(newValue) {
      if (!newValue) {
        this.$nextTick(() => {
          this.$refs['msForm'].clearValidate()
        })
      }
    },
    peTypeList: {
      handler(v) {
        // 清除对应的转岗信息
        Tool.clearPeTypeInf(this)
        // 职业、放射危害因素组件过滤显示
        Tool.filterhazardList(this)
      },
      deep: true
    },
    // 监测类型修改
    moniType: {
      handler() {
        if (!this.ifTransfer) return
        // 主动监测 | 更新工种
        this.activeMonWorkType(this.crptRid)
      },
      immediate: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.Register.registerDiff
    },
    // 获取监测类型
    moniType() {
      return this.$store.state.Register.registerMoniType
    },
    // 危害因素组件禁用
    hazardDisabled() {
      let flag = false
      // 复检、已主检  有职业、放射套餐且收费不能修改
      if (this.differenceType === 2 || this.registerIfDgn || (CommonJs.ifPeBhkSchList(this.$store.state.Register.registerBhkschList) && (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection))) {
        flag = true
      }
      return flag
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
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Register.registerIfTransfer
    },
    // 获取vuex中转岗前危害因素
    beforeExpoHazardsList() {
      return this.$store.state.Register.registerTransfer.beforeExpoHazardsList
    },
    // 获取vuex中转岗后危害因素
    afterExpoHazardsList() {
      return this.$store.state.Register.registerTransfer.afterExpoHazardsList
    }
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    this.getWorkInfoList()
    // 职业、放射危害因素组件过滤显示
    Tool.filterhazardList(this)
  },
  methods: {
    // 危害因素类别、鼠标移入
    mouseenterHandler(index, value) {
      this.show1 = false
      this.show2 = false
      this.show3 = false
      if (index !== 2 && value && value.length > 40) {
        this[`show${index}`] = true
      }
    },
    // 危害因素类别、鼠标移出
    mouseleaveHandler() {
      this.show1 = false
      this.show2 = false
      this.show3 = false
    },
    // 转岗危害因素去重赋值
    duplicateRemove(v) {
      let sortHazardsVuex = []
      if (!v.length) return sortHazardsVuex
      for (let i = 0, len = v.length; i < len; i++) {
        sortHazardsVuex.push({
          badrsnCode: v[i].badrsnCode,
          badrsnName: v[i].badrsnName,
          upBadrsnCode: v[i].upBadrsnCode
        })
      }
      // 转岗-去重
      sortHazardsVuex = CommonJs.uniqueHazards(sortHazardsVuex, 'badrsnCode')
      return sortHazardsVuex
    },
    // 转岗前工种
    preChangeWorkType(res) {
      this.msForm.preTransfer.workType = res?.codeNo || ''
      this.msForm.preTransfer.workOther = res?.otherValue || ''
      this.$refs['msForm'].validateField([`preTransfer.workType`])
    },
    // 转岗后工种
    afterChangeWorkType(res) {
      this.msForm.afterTransfer.workType = res?.codeNo || ''
      this.msForm.afterTransfer.workOther = res?.otherValue || ''
      this.$refs['msForm'].validateField([`afterTransfer.workType`])
    },
    // 转岗前部门
    preTransferOrganChange() {
      this.msForm.preTransfer.orgName = this.$refs.preTransferOrgan.getInput()
    },
    // 转岗后部门
    afterTransferOrganChange() {
      this.msForm.afterTransfer.orgName = this.$refs.afterTransferOrgan.getInput()
    },
    // 转岗前危害因素修改前
    preEventHazardConfirmCustom(checkDataList) {
      if (!this.originalMsForm.rid || (!this.registerIfSett && !this.registerIfChgdhx && !this.registerIfExve && !this.registerIfCollection)) {
        // 关闭危害因素弹框
        this.preEventHazardConfirm()
      } else {
        // 获取危害因素和在岗状态
        const hazards = Tool.getEventHazards(this, checkDataList, 'preTransfer')
        // 判断危害因素是否可以修改
        ToolsR.ifChangeHazardList(this, hazards)
      }
    },
    // 转岗后危害因素修改前
    afterEventHazardConfirmCustom(checkDataList) {
      if (!this.originalMsForm.rid || (!this.registerIfSett && !this.registerIfChgdhx && !this.registerIfExve && !this.registerIfCollection)) {
        // 关闭危害因素弹框
        this.afterEventHazardConfirm()
      } else {
        // 获取危害因素和在岗状态
        const hazards = Tool.getEventHazards(this, checkDataList, 'afterTransfer')
        // 判断危害因素是否可以修改
        ToolsR.ifChangeHazardList(this, hazards)
      }
    },
    // 转岗前危害因素 在岗状态：离岗时、在岗期间
    preEventHazardConfirm() {
      // 关闭弹框
      this.$refs.preHazardIndex && this.$refs.preHazardIndex.finalConfirm()
      // 获取危害因素
      this.msForm.preTransfer.badrsnList = this.$refs.preHazardIndex && this.$refs.preHazardIndex.getCheckDataList()
      this.setPreEventHazard(this.msForm.preTransfer.badrsnList)
    },
    // 转岗后危害因素 在岗状态：上岗前、在岗期间
    afterEventHazardConfirm() {
      // 关闭弹框
      this.$refs.afterHazardIndex && this.$refs.afterHazardIndex.finalConfirm()
      // 获取危害因素
      this.msForm.afterTransfer.badrsnList = this.$refs.afterHazardIndex && this.$refs.afterHazardIndex.getCheckDataList()
      this.setAfterEventHazard(this.msForm.afterTransfer.badrsnList)
    },
    // 父组件调用 转岗前职业、放射
    setPreEventHazard(preTransfer) {
      const newPreTransfer = this.duplicateRemove(preTransfer)
      // 职业
      this.preBadrsnList = newPreTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      Tool.leaveAssignment(this)
      // 放射
      this.expoPreBadrsnList = newPreTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      Tool.radiationAssignment(this)
    },
    // 父组件调用 转岗后职业、放射
    setAfterEventHazard(afterTransfer) {
      const newAfterTransfer = this.duplicateRemove(afterTransfer)
      // 职业
      this.afterBadrsnList = newAfterTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      Tool.beforeAssignment(this)
      // 放射
      this.expoAfterBadrsnList = newAfterTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      Tool.radiationAssignment(this)
    },
    // 照射种类
    eventExposureConfirm() {
      this.msForm.radiationGuard.prfraysrtList = (this.$refs.exposureIndexTransfer && this.$refs.exposureIndexTransfer.getCheckDataList()) || []
    },
    // 获取危害因素回显badrsnCode
    badrsnCodeList(arr) {
      const badrsnCodeList = []
      if (!arr.length) return badrsnCodeList
      arr.map(item => {
        badrsnCodeList.push(item.badrsnCode)
      })
      return badrsnCodeList
    },
    // 工种组件根据主动监测企业重新选择
    activeMonWorkType(rid) {
      const ifActive = this.moniType !== CodeEnum.MON_INITIATIVE.key ? false : true
      // 主动监测 | 更新工种
      this.$refs.preTransferWorkType && this.$refs.preTransferWorkType.setActiveMonCodeList(ifActive, rid, this.msForm.preTransfer.workType, this.msForm.preTransfer.workOther)
      this.$refs.afterTransferWorkType && this.$refs.afterTransferWorkType.setActiveMonCodeList(ifActive, rid, this.msForm.afterTransfer.workType, this.msForm.afterTransfer.workOther)
    },
    // 父组件调用，知道企业rid，或用工单位rid 赋值给部门组件 + 工种组件
    setOrgan(rid) {
      if (this.crptRid === rid) return
      this.crptRid = rid
      this.$refs.preTransferOrgan.setCrptId(rid)
      this.$refs.afterTransferOrgan.setCrptId(rid)
      // 设置工种组件
      this.activeMonWorkType(rid)
    },
    // 父组件调用，套餐回显转岗信息
    setTransferBadrsnList(workInfoList, bhkId) {
      if (!this.ifTransfer) return
      this.originalMsForm.rid = bhkId
      Tool.setBadrsnList(this, workInfoList)
    },
    // 父组件调用，给workInfoList赋值
    setWorkInfoList(workInfoList) {
      Tool.setWorkInfoList(this, workInfoList)
    },
    // 父组件调用，判断是否有要清除的转岗信息
    getIfClearPeTypeInfo(mutexPeTypeList, ifTransfer) {
      let flag = false
      // 非转岗
      if (!ifTransfer) return flag
      for (const i in this.msForm) {
        if (this.msForm[i].orgName || this.msForm[i].workNum || this.msForm[i].workType || (this.msForm[i].badrsnList && this.msForm[i].badrsnList.length) || (this.msForm[i].prfraysrtList && this.msForm[i].prfraysrtList.length) || this.msForm[i].badrsnName || this.msForm[i].expoHazards || this.msForm[i].expoRaHazards) {
          flag = true
          break
        }
      }
      return flag
    },
    // 父组件调用，清除转岗信息
    setClearRelatedPeTypeInfo() {
      this.crptRid = ''
      this.originalMsForm.rid = ''
      for (const i in this.msForm) {
        this.msForm[i].ifShow = false
        this.msForm[i].orgName = ''
        this.msForm[i].workNum = ''
        this.msForm[i].workType = ''
        this.msForm[i].workOther = ''
        this.msForm[i].badrsnName = ''
        this.msForm[i].expoHazards = ''
        this.msForm[i].expoRaHazards = ''
        // 照射种类
        if (this.msForm[i].peType === CodeEnum.PE_RADIATION.key) {
          this.msForm[i].prfraysrtList = []
        }
      }
      // 部门、工种
      this.$refs.preTransferWorkType && this.$refs.preTransferWorkType.setEchoCodeNo('')
      this.$refs.afterTransferWorkType && this.$refs.afterTransferWorkType.setEchoCodeNo('')
      this.$refs.preTransferOrgan && this.$refs.preTransferOrgan.setInput('')
      this.$refs.afterTransferOrgan && this.$refs.afterTransferOrgan.setInput('')
      // 清除form表单校验
      this.$nextTick(() => {
        this.clearTimeoutClear()
        this.timer = setTimeout(() => {
          this.$refs['msForm'].clearValidate()
        }, 500)
      })
    },
    // 父组件调用，获取危害因素
    getHazardList() {
      return Tool.getHazardList(this)
    },
    // 父组件调用，获取提交校验验证
    getWorkInfoListValidate() {
      return Tool.workInfoListValidate(this)
    },
    // 父组件调用，获取转岗信息
    getWorkInfoList() {
      return Tool.getWorkInfoList(this)
    },
    clearTimeoutClear() {
      if (this.timer === null) return
      clearTimeout(this.timer)
      this.timer = null
    }
  },
  beforeDestroy() {
    this.clearTimeoutClear()
  }
}
</script>

<style lang="less" scoped>
.register-transfer-index {
  box-sizing: border-box;
  /deep/.ms-textarea .el-textarea__inner {
    overflow-y: auto !important;
  }
  &-divider {
    margin: 0 0 8px !important;
    background: #c6cfde;
  }
  .ms-headline {
    border-top: 1px solid #d3dce6;
  }
  &-box {
    padding-top: 14px;
    &-inner {
      box-sizing: border-box;
      padding-bottom: 4px;
      &-subtitle {
        margin-left: 18px;
        font-size: 12px;
        font-weight: bold;
        color: #3953b3;
      }
      &-box {
        position: relative;
        display: flex;
        flex-wrap: nowrap;
        width: 616px;
        margin-bottom: 8px;
        &-subtitle {
          margin-left: 18px;
          font-size: 12px;
          font-weight: bold;
          color: #3953b3;
        }
        &-content {
          padding-left: 13px;
          overflow: hidden;
          font-size: 12px;
          color: #202937;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .box-card {
          position: absolute;
          bottom: 24px;
          left: 0;
          z-index: 1000;
          box-sizing: border-box;
          width: 100%;
          padding: 10px;
          padding-left: 13px;
          font-size: 12px;
          line-height: 24px;
          color: #202937;
          background: #fff;
          border-radius: 4px;
          box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
          &::after {
            position: absolute;
            bottom: -9px;
            left: 42px;
            width: 0;
            height: 0;
            content: '';
            border-color: transparent;
            border-style: solid;
            border-top: 10px solid #fff;
            border-right: 10px solid transparent;
            border-left: 10px solid transparent;
          }
        }
      }
    }
  }
}
</style>

<style lang="less">
.ms-popper-class.el-popover {
  max-width: 510px !important;
  font-size: 12px !important;
  color: #202937 !important;
  background: #fff;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
}
.el-popover--plain {
  padding: 10px !important;
}
</style>
