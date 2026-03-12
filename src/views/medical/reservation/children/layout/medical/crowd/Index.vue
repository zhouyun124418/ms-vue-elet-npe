<template>
  <div class="children-medical-crowd-index">
    <ms-headline title="体检信息" class="ms-headline"></ms-headline>
    <div class="children-medical-crowd-index-wrap">
      <div class="children-medical-crowd-index-wrap-left">
        <el-table class="ms-table" style="width: 100%;" :height="tableMinHeight" :data="dataList" border stripe :row-class-name="tableRowClassName" @row-click="rowDbClick" :row-style="selectedHighlight" highlight-current-row :key="times">
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin: 30px auto !important;" v-if="true" :type="2"></empty-index>
          </template>
          <template v-if="ifPortfolio === 2">
            <el-table-column prop="signTypeName" label="套餐名称" width="200" header-align="center" align="left"></el-table-column>
            <el-table-column prop="sex" label="性别" width="60" header-align="center" align="center">
              <template slot-scope="scope">
                <span>{{ scope.row.sex == codeEnum.CODE_SEX_MAN.key ? '男' : scope.row.sex == codeEnum.CODE_SEX_WOMAN.key ? '女' : '' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="" label="匹配套餐" min-width="220" header-align="center" align="left">
              <template slot-scope="scope">
                <div v-if="scope.row.bhkschList && scope.row.bhkschList.length">
                  <span>{{ commonJs.progListFormatter(scope.row.bhkschList) }}</span>
                </div>
                <span v-else style="font-size: 12px;color: #ff404f;">未匹配</span>
              </template>
            </el-table-column>
            <el-table-column prop="num" label="人数" min-width="80" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          </template>
          <template v-else>
            <el-table-column prop="wrkstaName" label="在岗状态" width="100" header-align="center" align="left"></el-table-column>
            <el-table-column prop="badrsnName" label="危害因素" width="180" header-align="center" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="progName" label="套餐名称" min-width="150" header-align="center" align="left" show-overflow-tooltip>
              <template slot-scope="scope">
                <div v-if="scope.row.bhkschList && scope.row.bhkschList.length">
                  <span>{{ commonJs.progListFormatter(scope.row.bhkschList) }}</span>
                </div>
                <span v-else style="font-size: 12px;color: #ff404f;">未匹配</span>
              </template>
            </el-table-column>
            <el-table-column prop="personNumber" label="人数" width="80" header-align="center" align="center" show-overflow-tooltip></el-table-column>
          </template>
        </el-table>
      </div>
      <div class="children-medical-crowd-index-wrap-right">
        <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: 100%">
          <!-- 套餐信息 -->
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" :rules="rules">
            <el-form-item :label-width="!ifTransfer ? '90px' : '110px'" label="体检套餐">
              <!-- <el-tooltip :content="bhkName" placement="top-start" :disabled="!bhkName"> -->
              <el-input class="ms-input" v-model="bhkName" :style="innerPacakageWidth" placeholder="" readonly></el-input>
              <!-- </el-tooltip> -->
              <el-button class="ms-button ms-button-icon-28" @click="showPackage">套餐</el-button>
            </el-form-item>
            <!-- 非转岗 -->
            <template v-if="!ifTransfer">
              <el-form-item v-if="commonJs.accordPeType(reservationPeType, peProFession) && ifPortfolio === 2" label-width="90px" label="在岗状态" prop="workState" :rules="rules.workState">
                <wrksta-index ref="wrksta" :innerWidth="innerCrowdWidth" @eventWrkstaChange="eventWrkstaChange" key="wrksta"></wrksta-index>
              </el-form-item>
              <el-form-item v-if="commonJs.accordPeType(reservationPeType, peProFession) && ifPortfolio === 1" label-width="90px" label="危害因素匹配">
                <el-input class="ms-textarea ms-textarea-expo" :style="`width: ${innerCrowdWidth}px !important`" type="textarea" v-model="msForm.badrsnNameStr" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="100" clearable readonly></el-input>
              </el-form-item>
              <el-form-item v-if="commonJs.accordPeType(reservationPeType, peProFession)" label-width="90px" label="危害因素类别" prop="badrsnList" :rules="rules.badrsnList" key="new Date()">
                <!-- <el-tooltip :style="`width: ${innerCrowdWidth}px`" :content="badrsn" placement="top-start" :disabled="badrsn === undefined || badrsn === null || badrsn.trim() === ''"> -->
                <hazard-index ref="hazardIndex" :innerWidth="innerCrowdWidth" @eventConfirm="eventHazardConfirm"></hazard-index>
                <!-- </el-tooltip> -->
              </el-form-item>
              <el-form-item v-if="commonJs.accordPeType(reservationPeType, peProFessionOnly)" label-width="90px" label="接触危害因素" prop="expoHazards" :rules="rules.expoHazards">
                <el-input class="ms-textarea ms-textarea-expo" :style="`width: ${innerCrowdWidth}px !important`" type="textarea" v-model="msForm.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="100" clearable></el-input>
              </el-form-item>
              <el-form-item v-if="commonJs.accordPeType(reservationPeType, peRadiation)" label-width="90px" label="放射危害因素" prop="expoRaHazards" :rules="rules.expoRaHazards">
                <el-input class="ms-textarea" :style="`width: ${innerCrowdWidth}px !important`" type="textarea" :autosize="{ minRows: 1, maxRows: 5 }" v-model="msForm.expoRaHazards" placeholder="" :maxlength="1000" clearable></el-input>
              </el-form-item>
            </template>
            <!-- 转岗 -->
            <template v-if="ifTransfer">
              <el-form-item label-width="110px" label="转岗前危害因素" prop="preTransfer.badrsnList" :rules="rules.preBadrsnList">
                <!-- <el-tooltip :content="msForm.preTransfer.badrsn" placement="top-start" :disabled="msForm.preTransfer.badrsn === undefined || msForm.preTransfer.badrsn === null || msForm.preTransfer.badrsn.trim() === ''"> -->
                <hazard-index ref="preHazardIndex" :innerWidth="innerCrowdTransferWidth" @eventConfirm="preEventHazardConfirm"></hazard-index>
                <!-- </el-tooltip> -->
              </el-form-item>
              <el-form-item label-width="110px" label="转岗后危害因素" prop="afterTransfer.badrsnList" :rules="rules.afterBadrsnList">
                <!-- <el-tooltip :content="msForm.afterTransfer.badrsn" placement="top-start" :disabled="msForm.afterTransfer.badrsn === undefined || msForm.afterTransfer.badrsn === null || msForm.afterTransfer.badrsn.trim() === ''"> -->
                <hazard-index ref="afterHazardIndex" :innerWidth="innerCrowdTransferWidth" @eventConfirm="afterEventHazardConfirm"></hazard-index>
                <!-- </el-tooltip> -->
              </el-form-item>
              <!-- 在岗状态 | 接触危害因素 -->
              <el-divider class="children-medical-crowd-index-wrap-right-divider" v-if="msForm.beforeGuard.ifShow || msForm.duringGuard.ifShow || msForm.afterGuard.ifShow || msForm.radiationGuard.ifShow"></el-divider>
              <div class="children-medical-crowd-index-wrap-right-inner" v-if="msForm.beforeGuard.ifShow">
                <div class="children-medical-crowd-index-wrap-right-inner-box">
                  <span class="children-medical-crowd-index-wrap-right-inner-box-subtitle">上岗前危害因素</span>
                  <div class="children-medical-crowd-index-wrap-right-inner-box-content" :style="`width: ${innerCrowdTransferWidth}px !important`" @mouseenter.stop="mouseenterHandler('1', msForm.beforeGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('1')">
                    {{ msForm.beforeGuard.badrsnName }}
                  </div>
                  <div class="box-card" v-if="show1">
                    {{ msForm.beforeGuard.badrsnName }}
                  </div>
                </div>
                <el-form-item label-width="110px" label="接触危害因素" prop="beforeGuard.expoHazards" :rules="rules.beforeExpoHazards">
                  <el-input class="ms-textarea" :style="`width: ${innerCrowdTransferWidth}px !important`" type="textarea" v-model="msForm.beforeGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
                </el-form-item>
              </div>
              <!-- 在岗状态 在岗期间 -->
              <div class="children-medical-crowd-index-wrap-right-inner" v-if="msForm.duringGuard.ifShow">
                <div class="children-medical-crowd-index-wrap-right-inner-box">
                  <span class="children-medical-crowd-index-wrap-right-inner-box-subtitle">在岗期间危害因素</span>
                  <div class="children-medical-crowd-index-wrap-right-inner-box-content" :style="`width: ${innerCrowdTransferWidth}px !important`" @mouseenter.stop="mouseenterHandler('2', msForm.duringGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('2')">
                    {{ msForm.duringGuard.badrsnName }}
                  </div>
                  <div class="box-card" v-if="show2">
                    {{ msForm.duringGuard.badrsnName }}
                  </div>
                </div>
                <el-form-item label-width="110px" label="接触危害因素" prop="duringGuard.expoHazards" :rules="rules.duringExpoHazards">
                  <el-input class="ms-textarea" :style="`width: ${innerCrowdTransferWidth}px !important`" type="textarea" v-model="msForm.duringGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
                </el-form-item>
              </div>
              <!-- 在岗状态 离岗时 -->
              <div class="children-medical-crowd-index-wrap-right-inner" v-if="msForm.afterGuard.ifShow">
                <div class="children-medical-crowd-index-wrap-right-inner-box">
                  <span class="children-medical-crowd-index-wrap-right-inner-box-subtitle">离岗时危害因素</span>
                  <div class="children-medical-crowd-index-wrap-right-inner-box-content" :style="`width: ${innerCrowdTransferWidth}px !important`" @mouseenter.stop="mouseenterHandler('3', msForm.afterGuard.badrsnName)" @mouseleave.stop="mouseleaveHandler('3')">
                    {{ msForm.afterGuard.badrsnName }}
                  </div>
                  <div class="box-card" v-if="show3">
                    {{ msForm.afterGuard.badrsnName }}
                  </div>
                </div>
                <el-form-item label-width="110px" label="接触危害因素" prop="afterGuard.expoHazards" :rules="rules.afterExpoHazards">
                  <el-input class="ms-textarea" :style="`width: ${innerCrowdTransferWidth}px !important`" type="textarea" v-model="msForm.afterGuard.expoHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="1000" clearable></el-input>
                </el-form-item>
              </div>
              <!-- 放射因素 在岗状态 上岗前、离岗时、在岗期间 -->
              <div class="children-medical-crowd-index-wrap-right-inner" v-if="msForm.radiationGuard.ifShow">
                <div class="children-medical-crowd-index-wrap-right-inner-box">
                  <span class="children-medical-crowd-index-wrap-right-inner-box-subtitle">{{ commonJs.workStateFormatter(msForm.radiationGuard.workState) }}放射危害因素</span>
                  <!-- <el-tooltip :content="msForm.radiationGuard.badrsnName" placement="top-start" :disabled="msForm.radiationGuard.badrsnName === undefined || msForm.radiationGuard.badrsnName === null || msForm.radiationGuard.badrsnName.trim() === ''"> -->
                  <div class="children-medical-crowd-index-wrap-right-inner-box-content">
                    {{ msForm.radiationGuard.badrsnName }}
                  </div>
                  <!-- </el-tooltip> -->
                </div>
                <el-form-item label-width="110px" label="接触危害因素" prop="radiationGuard.expoRaHazards" :rules="rules.radiationExpoRaHazards">
                  <el-input class="ms-textarea" :style="`width: ${innerCrowdTransferWidth}px !important`" type="textarea" v-model="msForm.radiationGuard.expoRaHazards" :autosize="{ minRows: 1, maxRows: 5 }" :maxlength="100" clearable></el-input>
                </el-form-item>
              </div>
            </template>
          </el-form>
        </ms-scrollbar-y>
      </div>
    </div>
    <!-- 套餐选择弹框 -->
    <reservation-dialog-plan-index ref="reservationDialogPlan" @eventPlanChange="eventPlanChange" :ifPortfolio="ifPortfolio"></reservation-dialog-plan-index>
  </div>
</template>

<script>
import ReservationDialogPlanIndex from '../../dialog/plan/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common.js'
import { setExposHazards, SetPackageProcess } from '@/views/medical/js/common.js'
import ToolsA from '../../../js/tool'
import Tool from './js/tool'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
export default {
  name: 'ChildrenMedicalCrowdIndex',
  components: { ReservationDialogPlanIndex },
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
      codeEnum: CodeEnum,
      commonJs: CommonJs,
      toolsA: ToolsA,
      tool: Tool,
      isSwitch: false,
      rowIndex: 0,
      row: null,
      dataList: [],
      times: '',
      show1: false,
      show2: false,
      show3: false,
      peProFession: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
      peProFessionOnly: [CodeEnum.PE_PROFESSIONAL.key],
      peRadiation: [CodeEnum.PE_RADIATION.key],
      badrsn: '',
      msForm: {
        workState: '',
        badrsnList: [],
        expoHazards: '',
        expoRaHazards: '',
        badrsnNameStr: '',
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
        workState: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择在岗状态')
            },
            trigger: ['change', 'blur']
          }
        ],
        badrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const str = (value && value.trimStart()) || null
              return this.$msValidate.message(rule, str, callback, '请输入接触危害因素')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoRaHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const str = (value && value.trimStart()) || null
              return this.$msValidate.message(rule, str, callback, '请输入接触危害因素')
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
        afterBadrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素')
            },
            trigger: ['change']
          }
        ]
      },
      // 宽度
      medicalCrowdWidth: 0,
      tableMinHeight: 0,
      planOriginalList: [],
      planBhkList: [],
      plancombiList: [],
      planBhkchgList: [],
      bhkschsignList: [],
      preBadrsnList: [],
      afterBadrsnList: [],
      expoPreBadrsnList: [],
      expoAfterBadrsnList: []
    }
  },
  watch: {
    // 监听套餐原始数据
    planBhkList: {
      handler(newVlue, oldValue) {
        if (newVlue.length && this.dataList && this.dataList.length) {
          this.dataList[this.rowIndex].bhkschList = this.planOriginalList
        }
        // 清除原始套餐数据planSelectList
        Tool.removeplanOriginalList(this)
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.compareSame(this, this.planBhkList, this.reservationBhkschList)) return
        // 赋值vuex中的套餐
        this.$store.commit('RESERVATION_BHKSCH_LIST', newVlue)
        // 赋值vuex中的套餐中的项目组合
        this.$store.commit('RESERVATION_BHKITMCOMBI', {
          bhkschList: this.plancombiList
        })
        // 赋值vuex中的套餐中的收费项目
        this.$store.commit('RESERVATION_CHGITM', { bhkchgList: this.planBhkchgList })
        // 套餐改变之前是否存在职业或放射套餐-是
        if (CommonJs.ifPeBhkSchList(oldValue)) {
          // 清除在岗状态、危害因素、危害因素项目组合
          ToolsA.clearHazardsInfo(this)
        }
        // 套餐改变之后是否存在职业或放射套餐-是
        if (CommonJs.ifPeBhkSchList(newVlue)) {
          // 清除在岗状态、危害因素、危害因素项目组合
          ToolsA.clearHazardsInfo(this)
          // 在岗状态，危害因素赋值
          Tool.setHazardsInfo(this)
        }
        // 清除vuex中的后加的项目组合与套餐中的重复的项目组合
        CommonJs.removeBhkAfterList(this, this.plancombiList, this.afterList, 'RESERVATION_BHKITMCOMBI')
        // 清除vuex中的后加的与套餐中的项目组合重复的项目组合、收费项目
        CommonJs.removechgAfterList(this, this.$store.state.Register.registerChgitm.bhkchgList, this.$store.state.Register.registerChgitm.afterList, 'REGISTER_CHGITM')
        // 清除vuex中的原套餐中的费体检收费项目
        const nonMiffeList = this.$store.state.Reservation.reservationChgitm.nonMiffeList
        CommonJs.removeChgNonMiffList(this, newVlue, nonMiffeList, 'RESERVATION_CHGITM')
        // 判断是切换影响套餐修改还是手动修改的套餐
        if (this.isSwitch) return
        // 清除等价项目组合（替换）
        ToolsA.removeEquivalentList(this)
        // 非转岗
        if (!this.ifTransfer) return
        // 清除vuex中的后加的项目组合不符合要求的在岗状态
        const workInfoList = SetPackageProcess.transferWorkInfoList(this.planOriginalList)
        CommonJs.removeBhkWorkStateAfterList(this, workInfoList, this.afterList, 'RESERVATION_BHKITMCOMBI')
      },
      deep: true
    },
    // 监听vuex中的套餐（rid、套餐名称、体检类型、在岗状态）
    reservationBhkschList: {
      handler(v) {
        if (!v.length && this.dataList && this.dataList.length) {
          this.dataList[this.rowIndex].bhkschList = null
        }
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.compareSame(this, this.planBhkList, this.reservationBhkschList)) return
        // 赋值vuex中的转岗后危害因素集合给原始数据
        this.planBhkList = [...v]
        const newPlanOriginalList = []
        v.forEach(e => {
          const res = this.planOriginalList.find(e1 => e1.rid === e.rid)
          if (res) {
            newPlanOriginalList.push(res)
          }
        })
        this.planOriginalList = newPlanOriginalList
      },
      deep: true
    },
    // 监听原始数据在岗状态 vuex赋值
    'msForm.workState'(newValue) {
      // 清除vuex中的后加的在岗状态不符合的项目组合
      CommonJs.removeAfterWorkState(this, newValue, this.$store.state.Reservation.reservationBhkitmcombi.afterList, 'RESERVATION_BHKITMCOMBI')
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.reservationWorkState) return
      this.$store.commit('RESERVATION_USER_INFO', { workState: newValue })
      // 判断是否存在职业或放射套餐
      if (CommonJs.ifPeBhkSchList(this.$store.state.Reservation.reservationBhkschList)) {
        // 清除所有的vuex中的危害因素
        this.$store.commit('RESERVATION_USER_INFO', { expoHazardsList: [] })
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目
        ToolsA.removePeTypeBhkschList(this, this.reservationPeType, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 清除校验
        Tool.clearValidate(this)
      } else {
        // 调取危害因素获取对应项目组合接口
        ToolsA.getHazardList(this)
      }
      // 清除等价项目组合（替换）
      ToolsA.removeEquivalentList(this)
    },
    // 监听vuex在岗状态 赋值给原始数据
    reservationWorkState(newValue) {
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.msForm.workState || this.ifPortfolio === 1) return
      this.msForm.workState = newValue
      this.$nextTick(() => {
        this.$refs.wrksta && this.$refs.wrksta.setEchoWrkstaCode(newValue)
        this.$refs.msForm.clearValidate([`badrsnList`])
      })
      // 清除校验
      Tool.clearValidate(this)
    },
    // 监听原始数据中危害因素 vuex赋值
    'msForm.badrsnList': {
      handler(v) {
        this.badrsn = v.map(item => item.badrsnName).join('、')
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, v, this.reservationBadrsnList)) return
        this.$store.commit('RESERVATION_USER_INFO', {
          expoHazardsList: CommonJs.hazardsHandler(v)
        })
        ToolsA.removePeTypeBhkschList(this, this.reservationPeType, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 清除等价项目组合（替换）
        ToolsA.removeEquivalentList(this)
        // 调取危害因素获取对应项目组合接口
        ToolsA.getHazardList(this)
        // 清除校验
        Tool.clearValidate(this)
      },
      deep: true
    },
    // 监听vuex中的危害因素，赋值给原始数据
    reservationBadrsnList: {
      handler(v) {
        if (!v.length) {
          this.msForm.expoHazards = ''
          this.msForm.expoRaHazards = ''
        }
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, this.msForm.badrsnList, v)) return
        // 赋值vuex中的危害因素集合去除套餐ID之后给原始数据
        this.msForm.badrsnList = []
        this.msForm.badrsnList = CommonJs.hazardsHandler(v)
        // 危害因素回显、危害因素类别赋值
        this.$nextTick(() => {
          this.$refs.hazardIndex && this.$refs.hazardIndex.setEchoCheckDataCodeList(this.msForm.badrsnList.map(item => item.badrsnCode))
          this.$nextTick(() => {
            this.$refs.msForm.clearValidate([`badrsnList`])
          })
        })
        // 清除校验
        Tool.clearValidate(this)
      },
      deep: true
    },
    // 体检类型
    reservationPeType: {
      handler(v) {
        // 在岗状态组件过滤（职业、放射）
        CommonJs.filterWrkstaList(this, this.reservationPeType, 'wrksta')
        // 职业、放射危害因素组件过滤显示
        CommonJs.filterhazardList(this, this.reservationPeType, 'hazardIndex', ['preHazardIndex', 'afterHazardIndex'])
      },
      immediate: true
    },
    // 转岗
    // 监听转岗前危害因素 vuex赋值
    'msForm.preTransfer.badrsnList': {
      handler(v) {
        this.msForm.preTransfer.badrsn = v.map(item => item.badrsnName).join('、')
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, v, this.beforeExpoHazardsList)) return
        this.$store.commit('RESERVATION_TRANSFER', {
          beforeExpoHazardsList: CommonJs.hazardsHandler(v)
        })
        // 非转岗
        if (!this.ifTransfer) return
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsA.removePeTypeBhkschList(this, this.reservationPeType, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 调取危害因素获取对应项目组合接口
        ToolsA.getHazardList(this)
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
        // 危害因素组件回显
        this.$refs.preHazardIndex && this.$refs.preHazardIndex.setEchoCheckDataCodeList(this.badrsnCodeList(this.msForm.preTransfer.badrsnList))
        // 清除校验
        if (!v || (v && !v.length)) {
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
        this.$store.commit('RESERVATION_TRANSFER', {
          afterExpoHazardsList: CommonJs.hazardsHandler(v)
        })
        // 非转岗
        if (!this.ifTransfer) return
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsA.removePeTypeBhkschList(this, this.reservationPeType, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 调取危害因素获取对应项目组合接口
        ToolsA.getHazardList(this)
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
    }
  },
  computed: {
    // 获取vuex中的体检类型
    reservationPeType() {
      return this.$store.state.Reservation.reservationPeType
    },
    // 获取vuex中是否转岗
    ifTransfer() {
      return this.$store.state.Reservation.reservationIfTransfer
    },
    // 获取套餐宽度
    innerPacakageWidth() {
      if (this.ifTransfer) return `width:${this.innerCrowdWidth - 66}px !important`
      return `width:${this.innerCrowdWidth - 46}px !important`
    },
    // 获取输入框的宽度
    innerCrowdWidth() {
      return this.medicalCrowdWidth - 108
    },
    // 获取转岗输入框宽度
    innerCrowdTransferWidth() {
      return this.medicalCrowdWidth - 128
    },
    // 获取vuex中的性别
    reservationSex() {
      return this.$store.state.Reservation.reservationUserInfo.sex
    },
    // 套餐名称
    bhkName() {
      return (this.planBhkList.length && this.planBhkList.map(e => e.progName).join('、')) || ''
    },
    // 获取vuex中的套餐
    reservationBhkschList() {
      return this.$store.state.Reservation.reservationBhkschList
    },
    // 获取vuex中的在岗状态
    reservationWorkState() {
      return this.$store.state.Reservation.reservationUserInfo.workState
    },
    // 获取vuex中的危害因素
    reservationBadrsnList() {
      return this.$store.state.Reservation.reservationUserInfo.expoHazardsList
    },
    // 获取vuex中转岗前危害因素
    beforeExpoHazardsList() {
      return this.$store.state.Reservation.reservationTransfer.beforeExpoHazardsList
    },
    // 获取vuex中转岗后危害因素
    afterExpoHazardsList() {
      return this.$store.state.Reservation.reservationTransfer.afterExpoHazardsList
    },
    // 获取vuex中的后加的项目组合
    afterList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.afterList
    },
    // 获取vuex中项目组合集合
    duplicateList() {
      return this.$store.state.Reservation.reservationBhkitmcombi.duplicateList
    }
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 获取宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('children-medical-crowd-index-wrap-right'), this.crowdWidth)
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
    // 宽度变化
    crowdWidth(offsetWidth, offsetHeight) {
      this.medicalCrowdWidth = offsetWidth
      this.tableMinHeight = offsetHeight
    },
    // 单击获取详情
    rowDbClick(row) {
      this.isSwitch = true
      // 保存修改
      this.row = row
      // 获取
      this.$emit('changeTableRow')
    },
    // 在岗状态
    eventWrkstaChange() {
      this.isSwitch = true
      this.msForm.workState = (this.$refs.wrksta && this.$refs.wrksta.getWrksta() && this.$refs.wrksta.getWrksta().wrkstaCode) || ''
    },
    // 危害因素
    eventHazardConfirm() {
      this.isSwitch = true
      // 职业、放射危害因素类别
      this.msForm.badrsnList.length = 0
      const badrsnList = (this.$refs.hazardIndex && this.$refs.hazardIndex.getCheckDataList()) || []
      // 原始数据赋值
      this.msForm.badrsnList.push(...CommonJs.hazardsHandler(badrsnList || []))
      // 职业、放射 接触危害因素赋值
      this.msForm.expoHazards = setExposHazards.setHazardsExpos(this.msForm.badrsnList)
      this.msForm.expoRaHazards = setExposHazards.setHazardsExpoRas(this.msForm.badrsnList)
    },
    // 转岗前危害因素 在岗状态：离岗时、在岗期间
    preEventHazardConfirm() {
      // 获取危害因素
      this.msForm.preTransfer.badrsnList = this.$refs.preHazardIndex && this.$refs.preHazardIndex.getCheckDataList()
      this.setPreEventHazard(this.msForm.preTransfer.badrsnList)
    },
    // 转岗后危害因素 在岗状态：上岗前、在岗期间
    afterEventHazardConfirm() {
      // 获取危害因素
      this.msForm.afterTransfer.badrsnList = this.$refs.afterHazardIndex && this.$refs.afterHazardIndex.getCheckDataList()
      this.setAfterEventHazard(this.msForm.afterTransfer.badrsnList)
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
    // 获取危害因素回显badrsnCode
    badrsnCodeList(arr) {
      const badrsnCodeList = []
      if (!arr.length) return badrsnCodeList
      arr.map(item => {
        badrsnCodeList.push(item.badrsnCode)
      })
      return badrsnCodeList
    },
    // 套餐选择
    showPackage() {
      this.isSwitch = false
      this.$store.commit('RESERVATION_USER_INFO', { sex: this.dataList[this.rowIndex].sex || '' })
      this.$refs.reservationDialogPlan.setShow(this.planOriginalList)
    },
    // 获取选择的套餐
    eventPlanChange(bhkList) {
      this.planOriginalList = bhkList
      // 套餐（rid、套餐名称、体检类型、在岗状态）
      this.planBhkList.splice(0, this.planBhkList.length)
      // 套餐项目组合（不去重）
      this.plancombiList = []
      // 套餐收费项目（不去重）
      this.planBhkchgList = []
      // 赋值
      Tool.getPackageData(this, bhkList || [])
    },
    //把每一行的索引放进row
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
    },
    // 选择当前行
    selectedHighlight({ row, rowIndex }) {
      if (this.rowIndex === rowIndex) {
        return {
          'background-color': '#ffd479 !important'
        }
      }
      return ''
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
    // 父组件调用，获取人群分类套餐信息
    setBhkschsignList(bhkschsignList, index) {
      // 先清除表单校验
      Tool.clearValidate(this)
      this.bhkschsignList = bhkschsignList || []
      this.dataList = []
      this.rowIndex = index || 0
      if (!bhkschsignList || !bhkschsignList.length) return
      bhkschsignList.map(item => {
        this.dataList.push(JSON.parse(JSON.stringify(item)))
      })
      const sex = this.dataList[this.rowIndex].sex || ''
      // 设置vuex中性别
      this.$store.commit('RESERVATION_USER_INFO', { sex: sex })
      // 没有套餐
      if (!this.dataList[0]?.bhkschList || (this.dataList[0].bhkschList && !this.dataList[0].bhkschList.length)) return
      // 默认选中第一个
      if (this.rowIndex === 0) {
        const arr = []
        arr.push(...this.dataList[0].bhkschList)
        this.eventPlanChange(arr)
      }
    },
    // 父组件调用，获取人群分类套餐信息
    setBadrsnsignBadrsnList(bhkschsignList, index) {
      // 先清除表单校验
      Tool.clearValidate(this)
      this.bhkschsignList = bhkschsignList || []
      this.dataList = []
      this.rowIndex = index || 0
      if (!bhkschsignList || !bhkschsignList.length) return
      bhkschsignList.forEach(item => {
        this.dataList.push(JSON.parse(JSON.stringify(item)))
      })
      // 默认选中第一个
      if (this.rowIndex === 0) {
        this.msForm.workState = this.dataList[0].wrksta.wrkstaCode
        this.msForm.badrsnList = this.dataList[0].badrsnList
        this.$refs.hazardIndex && this.$refs.hazardIndex.setEchoCheckDataCodeList(this.msForm.badrsnList.map(item => item.badrsnCode))
        this.msForm.badrsnNameStr = this.dataList[0].badrsnNameStr
        this.msForm.expoHazards = this.msForm.badrsnList
          .filter(badrsn => badrsn.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
          ?.map(item => item.badrsnName)
          ?.join('、')
        this.msForm.expoRaHazards = this.msForm.badrsnList
          .filter(badrsn => badrsn.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
          ?.map(item => item.badrsnName)
          ?.join('、')
        const arr = []
        arr.push(...this.dataList[0].bhkschList)
        this.eventPlanChange(arr)
      }
    },
    // 父组件调取，获取收费项目 切换人群分类，保存当前修改信息
    setChangeSaveInfo(bhkchgList) {
      // 先清除表单校验
      Tool.clearValidate(this)
      // 保存当前分类的套餐、项目组合、收费项目信息
      Tool.saveInfo(this, bhkchgList)
      // 清除vuex中的信息
      ToolsA.clearVuex(this)
      // 展示
      Tool.editModify(this)
      const sex = this.dataList[this.rowIndex].sex
      // 设置vuex中性别
      this.$store.commit('RESERVATION_USER_INFO', { sex: sex })
    },
    // 父组件调用，获取人群分类信息
    getDataList(bhkchgList) {
      Tool.saveCurrentInfo(this, bhkchgList)
      // 校验必填
      if (!Tool.formValidate(this)) return
      // 套餐匹配
      if (this.ifPortfolio === 2) return this.dataList
      // 在岗状态+危害因素
      const settMethod = this.$store.state.Registration.registrationSettMethod
      const dataList = this.dataList.map(item => {
        if (item.bhkcombiList !== undefined) return item
        return this.handlerHazards(item, settMethod)
      })
      return dataList
    },
    handlerHazards(item, settMethod) {
      item.bhkcombiList = item.basicBhkitmcombiList.map(e => {
        const obj = {
          rid: e.rid,
          chgitmList: e.chgitmList,
          workInfoList: e.peTypeList.map(peType => ({ peType, workState: item.wrksta.wrkstaCode })),
          settMethod: settMethod,
          num: e.num,
          pyxName: e.pyxName,
          bhkitmcombiName: e.bhkitmcombiName,
          bhkitmcombiCode: e.bhkitmcombiCode,
          sex: e.sex || '',
          originalPrice: e.originalPrice,
          agreeAmount: e.originalPrice,
          ifEnable: e.ifEnable,
          ifIncludeNotEnableChgitm: e.ifIncludeNotEnableChgitm,
          ifMust: e.ifMust,
          ifImportant: e.ifImportant,
          ifHazard: true,
          ifBeReplaced: false,
          ifBeEqu: false,
          ifEqu: false,
          upBhkitmcombiCode: e.upBhkitmcombiCode
        }
        return obj
      })
      const arr = []
      arr.push(...this.mergeChgitmList(this.commonJs.chargeSettmethods(item.bhkcombiList)))
      const sortArr = arr.sort(this.commonJs.dichotomySort('num'))
      item.bhkchgList = this.uniqueChg(sortArr)
      item.workInfoList = this.reservationPeType.map(e => {
        if (!this.peProFession.includes(e)) return { peType: e }
        const workInfo = {
          peType: e,
          workState: item.wrksta.wrkstaCode
        }
        if (e === CodeEnum.PE_RADIATION.key) {
          workInfo.badrsnList = item.badrsnList.filter(badrsn => badrsn.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
          workInfo.expoRaHazards = workInfo.badrsnList.map(item => item.badrsnName)?.join('、') || ''
        } else {
          workInfo.badrsnList = item.badrsnList.filter(badrsn => badrsn.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
          workInfo.expoHazards = workInfo.badrsnList.map(item => item.badrsnName).join('、')
        }
        return workInfo
      })
      return item
    },
    // 父组件调用，获取岗位信息
    getWorkInfoList() {
      return Tool.handlerWorkInfoList(this)
    },
    // 父组件调用，获取危害因素
    getHazardList() {
      const workInfoList = Tool.handlerWorkInfoList(this)
      const hazardList = workInfoList.filter(item => item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key)
      return hazardList
    },
    // 收费项目合并去重
    uniqueChg(arr) {
      const temp = []
      for (let i = 0, len = arr.length; i < len; i++) {
        // 根据收费项目rid去重
        const index = temp.findIndex(item => item.rid === arr[i].rid)
        if (index === -1) {
          arr[i].amoutReceivable = Number(arr[i].amoutReceivable || 0)
          temp.push(JSON.parse(JSON.stringify(arr[i])))
          continue
        } else {
          // 体检费用去重
          temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
          if (arr[i].ifMefee) {
            //结算、合成通知单，保留其价格其他状态合并
            this.mefeeBbhkchgList(temp[index], arr[i])
          } else {
            // 非体检费的合并且去重：数量相加、金额相加
            // 收费方式
            temp[index].bhkschRid = temp[index].bhkschRid + ',' + arr[i].bhkschRid
            temp[index].settMethod = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].settMethod : Number(temp[index].averageReceivable) === Number(arr[i].averageReceivable) && ~~temp[index].settMethod === CodeEnum.PAY_PACKAGE.key ? temp[index].settMethod : arr[i].settMethod
            temp[index].ifSett = temp[index].ifSett ? temp[index].ifSett : arr[i].ifSett
            temp[index].ifChgdhx = temp[index].ifChgdhx ? temp[index].ifChgdhx : arr[i].ifChgdhx
            temp[index].cnum = ~~temp[index].cnum + ~~arr[i].cnum
            temp[index].freeCnum = ~~temp[index].freeCnum + ~~arr[i].freeCnum
            temp[index].averageAgreeAmount = Number(temp[index].averageAgreeAmount) < Number(arr[i].averageAgreeAmount) ? temp[index].averageAgreeAmount : arr[i].averageAgreeAmount
            temp[index].agreeAmount = new BigNumber(temp[index].averageAgreeAmount).times(new BigNumber(temp[index].cnum)).toFormat(2)
            temp[index].averageReceivable = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].averageReceivable : arr[i].averageReceivable
            temp[index].amoutReceivable = new BigNumber(temp[index].averageReceivable).times(~~temp[index].cnum - (~~temp[index].freeCnum || 0)).toFormat(2)
            temp[index].averageReduAmount = Number(temp[index].averageReduAmount) < Number(arr[i].averageReduAmount) ? temp[index].averageReduAmount : arr[i].averageReduAmount
            temp[index].reduAmount = new BigNumber(temp[index].averageReduAmount).times(new BigNumber(temp[index].cnum)).toFormat(2)
          }
        }
      }
      return temp
    },
    // 体检费合并
    mefeeBbhkchgList(item1, item2) {
      // 免费数量
      item1.freeCnum = ~~item2.freeCnum !== 0 ? item2.freeCnum : item1.freeCnum || 0
      //结算、合成通知单，保留其价格其他状态合并
      item1.ifSett = item2.ifSett ? item2.ifSett : item1.ifSett
      item1.ifChgdhx = item2.ifChgdhx ? item2.ifChgdhx : item1.ifChgdhx
      // 收费方式
      item1.settMethod = item2.ifSett || item2.ifChgdhx ? item2.settMethod : item1.ifSett || item1.ifChgdhx ? item1.settMethod : Number(item2.agreeAmount || 0) > Number(item1.agreeAmount || 0) ? item1.settMethod : Number(item2.agreeAmount || 0) === Number(item1.agreeAmount || 0) && ~~item1.settMethod === CodeEnum.PAY_PACKAGE.key ? item1.settMethod : item2.settMethod
      // 协议价格
      item1.agreeAmount = item2.ifSett || item2.ifChgdhx ? Number(item2.agreeAmount || 0) : item1.ifSett || item1.ifChgdhx ? Number(item1.agreeAmount || 0) : Number(item2.agreeAmount || 0) > Number(item1.agreeAmount || 0) ? Number(item1.agreeAmount || 0) : Number(item2.agreeAmount || 0)
      // 应收价格
      item1.amoutReceivable = item2.ifSett || item2.ifChgdhx ? Number(item2.amoutReceivable || 0) : item1.ifSett || item1.ifChgdhx ? Number(item1.amoutReceivable || 0) : Number(item2.amoutReceivable || 0) > Number(item1.amoutReceivable || 0) ? Number(item1.amoutReceivable || 0) : Number(item2.amoutReceivable || 0)
    },
    // 合并项目组合中的收费项目
    mergeChgitmList(chgitmList) {
      if (!chgitmList.length) return []
      const arr = []
      chgitmList.map(item => {
        if (item.chgitmList && item.chgitmList.length) {
          item.chgitmList.map(item1 => {
            item1.bhkitmcombiId = item.rid
            item1.cnum = 1
            item1.agreeAmount = item1.agreeAmount || item1.amouMoney
            item1.averageAgreeAmount = item1.agreeAmount
            item1.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
            item1.averageReceivable = item1.amoutReceivable
            item1.reduDiscnt = item1.reduDiscnt || 0
            item1.reduAmount = item1.reduAmount || 0
            item1.averageReduAmount = item1.reduAmount || 0
            arr.push(item1)
          })
        }
      })
      return arr
    }
  },
  beforeDestroy() {
    // 清空数组
    this.dataList && this.dataList.splice(0, this.dataList.length)
    this.msForm.badrsnList && this.msForm.badrsnList.splice(0, this.msForm.badrsnList.length)
    this.planOriginalList && this.planOriginalList.splice(0, this.planOriginalList.length)
    this.planBhkList && this.planBhkList.splice(0, this.planBhkList.length)
    this.plancombiList && this.plancombiList.splice(0, this.plancombiList.length)
    this.planBhkchgList && this.planBhkchgList.splice(0, this.planBhkchgList.length)
    this.bhkschsignList && this.bhkschsignList.splice(0, this.bhkschsignList.length)
  }
}
</script>

<style lang="less" scoped>
.children-medical-crowd-index {
  height: 40%;
  min-height: 200px;
  &-wrap {
    display: flex;
    height: calc(100% - 30px);
    &-left,
    &-right {
      width: 50%;
      background: #f2f7f9 !important;
      /deep/.ms-textarea.ms-textarea-expo .el-textarea__inner {
        overflow-y: auto !important;
      }
    }
    &-left {
      border-right: 1px solid #c6cfde;
      /deep/.ms-table {
        &::before {
          height: 1px !important;
          background-color: #e3e7ed;
        }
      }
    }
    &-right {
      box-sizing: border-box;
      padding: 8px 0;
      &-divider {
        margin: 0 0 8px !important;
        background: #c6cfde;
      }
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
    .ms-button-icon-28 {
      margin-left: 4px;
      & > :first-child {
        color: var(--buttonTextIcon28Color) !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
