<template>
  <!-- 职业主检判断审核 -->
  <div class="inspection-review-index">
    <!-- fastreport 导出pdf并上传-->
    <npe-fastreport :ref="msFastreport" @callback="callbackCommit"></npe-fastreport>
    <action-index
      ref="actionIndex"
      :layoutActionList="layoutActionList"
      @dcttp="dcttp"
      @bctj="eventQueryDetail"
      @cx="query"
      @chal="eventChaL"
      @tg="
        $msSystem.throttle(() => {
          beforeReviewDgnComTag('1')
        }, 2000)
      "
      @th="openBackDialog"
      @chex="beforeReviewDgnComTag('3')"
      @zl="relatedData"
      @wz="historyBar(0)"
      @ls="historyBar(1)"
      @yl="eventPreviewFs"
      @eventExit="eventExit"
      :layoutList="[0, 2]"
    >
      <template slot="btn-right">
        <el-button style="  padding: 0 12px;background: none;border: none;" :disabled="picDisabled" @click="previewPic">
          <div style="display: flex;flex-direction: column;align-items: center;">
            <img src="~@/assets/ico/ic_yulan.png" style="height: 26px;" />
            <span style="height: 12px; margin-top: 4px; font-size: 12px; line-height: 12px; color: rgb(95, 99, 105);">本次图片</span>
          </div>
        </el-button>
      </template>
    </action-index>
    <dept-search-index-19 ref="deptSearchIndex" @eventTableCurrent="changeBhkPerson" :deptSearchModule="9" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @seteditingMark="seteditingMark">
      <template slot="rightSlot" v-if="deptSearchState == 7">
        <right-part ref="searchResult" @setMessageList="setMessageList" @changeBtnStatus="changeBtnStatus" @setSearch="setSearch" @changeEditingMark="changeEditingMark" :isReivew="true" @getDctId="getDctId" :ifFirstReview="true"></right-part>
      </template>
      <template slot="rightSlot" v-if="deptSearchState == 8 || deptSearchState == 9">
        <OccuDetail ref="searchResult" @setMessageList="setMessageList" @changeBtnStatus="changeBtnStatus" @setSearch="setSearch" @changeEditingMark="changeEditingMark" :isReivew="true" @getDctId="getDctId"></OccuDetail>
      </template>
    </dept-search-index-19>

    <!--批量操作弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true"></info-detail-index>
    <dct-index ref="dctDataRef" :select-row="selectRow" :deptId="dctId"></dct-index>
    <!-- fs预览 -->
    <frprint :ref="frprint"></frprint>
    <ChaDialog ref="chaDialogRef"></ChaDialog>
  </div>
</template>

<script>
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import { CodeEnum } from '@/assets/js/enum.js'
import { dictArr } from '@/assets/js/dicts'
import Tools from '@/assets/js/tools'
import RightPart from '../../occu/RightPart.vue'
import DctIndex from '@/views/inspection/components/dctdata/Index'
import OccuDetail from '../../occu/OccuDetail.vue'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'

