<template>
  <!-- 电测听录入 -->
  <div class="electric-listen-index" style="position: absolute;left:-99999px;z-index: -200;width: 100%">
    <!--电测听数据组件-->
    <el-row style="min-height: 310px;">
      <!--右耳-->
      <el-col :span="12" style="background-color:#FFF;" :style="{ 'border-right': ifChange ? 'none' : '1px solid #C6CFDE', 'border-left': ifChange ? '1px solid #C6CFDE' : 'none' }" :class="[ifChange ? 'fr' : '']">
        <div style="padding-top: 5px;padding-left:18px"><span class="ear-content">右耳(修正前)</span></div>
        <div :style="ifEnlarge ? 'margin: auto;' : 'max-width:480px;margin: auto;'">
          <two-electroaudiometry-index ref="rightElectroaudiometry" :frequencyList="frequencyList" @redrawOk="clickElectroaudioIndex" style="width: 100%;" :ifPreciseDecibelLine="true" v-model="electricListenForm.rightEarData" :earType="1" :disabled="!tableDataEdit"></two-electroaudiometry-index>
        </div>
      </el-col>
      <el-col :span="12" style="background-color:#FFF;">
        <div style="padding-top:5px!important;padding-left:18px;"><span class="ear-content">左耳(修正前)</span></div>
        <div :style="ifEnlarge ? 'margin: auto;' : 'max-width:480px;margin: auto;'">
          <two-electroaudiometry-index ref="leftElectroaudiometry" :frequencyList="frequencyList" @redrawOk="clickElectroaudioIndex" style="width: 100%;" :ifPreciseDecibelLine="true" v-model="electricListenForm.leftEarData" :earType="0" :disabled="!tableDataEdit"></two-electroaudiometry-index>
        </div>
      </el-col>
    </el-row>
    <el-row style="min-height: 310px;" :class="[!isShowRevisedSvg ? 'is-show-svg' : '']">
      <!--右耳-->
      <el-col :span="12" style="background-color:#FFF;" :style="{ 'border-right': ifChange ? 'none' : '1px solid #C6CFDE', 'border-left': ifChange ? '1px solid #C6CFDE' : 'none' }" :class="[ifChange ? 'fr' : '']">
        <div style="padding-top: 5px;padding-left:18px"><span class="ear-content">右耳(修正后)</span></div>
        <div :style="ifEnlarge ? 'margin: auto;' : 'max-width:480px;margin: auto;'">
          <two-electroaudiometry-index ref="rightElectroaudiometry2" :frequencyList="frequencyList" @redrawOk="clickElectroaudioIndex" style="width: 100%;" :ifPreciseDecibelLine="true" v-model="electricListenForm.rightEarData" :earType="1" :disabled="true" :isRevised="true"></two-electroaudiometry-index>
        </div>
      </el-col>
      <el-col :span="12" style="background-color:#FFF;">
        <div style="padding-top:5px!important;padding-left:18px;"><span class="ear-content">左耳(修正后)</span></div>
        <div :style="ifEnlarge ? 'margin: auto;' : 'max-width:480px;margin: auto;'">
          <two-electroaudiometry-index ref="leftElectroaudiometry2" :frequencyList="frequencyList" @redrawOk="clickElectroaudioIndex" style="width: 100%;" :ifPreciseDecibelLine="true" v-model="electricListenForm.leftEarData" :earType="0" :disabled="true" :isRevised="true"></two-electroaudiometry-index>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

export default {
  name: 'electricListenIndex',
  components: {},
  props: {
    isDefault: {
      type: Boolean,
      default: true
    },
    ifCorrect: {},
    ifExchange: {},
    ifNegativeNum: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      selectConclusionRef: 'selectConclusionRef' + this.$msSystem.uuid(),
      CodeEnum: CodeEnum,
      // 表格数据是否可编辑
      tableDataEdit: true,
      // 科室结论是否可编辑
      organSumEdit: true,
      watchMark: false,
      // 历史折叠面板标记
      ifHisCollapse: true,
      // 脚本文本
      scriptText: '',
      // 选中脚本rid
      selectScriptRid: '',
      // 电测听默认配置
      frequencyList: [],
      // 电测听表单
      electricListenForm: {
        // 体检信息Id
        bhkId: '',
        // 体检人员Id
        empId: '',
        // 右耳骨导勾选
        rightCheckMark: false,
        // 左耳骨导勾选
        leftCheckMark: false,
        // 右骨导初始数据
        rightBoneGuideList: [],
        // 右耳
        rightEarData: {
          airConductionList: [],
          boneGuideList: []
        },
        // 左耳骨导初始数据
        leftBoneGuideList: [],
        // 左耳
        leftEarData: {
          airConductionList: [],
          boneGuideList: []
        },
        // 检查值
        checkValue: {},
        // 检查值配置信息
        parameterDctList: [],
        // 依照项目编码进行分组
        parameterDctInfo: {},
        // 体检类型
        peTypeList: [],
        // 科室结论
        organSummary: '',
        // 体检结论明细
        flwcntConcDetailList: [],
        dctdataList: [],
        annexList: [],
        // 体检项目信息
        bhksubList: [],
        // 科室信息
        deptInfo: {},
        tdTjFlwcnt: {},
        ifContainGd: false
      },
      //缺项或者延期
      delayOrMiss: '',
      delayDate: '',
      conclusionList: [], //电测听模板选择
      // 表单校验
      electricListenFormRules: {
        organSummary: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '检查结论不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      // 历史记录接口
      historyDataList: [],
      // 电测听详情
      dctdata: {
        flwcnt: {
          ifExve: false
        }
      },
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      // 是否放大
      ifEnlarge: false,
      // 页面初始数据
      oldDataText: '',
      // 是否显示修正后的图
      isShowRevisedSvg: false,
      ifChange: false,
      missDelayDefaultDes: {}
    }
  },
  watch: {
    'electricListenForm.rightEarData': {
      handler() {
        if (this.watchMark) {
          this.calculationRules()
        }
      },
      deep: true,
      immediate: true
    },
    'electricListenForm.leftEarData': {
      handler() {
        if (this.watchMark) {
          this.calculationRules()
        }
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    }
  },
  methods: {
    /**
     * 获取电测听结论模板
     * bhkId 体检信息id
     */
    getElectricConclusionTem(bhkId) {
      return new Promise((resolve, reject) => {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/getParameterConcListByBhkId-1',
          { bhkId },
          true,
          true,
          async data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return reject([])
            const filterParameterConcList = data.parameterConcList.filter(e => e.ifEnable)
            this.conclusionList = filterParameterConcList || []
            await this.$nextTick()
            this.$refs[this.selectConclusionRef] && this.$refs[this.selectConclusionRef].setDataList(this.conclusionList)
            resolve(this.conclusionList)
          },
          error => {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message('网络连接失败', 'error')
          }
        )
      })
    },
    /**
     * 初始化电测听组件数据
     */
    async setElectricListenData(data2, bhkId) {
      const data = JSON.parse(JSON.stringify(data2))
      this.watchMark = false
      this.electricListenForm.bhkId = data.bhkId
      this.electricListenForm.empId = data.empId
      this.electricListenForm.deptInfo = data.deptInfo
      this.electricListenForm.dctdataList = data.dctdataList
      this.electricListenForm.annexList = data.annexList
      this.electricListenForm.leftCheckMark = data.leftCheckMark
      this.electricListenForm.rightCheckMark = data.rightCheckMark
      this.electricListenForm.flwcntConcDetailList = data.flwcntConcDetailList
      this.electricListenForm.peTypeList = data.peTypeList
      this.parameterDctList = data.parameterDctList || []
      this.historyDataList = data.historyDataList
      this.electricListenForm.tdTjFlwcnt = data.tdTjFlwcnt
      this.electricListenForm.ifContainGd = data.ifContainGd
      this.oldDataText = ''
      // 初始化表格数据
      this.initDctData()
      // 初始化检查值
      this.initCheckValue()
      if (this.electricListenForm.tdTjFlwcnt.ifExve) {
        this.tableDataEdit = false
        this.organSumEdit = false
      } else {
        this.organSumEdit = true
        if (this.electricListenForm.tdTjFlwcnt.ifMissItem || this.electricListenForm.tdTjFlwcnt.ifDelay) {
          this.tableDataEdit = false
          this.delayOrMiss = this.electricListenForm.tdTjFlwcnt.ifMissItem ? 0 : 1
          this.delayDate = this.electricListenForm.tdTjFlwcnt.delayDate
        } else {
          this.tableDataEdit = true
          this.delayOrMiss = ''
          this.delayDate = ''
        }
      }
      // 获取电测听结论模板（适配危害因素）
      try {
        // await this.getElectricConclusionTem(bhkId)
        this.scriptText = this.conclusionList[0]?.concJb
        // 如果检查结论为空则自动生成检查值和检查结论
        if (this.electricListenForm.flwcntConcDetailList.length === 0) {
          this.electricListenForm.peTypeList.forEach(peType => {
            this.electricListenForm.flwcntConcDetailList.push({
              peType: peType,
              organSummary: ''
            })
          })
          this.calculationRules()
        } else {
          this.initOrganSummary()
        }
      } catch (error) {
        // this.$msSystem.message('请配置电测听模板', 'error')
      }

      // 获取是否存在电测听脚本
      // Tools.parameterConcList(this, CodeEnum.SCRIPT_TYPE_LISTEN.key, data => {
      //   this.scriptText = data.concJb
      //   // 如果检查结论为空则自动生成检查值和检查结论
      //   if (this.electricListenForm.flwcntConcDetailList.length === 0) {
      //     this.electricListenForm.peTypeList.forEach(peType => {
      //       this.electricListenForm.flwcntConcDetailList.push({
      //         peType: peType,
      //         organSummary: ''
      //       })
      //     })
      //     this.calculationRules()
      //   } else {
      //     this.initOrganSummary()
      //   }
      // })
      if (this.electricListenForm.tdTjFlwcnt.ifMissItem || this.electricListenForm.tdTjFlwcnt.ifDelay) {
        this.setTableDataValue(false)
      }
      this.$nextTick(() => {
        // this.$refs['electricListenForm'].clearValidate()
        this.watchMark = true
        // 重新连接仪器
        this.$emit('resetInstment')
      })
    },
    /**
     * 选择结论模板
     */
    changeConclusion() {
      const data = this.$refs[this.selectConclusionRef] && this.$refs[this.selectConclusionRef].getData()
      this.scriptText = data?.concJb || ''
      this.calculationRules()
    },
    /**
     * 初始化表格数据
     * isDefault:是否改为默认值
     */
    initDctData() {
      // 左耳气导
      const leftAirConductionList = []
      // 左耳骨导
      const leftBoneGuideList = []
      // 右耳气导
      const rightAirConductionList = []
      // 右耳骨导
      const rightBoneGuideList = []
      // 右耳骨导初始数据
      const rightBoneGuideInitList = []
      // 左耳骨导初始数据
      const leftBoneGuideInitList = []
      this.electricListenForm.dctdataList.forEach(item => {
        // 0、左耳，1、右耳
        if (item.ear === 0) {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 默认值
            const defaultValue = item.bhkitm.defaultValue
            // 根据参数判断空值是否需要默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', defaultValue)
              this.updateXzyl(item, item.yl)
            }
            leftAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.electricListenForm.leftCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              leftBoneGuideList.push({
                rid: item.rid,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            leftBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        } else {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 判断非空音量是否为空如果为空赋检测项目的默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', item.bhkitm.defaultValue)
              this.updateXzyl(item, item.yl)
            }
            rightAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.electricListenForm.rightCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              rightBoneGuideList.push({
                rid: item.rid || null,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            rightBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        }
      })
      // 电测听默认配置
      this.frequencyList = leftAirConductionList.map(e => e.frequency)
      this.electricListenForm.leftEarData.airConductionList = leftAirConductionList
      this.electricListenForm.leftEarData.boneGuideList = leftBoneGuideList
      this.electricListenForm.rightEarData.airConductionList = rightAirConductionList
      this.electricListenForm.rightEarData.boneGuideList = rightBoneGuideList
      this.electricListenForm.rightBoneGuideList = rightBoneGuideInitList
      this.electricListenForm.leftBoneGuideList = leftBoneGuideInitList
      // 传给父组件
      this.$emit('changeFrequency', this.frequencyList)
    },

    /**
     * 更新修改音量
     * 修正音量 = 音量 - 修正系数
     */
    updateXzyl(item, value) {
      if ((value || value === 0) && value !== '-') {
        // 判断是否修正后可为负值
        let calcXzyl, ifQualified
        if (this.ifNegativeNum) {
          calcXzyl = value - Number(item.xzxs)
          ifQualified = ((item.bhkitm.minValue && Number(calcXzyl) < item.bhkitm.minValue) || (item.bhkitm.maxValue && Number(calcXzyl) > Number(item.bhkitm.maxValue))) && Number(calcXzyl) >= 0
        } else {
          calcXzyl = value - Number(item.xzxs) < 0 ? 0 : value - Number(item.xzxs)
          ifQualified = (item.bhkitm.minValue && Number(calcXzyl) < item.bhkitm.minValue) || (item.bhkitm.maxValue && Number(calcXzyl) > Number(item.bhkitm.maxValue))
        }
        this.$set(item, 'xzyl', calcXzyl)
        this.$set(item, 'ifQualified', !ifQualified)
      } else {
        this.$set(item, 'xzyl', '')
      }
    },

    /**
     * 初始化检查值
     */
    initCheckValue() {
      // 计算项目分组
      const dctMap = Object.fromEntries(this.parameterDctList.map(item => [item.contType + ',' + item.testtype, item]))
      //左耳气导语频
      const item17Air = dctMap[CodeEnum.CONT_TYPE_28.key + ',0']
      if (item17Air) {
        this.$set(this.electricListenForm.checkValue, 'leftYuPing', item17Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftYuPingYc', !item17Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftYuPingShow', false)
      }
      //左耳骨导语频
      const item17Bone = dctMap[CodeEnum.CONT_TYPE_28.key + ',1']
      if (item17Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPing', item17Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingYc', !item17Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingShow', false)
      }

      //右耳气导语频
      const item18Air = dctMap[CodeEnum.CONT_TYPE_29.key + ',0']
      if (item18Air) {
        this.$set(this.electricListenForm.checkValue, 'rightYuPing', item18Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightYuPingYc', !item18Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', false)
      }
      //右耳骨导语频
      const item18Bone = dctMap[CodeEnum.CONT_TYPE_29.key + ',1']
      if (item18Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPing', item18Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingYc', !item18Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingShow', false)
      }

      //双耳气导高频
      const item19Air = dctMap[CodeEnum.CONT_TYPE_30.key + ',0']
      if (item19Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPing', item19Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPingYc', !item19Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', false)
      }
      //双耳骨导高频
      const item19Bone = dctMap[CodeEnum.CONT_TYPE_30.key + ',1']
      if (item19Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPing', item19Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingYc', !item19Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingShow', false)
      }

      //双耳气导语频
      const item20Air = dctMap[CodeEnum.CONT_TYPE_31.key + ',0']
      if (item20Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralYuPing', item20Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingYc', !item20Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingShow', false)
      }
      //双耳骨导语频
      const item20Bone = dctMap[CodeEnum.CONT_TYPE_31.key + ',1']
      if (item20Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPing', item20Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingYc', !item20Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingShow', false)
      }

      //左耳气导加权
      const item21Air = dctMap[CodeEnum.CONT_TYPE_21.key + ',0']
      if (item21Air) {
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuan', item21Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanYc', !item21Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanShow', false)
      }
      //左耳骨导加权
      const item21Bone = dctMap[CodeEnum.CONT_TYPE_21.key + ',1']
      if (item21Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuan', item21Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanYc', !item21Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanShow', false)
      }

      //右耳气导加权
      const item22Air = dctMap[CodeEnum.CONT_TYPE_22.key + ',0']
      if (item22Air) {
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuan', item22Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanYc', !item22Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanShow', false)
      }
      //右耳骨导加权
      const item22Bone = dctMap[CodeEnum.CONT_TYPE_22.key + ',1']
      if (item22Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuan', item22Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanYc', !item22Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanShow', false)
      }

      //左耳气导平均
      const item23Air = dctMap[CodeEnum.CONT_TYPE_23.key + ',0']
      if (item23Air) {
        this.$set(this.electricListenForm.checkValue, 'leftPingJun', item23Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftPingJunYc', !item23Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftPingJunShow', false)
      }
      //左耳骨导平均
      const item23Bone = dctMap[CodeEnum.CONT_TYPE_23.key + ',1']
      if (item23Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJun', item23Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunYc', !item23Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunShow', false)
      }

      //右耳气导平均
      const item24Air = dctMap[CodeEnum.CONT_TYPE_24.key + ',0']
      if (item24Air) {
        this.$set(this.electricListenForm.checkValue, 'rightPingJun', item24Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightPingJunYc', !item24Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightPingJunShow', false)
      }
      //右耳骨导平均
      const item24Bone = dctMap[CodeEnum.CONT_TYPE_24.key + ',1']
      if (item24Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJun', item24Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunYc', !item24Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunShow', false)
      }

      //双耳气导平均
      const item25Air = dctMap[CodeEnum.CONT_TYPE_25.key + ',0']
      if (item25Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralPingJun', item25Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunYc', !item25Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunShow', false)
      }
      //双耳骨导平均
      const item25Bone = dctMap[CodeEnum.CONT_TYPE_25.key + ',1']
      if (item25Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJun', item25Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunYc', !item25Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunShow', false)
      }

      //左耳气导高频
      const item26Air = dctMap[CodeEnum.CONT_TYPE_26.key + ',0']
      if (item26Air) {
        this.$set(this.electricListenForm.checkValue, 'leftGaoPing', item26Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingYc', !item26Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingShow', false)
      }
      //左耳骨导高频
      const item26Bone = dctMap[CodeEnum.CONT_TYPE_26.key + ',1']
      if (item26Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPing', item26Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingYc', !item26Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingShow', false)
      }

      //右耳气导高频
      const item27Air = dctMap[CodeEnum.CONT_TYPE_27.key + ',0']
      if (item27Air) {
        this.$set(this.electricListenForm.checkValue, 'rightGaoPing', item27Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingYc', !item27Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingShow', false)
      }
      //右耳骨导高频
      const item27Bone = dctMap[CodeEnum.CONT_TYPE_27.key + ',1']
      if (item27Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPing', item27Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingYc', !item27Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingShow', false)
      }
    },

    /**
     * 初始化科室结论
     */
    initOrganSummary() {
      // 电测听所有的体检类型存的结论都相同
      const flwcntConcDetailList = this.electricListenForm.flwcntConcDetailList
      this.electricListenForm.organSummary = flwcntConcDetailList.length > 0 ? flwcntConcDetailList[0].organSummary : ''
      this.dataAssembly()
    },

    /**
     * 改变科室结论
     */
    changeOrganSummary() {
      this.electricListenForm.flwcntConcDetailList.forEach(conc => {
        conc.organSummary = this.electricListenForm.organSummary
      })
      this.dataAssembly()
    },

    /**
     * 保存
     */
    save() {
      this.submit(false)
    },
    // 图片预览
    getImgList(annexList) {
      if (!annexList || !annexList.length) {
        return
      }
      const compareImgList = annexList.map(item => {
        return { url: this.file + item.annexPath }
      })
      this.$refs['compareIndex'].setData(compareImgList)
    },

    /**
     * 左耳骨导复选框事件
     */
    leftChange(row) {
      // 勾选时赋默认值，不勾选清空
      if (row) {
        this.electricListenForm.leftEarData.boneGuideList = JSON.parse(JSON.stringify(this.electricListenForm.leftBoneGuideList))
        this.electricListenForm.leftEarData.boneGuideList.forEach(item => {
          this.$set(item, 'decibel', item.bhkitm.defaultValue || '')
          this.updateXzyl(item, item.decibel)
          this.$set(item, 'shield', false)
          this.$set(item, 'noReaction', false)
        })
      } else {
        this.electricListenForm.leftEarData.boneGuideList = []
      }
    },
    /**
     * 右耳骨导复选框事件
     */
    rightChange(row) {
      // 勾选时赋默认值，不勾选清空
      if (row) {
        this.electricListenForm.rightEarData.boneGuideList = JSON.parse(JSON.stringify(this.electricListenForm.rightBoneGuideList))
        this.electricListenForm.rightEarData.boneGuideList.forEach(item => {
          this.$set(item, 'decibel', item.bhkitm.defaultValue || '')
          this.updateXzyl(item, item.decibel)
          this.$set(item, 'shield', false)
          this.$set(item, 'noReaction', false)
        })
      } else {
        this.electricListenForm.rightEarData.boneGuideList = []
      }
    },
    /**
     * 检查值计算规则
     */
    calculationRules() {
      const calcObj = {}
      // 右耳气导
      this.electricListenForm.rightEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          this.updateXzyl(item, item.decibel)
          calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
        }
      })
      // 右耳骨导
      if (this.electricListenForm.rightEarData.boneGuideList.length > 0) {
        this.electricListenForm.rightEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.updateXzyl(item, item.decibel)
            calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
          }
        })
      } else {
        this.electricListenForm.rightBoneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.updateXzyl(item, item.decibel)
            calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
          }
        })
      }
      // 左耳气导
      this.electricListenForm.leftEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          this.updateXzyl(item, item.decibel)
          calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
        }
      })
      // 左耳骨导
      if (this.electricListenForm.leftEarData.boneGuideList.length > 0) {
        this.electricListenForm.leftEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.updateXzyl(item, item.decibel)
            calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
          }
        })
      } else {
        this.electricListenForm.leftBoneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.updateXzyl(item, item.decibel)
            calcObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.xzyl || 0
          }
        })
      }
      // 计算检查值
      this.parameterDctList.map(itemDct => {
        if (itemDct && itemDct.bhkitm) {
          const data = this.evalCheckValue(calcObj, itemDct.bhkitm.calcFormula)
          if (data || data === 0) {
            let ifyc
            if (this.ifNegativeNum) {
              ifyc = ((itemDct.bhkitm.minValue && Number(data) < itemDct.bhkitm.minValue) || (itemDct.bhkitm.maxValue && Number(data) > Number(itemDct.bhkitm.maxValue))) && Number(data) >= 0
            } else {
              ifyc = (itemDct.bhkitm.minValue && Number(data) < itemDct.bhkitm.minValue) || (itemDct.bhkitm.maxValue && Number(data) > Number(itemDct.bhkitm.maxValue))
            }
            this.$set(itemDct, 'value', data)
            this.$set(itemDct, 'ifQualified', !ifyc)
          } else {
            this.$set(itemDct, 'value', '')
            this.$set(itemDct, 'ifQualified', true)
          }
          calcObj[itemDct.bhkitm.bhkitmName + ':' + itemDct.bhkitm.bhkitmCode] = data || 0
        }
      })
      // 检查值页面回显
      this.initCheckValue()
      let initScript = this.scriptText
      if (initScript) {
        initScript = initScript.replaceAll('「骨导」', this.electricListenForm.rightCheckMark || this.electricListenForm.leftCheckMark)
        Tools.executeScript(this, calcObj, initScript, data => {
          if (data) {
            this.electricListenForm.organSummary = data
            this.electricListenForm.flwcntConcDetailList.forEach(element => {
              this.$set(element, 'organSummary', this.electricListenForm.organSummary)
            })
          }
        })
      }
    },

    /**
     *  计算检测值
     */
    evalCheckValue(obj, scriptStr) {
      let scriptText = scriptStr
      // 对计算公式进行正则匹配得到包含「」的数组
      const matchGroup = scriptText.match(/「.*?」/g)
      if (matchGroup && matchGroup.length > 0) {
        matchGroup.forEach(match => {
          const item = match.replace('「', '').replace('」', '')
          // 脚本替换
          if (obj[item] || obj[item] === 0) {
            scriptText = scriptText.replace(match, obj[item])
          }
        })
        // 此时得到的公式应该为没有特殊符号的公式，如果有则代表有不完全匹配的情况。
        if (scriptText.indexOf('「') !== -1 && scriptText.indexOf('」') !== -1) {
          return 0
        }
        // 将字符串变为可执行的代码
        return Math.round(eval(scriptText))
      }
      return 0
    },

    /**
     *  验证音量的大小值
     */
    validateDecibel: function(rule, value, callback, row, ifValid) {
      if (!ifValid) {
        return callback()
      }
      if (!row.decibel && row.decibel !== 0) {
        return callback(new Error('音量不能为空'))
      } else {
        const inputMaxValue = row.bhkitm.inputMaxValue || 999999
        const inputMinValue = row.bhkitm.inputMinValue || -999999
        if (Number(row.decibel) < inputMinValue) {
          return callback(new Error('音量不能小于' + inputMinValue))
        }
        if (Number(row.decibel) > inputMaxValue) {
          return callback(new Error('音量不能大于' + inputMaxValue))
        }
      }
      return callback()
    },
    /**
     * 判断计算值是否异常
     */
    judgeAbnormalItm(rslt, bhkitm) {
      if (rslt !== undefined && bhkitm !== undefined) {
        return (bhkitm.minValue && Number(rslt) < bhkitm.minValue) || (bhkitm.maxValue && Number(rslt) > Number(bhkitm.maxValue))
      } else {
        return false
      }
    },
    /**
     * 点击电测听组件信息
     */
    clickElectroaudioIndex() {
      this.$nextTick(() => {
        const leftBase64 = this.$refs['leftElectroaudiometry'].getImgBase64(400)
        const rightBase64 = this.$refs['rightElectroaudiometry'].getImgBase64(400)
        const leftBase64_2 = this.$refs['leftElectroaudiometry2'].getImgBase64(400)
        const rightBase64_2 = this.$refs['rightElectroaudiometry2'].getImgBase64(400)
        if (this.electricListenForm.annexList.length === 0) {
          this.electricListenForm.annexList.push({
            annexType: 3,
            annexPath: '',
            base64Data: '', //修正前
            base64Data2: '' //修正后
          })
          this.electricListenForm.annexList.push({
            annexType: 2,
            annexPath: '',
            base64Data: '',
            base64Data2: ''
          })
        }
        this.electricListenForm.annexList.forEach(annex => {
          annex.annexPath = ''
          if (annex.annexType === 3) {
            annex.base64Data = rightBase64
            annex.base64Data2 = rightBase64_2
          } else if (annex.annexType === 2) {
            annex.base64Data = leftBase64
            annex.base64Data2 = leftBase64_2
          }
        })
        this.dataAssembly()
      })
    },
    /**
     * 校验数据
     */
    validateData(callback) {
      this.$nextTick(() => {
        this.$refs['electricListenForm'].validate(valid => {
          if (valid) {
            callback()
          }
        })
      })
    },
    /**
     * 上传数据组装
     */
    dataAssembly() {
      const dctdataList = []
      const bhksubList = []
      // 右耳气导
      this.electricListenForm.rightEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          dctdataList.push(this.dealDctData(1, 0, item))
          bhksubList.push(this.dealBhkSubData(item, item.xzyl))
        }
      })
      // 右耳骨导
      if (this.electricListenForm.rightCheckMark) {
        this.electricListenForm.rightEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            dctdataList.push(this.dealDctData(1, 1, item))
            bhksubList.push(this.dealBhkSubData(item, item.xzyl))
          }
        })
      } else {
        this.electricListenForm.rightBoneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            dctdataList.push(this.dealDctData(1, 1, item))
          }
        })
      }
      // 左耳气导
      this.electricListenForm.leftEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          dctdataList.push(this.dealDctData(0, 0, item))
          bhksubList.push(this.dealBhkSubData(item, item.xzyl))
        }
      })
      // 左耳骨导
      if (this.electricListenForm.leftCheckMark) {
        this.electricListenForm.leftEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            dctdataList.push(this.dealDctData(0, 1, item))
            bhksubList.push(this.dealBhkSubData(item, item.xzyl))
          }
        })
      } else {
        this.electricListenForm.leftBoneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            dctdataList.push(this.dealDctData(0, 1, item))
          }
        })
      }
      // 计算检查值
      if (this.parameterDctList) {
        this.parameterDctList.map(itemDct => {
          if (itemDct && itemDct.bhkitm) {
            // 气导
            if (itemDct.testtype == 0) {
              bhksubList.push(this.dealBhkSubData(itemDct, itemDct.value))
            } else if (itemDct.testtype == 1 && (this.electricListenForm.leftCheckMark || this.electricListenForm.rightCheckMark)) {
              if (itemDct.ear == undefined || (this.electricListenForm.leftCheckMark && itemDct.ear == 0) || (this.electricListenForm.rightCheckMark && itemDct.ear == 1)) {
                bhksubList.push(this.dealBhkSubData(itemDct, itemDct.value))
              }
            }
          }
        })
      }
      this.electricListenForm.dctdataList = dctdataList
      this.electricListenForm.bhksubList = bhksubList
      let dataText = JSON.stringify(this.electricListenForm.dctdataList) + JSON.stringify(this.electricListenForm.bhksubList) + JSON.stringify(this.electricListenForm.flwcntConcDetailList)
      dataText = this.$msSm.md5(
        dataText
          .replaceAll('\\n', '')
          .replaceAll('\\r', '')
          .replaceAll('\\r\\n', '')
      )
      if (!this.oldDataText) {
        // 设置页面初始数据
        this.oldDataText = dataText
        this.$emit('changeElectroData', false, this.electricListenForm)
      } else {
        this.$emit('changeElectroData', this.oldDataText !== dataText, this.electricListenForm)
      }
    },
    /**
     * 处理电测听数据
     */
    dealDctData(ear, testtype, item) {
      const dctData = {
        ear: ear,
        testtype: testtype,
        bhkitm: item.bhkitm,
        pl: item.frequency,
        yl: item.decibel,
        xzyl: item.xzyl,
        xzxs: item.xzxs,
        ifQualified: item.ifQualified,
        ifPb: item.shield,
        ifNone: item.noReaction
      }
      return dctData
    },
    /**
     * 处理项目结果数据
     */
    dealBhkSubData(item, value) {
      const bhkitm = {
        bhkitm: item.bhkitm,
        rslt: value,
        ifQualified: item.ifQualified,
        ifDelay: this.delayOrMiss === 1,
        delayDate: this.delayDate,
        ifMissItem: this.delayOrMiss === 0
      }
      return bhkitm
    },
    // 恢复
    recovery() {
      //缺项或者延期
      this.delayOrMiss = ''
      this.delayDate = ''
      this.electricListenForm.rightCheckMark = this.electricListenForm.ifContainGd
      this.electricListenForm.leftCheckMark = this.electricListenForm.ifContainGd
      this.setTableDataValue(true)
      this.calculationRules()
      this.tableDataEdit = true
      this.organSumEdit = true
    },

    /**
     * 设置科室缺项或者延期
     * 0 缺项 1延期
     */
    setDelayOrMiss(type, delayDate) {
      //缺项或者延期
      this.delayOrMiss = type
      this.delayDate = delayDate
      this.electricListenForm.rightCheckMark = this.electricListenForm.ifContainGd
      this.electricListenForm.leftCheckMark = this.electricListenForm.ifContainGd
      this.setTableDataValue(false)
      this.tableDataEdit = false
      this.organSumEdit = true
      this.$nextTick(() => {
        this.electricListenForm.organSummary = '电测听：' + (type === 0 ? this.missDelayDefaultDes?.missItemDescribe : this.missDelayDefaultDes?.delayDescribe) + '未检'
        this.electricListenForm.flwcntConcDetailList.forEach(conc => {
          conc.organSummary = this.electricListenForm.organSummary
        })
        this.$refs['electricListenForm'].clearValidate()
      })
    },

    /**
     * 设置表格数据值
     * @param ifDefault 是否设置默认值
     */
    setTableDataValue(ifDefault) {
      // 右耳气导
      this.electricListenForm.rightEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          this.$set(item, 'decibel', ifDefault ? item.bhkitm.defaultValue || '' : '')
          this.$set(item, 'xzyl', '')
          this.$set(item, 'shield', false)
          this.$set(item, 'noReaction', false)
        }
      })
      // 右耳骨导
      if (this.electricListenForm.ifContainGd) {
        this.electricListenForm.rightEarData.boneGuideList = JSON.parse(JSON.stringify(this.electricListenForm.rightBoneGuideList))
        this.electricListenForm.rightEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.$set(item, 'decibel', ifDefault ? item.bhkitm.defaultValue || '' : '')
            this.$set(item, 'xzyl', '')
            this.$set(item, 'shield', false)
            this.$set(item, 'noReaction', false)
          }
        })
      } else {
        this.electricListenForm.rightEarData.boneGuideList = []
      }
      // 左耳气导
      this.electricListenForm.leftEarData.airConductionList.forEach(item => {
        if (item && item.bhkitm) {
          this.$set(item, 'decibel', ifDefault ? item.bhkitm.defaultValue || '' : '')
          this.$set(item, 'xzyl', '')
          this.$set(item, 'shield', false)
          this.$set(item, 'noReaction', false)
        }
      })
      // 左耳骨导
      if (this.electricListenForm.ifContainGd) {
        this.electricListenForm.leftEarData.boneGuideList = JSON.parse(JSON.stringify(this.electricListenForm.leftBoneGuideList))
        this.electricListenForm.leftEarData.boneGuideList.forEach(item => {
          if (item && item.bhkitm) {
            this.$set(item, 'decibel', ifDefault ? item.bhkitm.defaultValue || '' : '')
            this.$set(item, 'xzyl', '')
            this.$set(item, 'shield', false)
            this.$set(item, 'noReaction', false)
          }
        })
      } else {
        this.electricListenForm.leftEarData.boneGuideList = []
      }
    },
    /**
     * 接收仪器传过来的数据
     */
    setInstData(sign) {
      // 耳朵 0 左耳 1 右耳
      const ear = sign['ear']
      if (sign.set) {
        // earType == 0 气导 earType == 1 骨导
        const earType = sign['type']
        // 左耳骨导勾选
        if (ear === 0 && earType === 1 && !this.electricListenForm.leftCheckMark) {
          this.electricListenForm.leftCheckMark = true
          this.leftChange(true)
        } else if (ear === 1 && earType === 1 && !this.electricListenForm.rightCheckMark) {
          this.electricListenForm.rightCheckMark = true
          this.rightChange(true)
        }
      }
      this.$nextTick(() => {
        if (ear === 0) {
          this.$refs['leftElectroaudiometry'] && this.$refs['leftElectroaudiometry'].setSignMove(sign)
          if (sign.set) this.$refs['leftElectroaudiometry'] && this.$refs['leftElectroaudiometry'].setSign()
          this.$refs['rightElectroaudiometry'] && this.$refs['rightElectroaudiometry'].setSignMove({ show: false })
        } else {
          this.$refs['rightElectroaudiometry'] && this.$refs['rightElectroaudiometry'].setSignMove(sign)
          if (sign.set) this.$refs['rightElectroaudiometry'] && this.$refs['rightElectroaudiometry'].setSign()
          this.$refs['leftElectroaudiometry'] && this.$refs['leftElectroaudiometry'].setSignMove({ show: false })
        }
      })
    },
    /**
     * 关闭仪器连接
     */
    closeInstConnect() {
      this.$nextTick(() => {
        this.$refs['rightElectroaudiometry'] && this.$refs['rightElectroaudiometry'].setSignMove({ show: false })
        this.$refs['leftElectroaudiometry'] && this.$refs['leftElectroaudiometry'].setSignMove({ show: false })
      })
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.electric-listen-tip {
  position: absolute;
  top: 1px;
  left: 80px;
  font-size: 12px;
}
.fr {
  float: right !important;
}
.is-show-svg {
  position: absolute;
  z-index: -20;
  width: 100%;
  // top: -999999999;
  // left: -9999999;
}
.electric-listen-icon {
  position: absolute;
  top: 10px;
  right: 30px;
  font-size: 16px;
}
/deep/ .ms-header-check {
  height: 26px !important;
  line-height: 26px !important;
}
/deep/ .electro-table table > thead > tr > th .cell {
  padding: 0 !important;
}
/deep/ .electro-table table > tbody > tr {
  height: 36px !important;
}
/deep/ .electro-table table > tbody > tr > td {
  padding: 0 3px !important;
}
/deep/ .electro-table table > tbody > tr > td .cell {
  padding: 0 !important;
  line-height: 28px !important;
}
/deep/ .electro-table table > thead > tr:last-child > th:nth-child(5) {
  border-right: unset !important;
}
/deep/ .ms-input.table-input {
  width: auto !important;
}
/deep/ .ms-input.table-input .el-input__inner {
  padding: 0 0 0 3px !important;
}
/deep/ .input-error-text .el-input__inner {
  color: red !important;
}
/deep/ .electro-table .el-form-item__error {
  text-align: left !important;
}
.ear-value-main {
  display: flex;
  padding: 10px;
  line-height: 18px;
  &-title {
    width: 40px;
    height: 18px;
    font-size: 12px;
    line-height: 18px;
    color: #fff;
    text-align: center;
    background: linear-gradient(275deg, #64c7a6 3%, #38ab84 97%);
    border-radius: 4px;
  }
  &-line {
    width: 100%;
    > div {
      display: inline-block;
    }
  }
}
/deep/ .ear-content {
  width: 24px;
  height: 12px;
  margin-left: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 12px;
  color: #22548c;
  text-align: center;
}
/deep/ .specific {
  width: 39px;
  height: 12px;
  margin: 5px;
  font-size: 12px;
  font-weight: 400;
  line-height: 12px;
  color: #202937;
  text-align: left;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 500px;
}
</style>