export default {
  name: 'InspectionOccuReviewIndex',
  components: {
    BatchProgressPopupIndex,
    RightPart,
    InfoDetailIndex,
    DctIndex,
    OccuDetail,
    ChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      remindBhkRef: 'remindBhkRef' + this.$msSystem.uuid(),
      historyOcc: 'historyOcc' + this.$msSystem.uuid(),
      mhkadvTypeList: dictArr.mhkadvType,
      isShowTabOne: true,
      isShowTabTwo: true,
      editingMark: false,
      // 在岗状态下可以选的主检结论
      mhkadvTypeArr: [],
      // 当前登录人的危害因素资质范围
      userHazardCode: [],
      menuCode: 'b34fc7c262b12d2f',
      frprint: 'occuFrprint' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'dcttp', disabled: true },
        { name: 'chal', disabled: false }
      ],
      dgnComTag: '',
      msFastreport: 'ReviewOccu' + this.$msSystem.uuid(),
      // 历史记录弹框
      histooryMark: false,
      jointDoctorName: '',
      // 联合主检医生
      dgndoctorList: [],
      zyTabList: [],
      zyActive: 0,
      // 主检在岗状态处理建议配置信息
      mhkadvstateList: [],
      // 多选人员列表
      personList: [],
      // 选中的人员
      bhkPerson: {},
      // 提供给主检下面查询问诊信息的查询条件
      bhkPeTypeData: {
        bhkId: null,
        peType: null
      },
      bhkitmcombiAllList: [],
      // 选中的在岗状态
      workStateForm: {
        dgnadv: '',
        mhkadv: '',
        workState: '',
        wrkstaName: '',
        // 放射危害因素拼接字段
        badrsnStr: '',
        // 放射照射种类拼接字段
        prfraysrtStr: '',
        // 是否重点关注
        ifFocus: false,
        // 在岗状态下的危害因素
        badrsnList: [],
        // 在岗状态下的异常项目
        bhkitmcombiList: [],
        // 非技术规范中的异常项目
        noStandardItm: [],
        // 疾病集合
        sicknesList: [],
        // 表格数据
        dgnmhkadvList: [
          {
            // 危害因素下拉
            hazardSelectList: [],
            // 选中的危害因素
            hazardCodes: [],
            // 选中危害因素对象
            hazardCodesArr: [],
            // 下拉可选择的异常项目
            abnormalItemSelect: [],
            // 已选异常项目
            abnormalItem: [],
            // 已选异常项目对象集合
            abnormalItemArr: [],
            // 处理结果下拉列表
            mhkadvTypeList: [],
            // 主检建议
            mhkadvType: '',
            // 处理建议RID
            dgnadvCode: '',
            // 处理建议对象
            dgnadv: {},
            // 复检日期
            rhkDate: '',
            // 复检次数
            rhkNum: '',
            // 复检间隔天数
            rhkIntDay: '',
            // 复检项目集合
            rhkItems: [],
            // 复检项目下拉
            rhkSelectItems: [],
            // 复检项目对象
            rhkItemsArr: [],
            // 禁忌症
            tabooSymptoms: [],
            // 禁忌症选择对象
            tabooSymptomsArr: [],
            // 禁忌症下拉集合
            contraindicationList: [],
            // 疑似职业病
            occDiseases: [],
            // 疑似职业病选择对象集合
            occDiseasesArr: [],
            // 疑似职业病选择下拉
            aimpathermaList: [],
            // 放射限制条件模板集合
            contemList: [],
            // 限制条件选择
            contemArr: [],
            // 疾病选择对象集合
            sicknesList: [],
            // 疾病选择编码集合
            sicknesArr: []
          }
        ]
      },
      inspectionOccuForm: {
        dgnId: '',
        bhkId: '',
        peType: null,
        // 是否复检登记
        ifRhk: false,
        chkcsion: '',
        // 完成标记
        comTag: '',
        // 退回撤销后的标记
        submitComTag: '',
        // 审核退回意见
        exveRmk: '',
        // 人员涉及危害因素
        personHazardCodes: [],
        // 科室结论-集合
        flwcntConcDetailList: [],
        // 疾病集合
        sicknesList: [],
        // 在岗状态集合
        dgnadvList: []
      },
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      // 退回弹出框
      backInspectionForm: {
        dialogVisible: false,
        exveRmk: ''
      },
      backInspectionFormRules: {
        exveRmk: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写退回意见')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectRow: {},
      defaultModelRids: [],
      deptSearchState: 7,
      dctId: ''
    }
  },
  created() {
    this.getBhkitmcombiList()
  },
  mounted() {
    // this.$refs['deptSearchIndex'].setSearch(1, true)
    // 初始化fastreport组件
    this.$nextTick(() => {
      this.$refs[this.frprint] && this.$refs[this.frprint].initFastreport()
    })
    // 获取打印模板
    this.getPrintModelList()
  },
  computed: {
    picDisabled() {
      return this.selectRow.rid == undefined
    },
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    getDctId(id) {
      this.dctId = id
    },
    dcttp() {
      this.$refs.dctDataRef.dialogVisible = true
    },
    setMessageList(remindMessList) {
      this.$refs.actionIndex.setMessageList(remindMessList, false)
    },
    previewPic() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhksubpicById-1',
        {
          bhkId: this.selectRow.rid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            if (data.annexList.length == 0) return this.$msSystem.message(`本次体检无图片`, 'error')
            const arr = data.annexList.map(item => {
              if (item.split(',').length > 1) {
                return item
                  .split(',')
                  .map(it => `${process.env.VUE_APP_FILE}${it}`)
                  .join(',')
              }
              return `${process.env.VUE_APP_FILE}${item}`
            })
            this.$msSystem.windowTop()['imagePreview'](arr, 0)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        }
      )
    },
    // 获取打印模板
    getPrintModelList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.defaultModelRids = data.parameterPrintList.filter(e => (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) && e.ifDefault && e.ifPrint)
      })
    },
    eventQueryDetail() {
      this.$refs.infoDetailRef.dialogVisible = true
    },
    seteditingMark() {
      this.editingMark = false
    },

    changeEditingMark(e) {
      this.editingMark = e
    },

    setSearch(data) {
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },

    //改变btn禁用状态
    changeBtnStatus(data) {
      this.layoutActionList = data
      if (this.selectRow.rid) {
        this.layoutActionList.forEach(item => {
          if (item.name == 'bctj') {
            item.disabled = false
          }
        })
      }
    },

    // 主检结束生成pdf上传
    callbackCommit(operate, reportName, uploadUrl) {},
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    /**
     * 获取所有的项目组合
     */
    getBhkitmcombiList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getAllBhkitmcombiList-1',
        null,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.bhkitmcombiAllList = data.bhkitmcombiList
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    /**
     *切换人员事件
     */
    changeBhkPerson(row, index, ifBhkCodeSearch, deptSearchState) {
      this.deptSearchState = deptSearchState
      this.selectRow = { ...row }
      this.$nextTick(() => {
        this.$refs.searchResult.changeBhkPerson(row, index, ifBhkCodeSearch)
      })
    },
    /**
     * 多选
     */
    multipleChoice(rowList, deptSearchState) {
      this.$refs.searchResult.multipleChoice(rowList)
      this.personList = rowList || []
    },
    /**
     * 初始化页面数据
     */
    initInspectionOccu(dgn) {
      const that = this
      that.inspectionOccuForm.dgnId = dgn.rid
      that.inspectionOccuForm.bhkId = dgn.fkByPeId.rid
      that.inspectionOccuForm.peType = dgn.peType
      that.inspectionOccuForm.comTag = dgn.comTag
      that.inspectionOccuForm.submitComTag = dgn.submitComTag
      that.inspectionOccuForm.ifRhk = dgn.ifRhk || false
      that.inspectionOccuForm.exveRmk = dgn.exveRmk
      that.inspectionOccuForm.chkcsion = dgn.chkcsion
      that.inspectionOccuForm.flwcntConcDetailList = dgn.flwcntConcDetailList
      that.inspectionOccuForm.sicknesList = dgn.sicknesList
      that.inspectionOccuForm.dgnadvList = dgn.dgnadvList
      that.changeButtonDisabled(that.inspectionOccuForm.comTag)
      // 查询问诊信息
      that.bhkPeTypeData = {
        bhkId: that.inspectionOccuForm.bhkId,
        peType: that.inspectionOccuForm.peType
      }
      // 初始化岗位TAP
      that.zyTabList = []
      const dgnadvList = that.inspectionOccuForm.dgnadvList
      if (dgnadvList) {
        dgnadvList.forEach(dgn => {
          that.zyTabList.push(dgn.wrkstaName)
        })
      }
      // 初始化联合主检医生
      that.initDgndoctorList(dgn.dgndoctorList)
      // 初始化在岗状态数据
      that.initWorkStateData(that.inspectionOccuForm.dgnadvList)
      // 默认加载第一个在岗状态TAP
      that.tabEventActive(0)
    },
    /**
     * 初始化主检医生
     */
    initDgndoctorList(dgndoctorList) {
      const jointDoctorNameArr = []
      // 联合主检医生
      this.dgndoctorList = []
      if (dgndoctorList) {
        const examDoctorUidArr = []
        dgndoctorList.forEach(doc => {
          examDoctorUidArr.push(doc.examDoctorUid)
          jointDoctorNameArr.push(doc.examDoctor)
        })
      }
      this.jointDoctorName = jointDoctorNameArr.join('、')
    },
    /**
     * 在岗状态切换
     * @param index
     */
    initWorkStateData(dgnadvList) {
      const that = this
      if (dgnadvList) {
        dgnadvList.forEach(dgnadv => {
          const dgnmhkadvList = dgnadv.dgnmhkadvList
          const badrsnList = dgnadv.badrsnList
          if (dgnmhkadvList) {
            dgnmhkadvList.forEach((mhkadv, index) => {
              // 危害因素
              const hazardCodesArr = []
              if (mhkadv.hazardCodes) {
                const badrsnNameArr = []
                badrsnList.forEach(badrsn => {
                  if (mhkadv.hazardCodes.indexOf(badrsn.hazards) !== -1) {
                    badrsnNameArr.push(badrsn.badrsnName)
                    hazardCodesArr.push(badrsn)
                  }
                })
                mhkadv.badrsnNames = badrsnNameArr.join('、')
              }
              // 异常项目
              const bhkitmcombiNames = []
              const fjbhkitmcombiNames = []
              this.bhkitmcombiAllList.forEach(item => {
                if (mhkadv.abnormalItem && mhkadv.abnormalItem.indexOf(item.bhkitmcombiCode) !== -1) {
                  bhkitmcombiNames.push(item.bhkitmcombiName)
                }
                if (mhkadv.rhkItems && mhkadv.rhkItems.indexOf(item.bhkitmcombiCode) !== -1) {
                  fjbhkitmcombiNames.push(item.bhkitmcombiName)
                }
              })
              mhkadv.bhkitmcombiNames = bhkitmcombiNames.join('、')
              mhkadv.fjbhkitmcombiNames = fjbhkitmcombiNames.join('、')
              // 加载主检结论配置信息
              Tools.workStateMhkadvList(that, [dgnadv.workState], mhkadvstate => {
                that.mhkadvstateList = mhkadvstate
                if (that.mhkadvstateList) {
                  that.mhkadvstateList.forEach(state => {
                    if (state.mhkadvType === mhkadv.mhkadvType) {
                      const parameterDgnadvList = state.parameterDgnadvList
                      if (parameterDgnadvList) {
                        const dgnadvInfo = parameterDgnadvList.find(type => {
                          return type.dgnadvCode === mhkadv.dgnadvCode
                        })
                        if (dgnadvInfo) {
                          that.$set(mhkadv, 'dgnadvInfo', dgnadvInfo)
                        }
                      }
                    }
                  })
                }
              })
              // 职业禁忌症 回显
              if (hazardCodesArr && mhkadv.tabooSymptoms) {
                const tabooSymptomArr = []
                hazardCodesArr.forEach(hazards => {
                  const contraindicationList = hazards.contraindicationList
                  if (contraindicationList) {
                    contraindicationList.forEach(cat => {
                      if (mhkadv.tabooSymptoms.indexOf(cat.contraindicationCode) !== -1 && tabooSymptomArr.indexOf(cat.contraindicationName) === -1) {
                        tabooSymptomArr.push(cat.contraindicationName)
                      }
                    })
                  }
                })
                mhkadv.tabooSymptomNames = tabooSymptomArr.join('、')
              }
              // 职业疑似病 回显
              if (hazardCodesArr && mhkadv.occDiseases) {
                const occDiseaseArr = []
                hazardCodesArr.forEach(hazards => {
                  const aimpathermaList = hazards.aimpathermaList
                  if (aimpathermaList) {
                    aimpathermaList.forEach(cat => {
                      if (mhkadv.occDiseases.indexOf(cat.aimpathermaCode) !== -1 && occDiseaseArr.indexOf(cat.aimpathermaName) === -1) {
                        occDiseaseArr.push(cat.aimpathermaName)
                      }
                    })
                  }
                })
                mhkadv.occDiseaseNames = occDiseaseArr.join('、')
              }
              // 其他疾病回显
              if (mhkadv.sicknesArr && mhkadv.sicknesArr.length > 0) {
                this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', sicknesList => {
                  const sickness = []
                  sicknesList.forEach(sick => {
                    if (mhkadv.sicknesArr.indexOf(sick.sicknesCode) !== -1) {
                      sickness.push(sick.sicknesName)
                    }
                  })
                  that.$set(mhkadv, 'sickness', sickness.join('、'))
                })
              }
              if (mhkadv.contemArr) {
                // 加载限制条件
                Tools.parameterContemList(that, mhkadv.abnormalItem, contemList => {
                  if (contemList) {
                    const contems = []
                    contemList.forEach(con => {
                      if (mhkadv.contemArr.indexOf(con.rid) !== -1) {
                        contems.push(con.contem)
                      }
                    })
                    that.$set(mhkadv, 'contems', contems.join('、'))
                  }
                })
              }
            })
          }
        })
      }
    },
    /**
     * 在岗状态切换
     * @param index
     */
    tabEventActive(index) {
      const that = this
      that.zyActive = index
      that.workStateForm = that.inspectionOccuForm.dgnadvList[that.zyActive]
      // 加载主检结论配置信息
      Tools.workStateMhkadvList(that, [that.workStateForm.workState], mhkadvstate => {
        that.mhkadvstateList = mhkadvstate
      })
      if (!that.workStateForm.dgnmhkadvList) {
        that.$set(that.workStateForm, 'dgnmhkadvList', [])
      }
      // 加载当前在岗状态下可选的主检结论
      that.mhkadvTypeArr = that.getMhkadvList(that.workStateForm.workState)
      const badrsnList = that.workStateForm.badrsnList
      if (badrsnList && badrsnList.length > 0) {
        const badrsnArr = []
        badrsnList.forEach(adv => {
          badrsnArr.push(adv.badrsnName)
        })
        // 危害因素拼接字段
        that.$set(that.workStateForm, 'badrsnStr', badrsnArr.join('、'))
      }
      // 照射种类
      if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        const prfraysrtList = that.workStateForm.prfraysrtList
        const prfraysrtArr = []
        if (prfraysrtList) {
          prfraysrtList.forEach(prf => {
            prfraysrtArr.push(prf.prfraysrtName)
          })
        }
        that.$set(that.workStateForm, 'prfraysrtStr', prfraysrtArr.join('、'))
      }
    },
    /**
     * 根据体检类型和在岗状态筛选出可选择的主检结论
     */
    getMhkadvList(workState) {
      // 职业
      if (this.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key) {
        if (workState === CodeEnum.WORK_BEFORE.key) {
          return [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_JJZ.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        } else if (workState === CodeEnum.WORK_DURING.key || workState === CodeEnum.WORK_HEALTH.key) {
          return [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_JJZ.key, CodeEnum.BASIC_CONCLUSION_ZYB.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        } else if (workState === CodeEnum.WORK_LEAVE.key || workState === CodeEnum.WORK_AFTER.key) {
          return [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_ZYB.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        }
      } else if (this.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        // 放射
        if (workState === CodeEnum.WORK_BEFORE.key) {
          return [CodeEnum.BASIC_CONCLUSION_FSFC.key, CodeEnum.BASIC_CONCLUSION_KCS.key, CodeEnum.BASIC_CONCLUSION_XZCS.key, CodeEnum.BASIC_CONCLUSION_BYCS.key]
        } else if (workState === CodeEnum.WORK_DURING.key || workState === CodeEnum.WORK_ACCIDENT.key || workState === CodeEnum.WORK_EMERGENCY.key) {
          return [CodeEnum.BASIC_CONCLUSION_KCS.key, CodeEnum.BASIC_CONCLUSION_XZCS.key, CodeEnum.BASIC_CONCLUSION_ZSTL.key, CodeEnum.BASIC_CONCLUSION_BYCS.key]
        } else if (workState === CodeEnum.WORK_LEAVE.key) {
          return [CodeEnum.BASIC_CONCLUSION_FSFC.key, CodeEnum.BASIC_CONCLUSION_KYLG.key, CodeEnum.BASIC_CONCLUSION_ZYLJG.key]
        }
      }
      return []
    },
    /**
     * 初始化复检项目可选列表
     */
    initRhkItemsSelectValue(row) {
      this.$set(row, 'rhkSelectItems', [])
      const rhkSelectItems = []
      const abnormalItemArr = row.abnormalItemArr
      if (abnormalItemArr) {
        abnormalItemArr.forEach(item => {
          if (item.bhkitmcombiExpList && item.bhkitmcombiExpList.length > 0) {
            item.bhkitmcombiExpList.forEach(rhkItm => {
              rhkSelectItems.push({
                rid: rhkItm.rid,
                bhkitmcombiName: rhkItm.bhkitmcombiName
              })
            })
          } else {
            rhkSelectItems.push({
              rid: item.rid,
              bhkitmcombiName: item.bhkitmcombiName
            })
          }
        })
        this.$set(row, 'rhkSelectItems', rhkSelectItems)
      }
    },
    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.$refs.searchResult.openBackDialog()
      // this.backInspectionForm.exveRmk = ''
      // this.backInspectionForm.dialogVisible = true
      // this.$nextTick(function() {
      //   this.$refs.backInspectionForm.clearValidate()
      // })
    },
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },
    /**
     *  复核通过（1）、退回（2）、撤销（3）
     */
    beforeReviewDgnComTag(index) {
      const tempAray = this.personList.filter(item => item.dgnId == this.$refs.searchResult.inspectionOccuForm.dgnId)
      if (index == 3) {
        this.$refs.searchResult.beforeReviewDgnComTag(index)
        return false
      }
      //判断是否有修改
      if (this.editingMark) {
        //判断是否多选并且当前打开的也在多选之内
        if ((this.personList.length > 0 && tempAray.length > 0) || this.personList.length == 0) {
          this.$refs.searchResult.passType = index
          this.$refs.searchResult.submit()
        } else {
          this.$refs.searchResult.passType = index
          this.$refs.searchResult.submit()
          //this.$refs.searchResult.beforeReviewDgnComTag(index)
        }
      } else {
        this.$refs.searchResult.passType = index
        this.$refs.searchResult.submit()
        //this.$refs.searchResult.beforeReviewDgnComTag(index)
      }
    },
    formatDate(date) {
      if (date) {
        return this.$msSystem.formatDate(date, 'YYYY-MM-DD')
      }
    },

    /**
     * 关闭批量合格进度弹出框回调
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },

    // 改变工具栏按钮禁用状态
    changeButtonDisabled(comTag) {
      this.layoutActionList.forEach(act => {
        if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key) {
          if (act.name === 'chex') {
            act.disabled = true
          } else {
            act.disabled = false
          }
        } else if (comTag === CodeEnum.DGN_FIRST_ZJTH.key || comTag === CodeEnum.DGN_FIRST_HGZJWC.key || comTag === CodeEnum.DGN_FIRST_QTZJWC.key) {
          if (act.name === 'tg' || act.name === 'th') {
            act.disabled = true
          } else {
            act.disabled = false
          }
        } else {
          if (act.name === 'cx') {
            act.disabled = false
          } else {
            act.disabled = true
          }
        }
      })
    },
    /**
     * 提醒资料
     */
    relatedData() {
      this.$refs.searchResult.relatedData()
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      this.$refs.searchResult.historyBar(data)
    },
    /**
     * fs预览
     */
    eventPreviewFs() {
      let arr = this.defaultModelRids.filter(e => e.peType === this.selectRow?.peType)

      if (this.selectRow.ifRhk) {
        arr = arr.filter(o => o.ifRecheck)
      }

      const defaultModelRid = arr && arr.length ? arr[0].rid : ''
      const reviewObj = this.$refs.searchResult.inspectionOccuForm
      const mess = this.selectRow?.peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.PE_PROFESSIONAL.value : CodeEnum.PE_RADIATION.value
      if (!defaultModelRid) return this.$msSystem.message(`无${mess}类型的体检报告模板`, 'warning')
      const params = {
        peType: this.selectRow.peType,
        rid: reviewObj?.bhkId,
        workInfoId: this.selectRow?.workInfoId,
        printId: defaultModelRid,
        ifSeal: false,
        printTag: 2,
        uid: reviewObj?.rid
      }
      this.$msSystem.postJson(this.api + '/npe/getBhkReportPrint-1', params, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        const { reportCode, reportFilePath, versionNumber } = data.report
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, data.rptDatas, data.RptDataRefs, '0')
      })
    },
    // tab关闭
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.inspection-review-index {
  height: 100%;
  background: var(--pageBackGroundColor);
}
.occ-right-main {
  height: 100%;
  border-left: 1px solid #c6cfde;
}
.joint-doctor {
  // position: absolute;
  // right: 70px;
  // top: 13px;

  display: flex;
  align-items: center;
  min-width: 110px;
  height: 28px;
  margin-right: 10px;
  font-size: 12px;
  line-height: 30px;
  .lable {
    color: rgba(20, 40, 93, 1);
  }
  .value {
    color: rgba(34, 84, 140, 1);
  }
  .more-doctor {
    max-width: 200px;
    overflow: hidden;
    color: rgba(28, 40, 73, 1);
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  .el-divider--vertical {
    // top: 8px;
  }
}
.inspection-layout {
  height: 100%;
  /deep/ .el-aside {
    height: 100%;
    border-right: 1px #c6cfde solid;
    box-shadow: 0 0 8px 1px rgba(92, 107, 131, 0.26), 1px -1px 0 0 #c6cfde inset, 0 1px 0 0 #c6cfde inset;
  }
  /deep/ .el-main {
    padding: 0;
  }
  .inspection-rmk-line {
    display: flex;
    padding: 5px;
    font-size: 12px;
    color: #004bc7;
    user-select: none;
    background: #f4f9ff;
    border-bottom: 1px #c6cfde solid;
    &-icon {
      width: 16px;
      height: 16px;
      margin-right: 6px;
      margin-left: 10px;
      // content: url('src/assets/images/inspection/info.svg');
    }
  }
}
.ms-subtitle-focus {
  display: flexbox;
  width: 59px;
  height: 18px;
  margin: 6px 18px !important;
  font-size: 12px;
  line-height: 18px;
  color: white;
  text-align: center;
  background: #e2564f;
  border-radius: 2px;
}
.ms-subtitle-textarea {
  padding: 10px 20px;
  font-size: 12px;
  white-space: pre-line;
  background: white;
  .el-form-item {
    width: 100%;
  }
}
.ms-subtitle-exve-textarea {
  padding: 13px 13px 5px;
  .el-form-item {
    width: 100%;
  }
}
.ms-subtitle-tab-button {
  position: absolute;
  right: 20px;
  height: 24px !important;
  margin-top: 2px;
  border-radius: 14px !important;
}
.ms-subtitle-tab-main {
  .el-table {
    overflow: auto;
    /deep/ tbody tr {
      height: 44px;
    }
    /deep/ .el-form-item {
      margin-bottom: 0 !important;
    }
  }
  .no-abnormal-row {
    width: 12px;
    height: 1px;
    margin: auto;
    border-bottom: 1px solid rgba(32, 41, 55, 1);
  }
}
.abnormal-item-title {
  height: 30px;
  padding: 6px 13px;
  font-size: 12px;
  color: rgba(20, 40, 93, 1);
  text-align: center;
  user-select: none;
  background: rgba(222, 230, 238, 1);
  border-bottom: 1px #c6cfde solid;
}
.abnormal-item-main {
  padding: 8px 12px;
  font-size: 12px;
}
.shine-type {
  height: 30px;
  padding: 6px 13px;
  font-size: 12px;
  color: rgba(56, 56, 56, 1);
  user-select: none;
  background: rgba(255, 255, 255, 1);
  border-bottom: 1px #c6cfde solid;
}
/deep/ .btn-group {
  align-items: center !important;
}
.is-disabled {
  opacity: 0.5;
}
</style>

<style lang="less"></style>
