<template>
  <div class="welfare-index" ref="welfareIndex">
    <div class="inspection-rmk-line" v-if="inspectionWelfareForm.comTag == codeEnum.DGN_ZJTH.key && inspectionWelfareForm.exveRmk">
      <div class="inspection-rmk-line-icon"></div>
      <div style="color:#e75d55">{{ '退回原因：' + inspectionWelfareForm.exveRmk }}</div>
    </div>
    <div class="welfare-index-content">
      <el-form style="width:100%;height:100%" class="ms-form" key="msForm" :rules="inspectionWelfareFormRules" ref="inspectionWelfareForm" :model="inspectionWelfareForm" label-position="right" submit.native.prevent>
        <div class="welfare-index-contentform" ref="welfareContent">
          <Shu :innerWidth="400" :innerMinWidth="330" :innerMaxWidth="900" ref="leftShu" widthKey="welfarePart1">
            <div class="welfare-index-left">
              <ms-scrollbar-y style="height: 100%  !important">
                <div class="person-info-box" v-show="!ifPanelShow && selectRow.rid">
                  <div style="margin-bottom: 5px;">
                    <span class="name">{{ selectRow.personName }}</span>
                    <i :class="sexClass"></i>
                    <span>
                      {{ !selectRow.age ? '' : selectRow.age + '岁' }}
                    </span>
                  </div>
                  <div>{{ selectRow.perCrptName }}</div>
                </div>
                <ms-headline title="检查结果" slotLayout="left">
                  <div class="ms-subtitle-button">
                    <el-button @click="recoveryMhkadv" type="text" :disabled="!inspectionWelfareForm.ifEdit">
                      <i class="ms-subtitle-button-recovery" />
                      恢复
                    </el-button>
                    <el-divider direction="vertical"></el-divider>
                    <el-button @click="qualified" type="text" :disabled="!inspectionWelfareForm.ifEdit" ref="mhkadvBtn">
                      <i class="ms-subtitle-button-qualified" />
                      合格
                    </el-button>
                  </div>
                </ms-headline>
                <div class="ms-subtitle-textarea">
                  <el-form-item prop="mhkadv" :rules="inspectionWelfareFormRules.mhkadv">
                    <el-input ref="mhkadvText" class="ms-textarea" style="width: 100%!important;" type="textarea" :autosize="textareaRow" :disabled="!inspectionWelfareForm.ifEdit" v-model="inspectionWelfareForm.mhkadv" placeholder="" :key="mhkadvTextKey"></el-input>
                  </el-form-item>
                </div>
                <div class="welfare-rhk-line">
                  <div style="display:flex;">
                    <el-checkbox class="ms-checkbox" style="margin-top: 1px;margin-bottom: 12px" v-model="inspectionWelfareForm.ifRhk" border :disabled="!inspectionWelfareForm.ifEdit" @change="checkIfRhkBtn">复检</el-checkbox>
                    <div v-show="inspectionWelfareForm.ifRhk">
                      <el-form-item prop="rhkDate" label="复检日期" label-width="70px">
                        <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="inspectionWelfareForm.rhkDate" format="yyyy-MM-dd" :disabled="!inspectionWelfareForm.ifEdit" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="startDatePicker"></el-date-picker>
                      </el-form-item>
                    </div>
                  </div>
                  <div v-show="inspectionWelfareForm.ifRhk">
                    <el-form-item prop="bhkitmcombiList" label-width="2px" style="width: 100%;">
                      <el-tooltip class="item" :content="getContent" placement="top-start" :disabled="!getContent">
                        <ms-complex :innerWidth="rhkSelectWidth" ref="rhkitemcomplexRef" class="ms-complex select-complex-change-style" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" placeholder="请选择复检项目" :ifCanSelectAll="false" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" @eventConfirm="changeRhkItems" :disabled="!inspectionWelfareForm.ifEdit"></ms-complex>
                      </el-tooltip>
                    </el-form-item>
                  </div>
                </div>

                <!-- 健康建议 -->
                <ms-headline title="健康建议" slotLayout="left" v-if="ifHasAdvice">
                  <div class="ms-subtitle-button">
                    <el-button type="text" @click="selectAdvice" :disabled="!inspectionWelfareForm.ifEdit">
                      <i class="ms-subtitle-button-select" />
                      选择
                    </el-button>
                  </div>
                </ms-headline>
                <div class="ms-subtitle-healthtextarea" v-if="ifHasAdvice">
                  <el-form-item>
                    <el-input ref="mhkadvTextOne" class="ms-textarea" style="width: 100%!important;" :autosize="{ minRows: 7 }" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" v-model="inspectionWelfareForm.healthAdvice" placeholder=""></el-input>
                  </el-form-item>
                </div>
              </ms-scrollbar-y>
              <!-- 检查结果 -->
            </div>
          </Shu>
          <Shu :innerWidth="centerDragWidth" :innerMinWidth="300" :innerMaxWidth="2000" ref="centerShu" widthKey="welfarePart2">
            <div class="welfare-index-center" ref="myElement">
              <ms-headline title="异常指标" slotLayout="left" style="border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
                <div class="ms-subtitle-button">
                  <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(0)" :disabled="!inspectionWelfareForm.ifEdit">上移</el-button>

                  <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(1)" :disabled="!inspectionWelfareForm.ifEdit">下移</el-button>
                  <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMerge" :disabled="isMerge">合并</el-button>
                  <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="packUp" :disabled="!inspectionWelfareForm.ifEdit">收起</el-button>
                </div>
              </ms-headline>
              <div v-show="inspectionWelfareForm.ifEdit" class="ms-table-bottom-line" style="padding: 8px 12px;border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
                <SicknessTableSelect innerWidth="100%" class="select-complex-change-style" ref="sicknessIndex" :disabled="!inspectionWelfareForm.ifEdit" @eventConfirm="eventSicknessConfirm" placeholder="请输入关键词模糊检索" @refreshUpdate="refreshUpdate"></SicknessTableSelect>
              </div>
              <div class="sick-header">
                <div class="sick-row">
                  <div class="sick-col">选择</div>
                  <div class="sick-col">异常指标</div>
                  <div class="sick-col">重点关注</div>
                  <div class="sick-col" v-if="inspectionWelfareForm.ifEdit">操作</div>
                </div>
              </div>

              <div class="table-box" style="flex: 1;height: 0;">
                <ms-scrollbar-y style="height: 100%  !important" @scrollTop="scrollEvent">
                  <template v-if="inspectionWelfareForm.sicknesList.length > 0">
                    <div class="sick-box">
                      <div class="sick-row" :class="{ _active: item.sicknesCode == selectSicknes.sicknesCode }" v-for="(item, idx) in inspectionWelfareForm.sicknesList" :key="item.sicknesCode" @click="midTableRowClick(item)">
                        <div style="display: flex;width: 100%;">
                          <div class="sick-col">
                            <i v-if="item.subSicknesList && item.subSicknesList.length > 0" class="iconfont icon_fr-Right-L" :style="{ display: 'inline-block', transform: item.expend ? 'rotate(90deg)' : '' }" @click="eventExpend(item)"></i>
                            <el-checkbox v-else class="ms-checkbox" v-model="item.msChecked" :disabled="!inspectionWelfareForm.ifEdit"></el-checkbox>
                          </div>
                          <div class="sick-col sick-name-col">
                            {{ item.sicknesName }}
                            <ms-sign style="margin-left: 5px;line-height: 16px !important;" v-if="item.seveLevel === 1" innerBgColor="#e75d55">A类</ms-sign>
                            <ms-sign style="margin-left: 5px;line-height: 16px !important;" v-if="item.seveLevel === 2" innerBgColor="#fa8c15">B类</ms-sign>
                          </div>
                          <div class="sick-col">
                            <el-checkbox :disabled="!inspectionWelfareForm.ifEdit" class="ms-checkbox" v-model="item.ifFocus"></el-checkbox>
                          </div>
                          <template v-if="inspectionWelfareForm.ifEdit">
                            <div class="sick-col" v-if="item.subSicknesList && item.subSicknesList.length > 0">
                              <el-button class="ms-button ms-button-text-26" type="text" @click="eventSplit(item)">拆分</el-button>
                            </div>
                            <div class="sick-col" v-else>
                              <el-button class="ms-button ms-button-text-26" type="text" @click="deleteAbnormal(item)">删除</el-button>
                            </div>
                          </template>
                        </div>
                        <div class="sick-sub-row" v-if="item.subSicknesList && item.subSicknesList.length > 0 && item.expend">
                          <div v-for="(it, idx) in item.subSicknesList" :key="it.sicknesCode">{{ it.sicknesName }}</div>
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <empty-index style="height: 200px !important;" :type="2"></empty-index>
                  </template>
                </ms-scrollbar-y>
              </div>
              <DragTop :innerMinHeight="30" :innerMaxHeight="300" :innerHeight="dragTopHeight">
                <div>
                  <ms-headline title="科室结论" slotLayout="right" class="advice-headline">
                    <div class="ms-headline-iconfont" style=" display: flex;align-items: center;">
                      <i class="iconfont icon_fr-DoubleUp-L" v-show="!isShow" @click="eventShowAdvice(1)"></i>
                      <i class="iconfont icon_fr-DoubleDown-L" v-show="isShow" @click="eventShowAdvice(0)"></i>
                    </div>
                  </ms-headline>
                  <div class="ms-anomaly-index" :class="{ _isshow: isShow }">
                    <el-table class="ms-table" row-key="deptId" :data="allConcDetailList" border stripe style="width: 100%" :header-cell-style="{ textAlign: 'center' }" :cell-style="tableCellStyle" @row-dblclick="showDeptDetail">
                      <el-table-column prop="deptName" label="体检科室" width="150"></el-table-column>
                      <el-table-column prop="organSummary" label="科室结论">
                        <template slot-scope="scope">
                          <el-tooltip v-if="scope.row.organSummary" :content="scope.row.organSummary" placement="top-start">
                            <div v-if="scope.row.ifQualified" class="multilinehide">{{ scope.row.organSummary }}</div>
                            <div v-else class="multilinehide" style="color:#FF404F">{{ scope.row.organSummary }}</div>
                          </el-tooltip>
                        </template>
                      </el-table-column>
                      <template slot="empty">
                        <empty-index v-if="allConcDetailList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
                      </template>
                    </el-table>
                  </div>
                </div>
              </DragTop>
              <!-- </ms-scrollbar-y> -->
            </div>
          </Shu>

          <div class="welfare-index-right" v-if="ifShowRight">
            <ms-headline title="异常指标" slotLayout="left">
              <div class="ms-subtitle-button">
                <el-button type="text" @click="recoverySicknes(true)" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-recovery" />
                  恢复
                </el-button>
              </div>
              <div class="left-btnbox" @click="ifShowRight = false">
                <i :class="ifShowIcon" />
              </div>
            </ms-headline>
            <!-- <div class="subtitle">
              异常指标健康建议
            </div> -->
            <div class="abnormal-box" ref="scrollContainer">
              <template v-if="inspectionWelfareForm.sicknesList.length > 0">
                <div class="abnormal-box-item" :class="{ _active: sickIndex == index }" @click="tableRowClick(item, index)" v-for="(item, index) in inspectionWelfareForm.sicknesList" :key="item.sicknesCode">
                  <div class="abnormal-box-item-top">
                    <div class="abnormal-box-item-top-cont">
                      <div>{{ item.sicknesName }}</div>
                      <!-- <div>来源：{{ item.deptName }}</div> -->
                    </div>
                    <!-- <div>
                  <el-form-item :prop="'sicknesList.' + index + '.ifFocus'" style="width: 100%;">
                    <el-checkbox class="ms-checkbox" v-model="item.ifFocus" :disabled="!inspectionWelfareForm.ifEdit">&nbsp;&nbsp;重点关注</el-checkbox>
                  </el-form-item>
                </div> -->
                  </div>
                  <div class="abnormal-box-item-text">
                    <el-form-item :prop="'sicknesList.' + index + '.advice'" style="width: 100%;" :rules="inspectionWelfareFormRules.advice">
                      <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" autosize v-model="item.advice" placeholder=""></el-input>
                    </el-form-item>
                  </div>
                  <div class="abnormal-box-item-bottom">
                    <el-tooltip :disabled="!item.medint" :content="item.medint" placement="bottom-end">
                      <div class="tag" style="margin-left:15px;color:#35951D;background: #f5ffeb;border: 1px solid #9ad175">
                        医学解释
                      </div>
                    </el-tooltip>
                    <el-tooltip :disabled="!item.comcau" :content="item.comcau" placement="bottom-end">
                      <div class="tag" style="color:#6B40B1;background: #F8EEFE;border: 1px solid #CDA4F4;">常见原因</div>
                    </el-tooltip>
                  </div>
                </div>
              </template>
              <template v-else>
                <empty-index style="height: 200px !important;" :type="2"></empty-index>
              </template>
            </div>
          </div>
          <div class="welfare-index-lefthide" v-show="!ifShowRight">
            <div class="welfare-index-lefthide-btnbox" @click="ifShowRight = true">
              <i :class="ifShowIcon" />
            </div>
            <div class="welfare-index-lefthide-textbox">
              展开异常指标
            </div>
          </div>
        </div>
      </el-form>
    </div>
    <!-- <empty-index v-show="!inspectionWelfareForm.dgnId" style="height: 100% !important;" :type="2"></empty-index> -->
    <!--选择主检结论常用语和处理建议常用语弹出框-->
    <proposal-index ref="proposalWelfareIndex" title="健康建议" @comfirmWords="comfirmWords"></proposal-index>
    <div style="position: fixed;top: 1px;left: 1px;z-index: 999;width: 500px;" ref="fixBox" class="ksjl" v-show="ksjlShow">
      <div class="drag-head" @mousedown.stop="dragMousedown">
        <span>科室详情</span>
        <span style="color: #2683eb;" @click="ksjlShow = false">收起</span>
      </div>
      <el-table class="ms-table" row-key="deptId" :data="allConcDetailListDetail" border stripe style="width: 500px" :header-cell-style="{ textAlign: 'center' }" :cell-style="cellStyle" :max-height="detailHeight">
        <el-table-column prop="fkByBhkitmId.bhkitmName" label="项目名称" width="80"></el-table-column>
        <el-table-column prop="rslt" label="检查结果">
          <template slot-scope="scope">
            <span>
              <span>
                {{ scope.row.rslt && scope.row.judgMode == 2 && scope.row.symbolMark ? scope.row.symbolMark : '' }}
              </span>
              {{ scope.row.rslt || '' }}
              <span v-if="scope.row.rslt && scope.row.hlFlag" style="margin-left:3px;color:red">{{ scope.row.hlFlag == 1 ? '↑' : '↓' }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="参考值" min-width="80">
          <template slot-scope="scope">
            <!-- {{ scope.row.stnd + ' ' + (scope.row.unitMeasure || '') }} -->
            {{ scope.row.judgMode == 2 ? scope.row.stnd + ' ' + scope.row.unitMeasure : scope.row.stnd }}
          </template>
        </el-table-column>
        <template slot="empty">
          <empty-index v-if="allConcDetailListDetail.length === 0" style="height: 200px !important;" :type="2"></empty-index>
        </template>
      </el-table>
    </div>
    <MergeDialog ref="mergeRef"></MergeDialog>
  </div>
</template>

<script>
import ProposalIndex from '../../components/proposal/Index.vue'
import MergeDialog from '@/views/inspection/welfare/components/MergeDialog.vue'
import DragTop from './DragTop.vue'
import Shu from './Shu.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '../js/tool'
import Draggable from '../js/ms-drag-sort'
import SicknessTableSelect from '@/components/system/welfareSickness/Index.vue'
export default {
  name: 'Welfare',
  props: {
    ifPanelShow: {
      type: Boolean,
      default: true
    },
    searchState: {
      type: String,
      default: ''
    }
  },
  components: { ProposalIndex, Shu, DragTop, MergeDialog, SicknessTableSelect },
  data() {
    return {
      mhkadvTextKey: 0,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      rhkSelectWidth: '',
      // 是否开启监听
      ifWatchMark: false,
      // 是否提示未保存
      // editingMark: false,
      // 旧数据
      oldDataText: '',
      scoureData: [],
      inspectionWelfareForm: {
        empId: '',
        dgnId: '',
        comTag: '',
        ifEdit: false,
        mhkadv: '',
        healthAdvice: '',
        sicknesList: [],
        flwcntConcDetailList: [],
        deptSickList: [],
        searchSicknesInput: '',
        ifRhk: false,
        rhkDate: '',
        bhkitmcombiList: [],
        // 不合格的项目组合
        noQualCombiCodeList: [],
        exveRmk: ''
      },
      inspectionWelfareFormRules: {
        mhkadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查结果')
            },
            trigger: ['blur']
          }
        ],
        healthAdvice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入健康建议')
            },
            trigger: ['blur']
          }
        ],
        advice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入健康建议')
            },
            trigger: ['blur', 'change']
          }
        ],
        rhkDate: [{ required: true, validator: this.validateRhkDate, trigger: ['blur'] }],
        bhkitmcombiList: [{ required: true, validator: this.validateBhkitmcombi, trigger: ['blur'] }]
      },
      isShow: false,

      delayBhkcombiCodeList: [],
      // 选中的疾病信息
      sickInfo: {},
      // 选中疾病的index
      sickIndex: -1,
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      // 常用语句弹出框
      commonWords: [],
      defaultSickProps: {
        children: 'sicknesList',
        label: 'sicknesName'
      },
      // 合格的检查结论
      qualifiedConclusion: '',
      // 不合格的检查结论
      UnqualifiedConclusion: '',
      bhkId: '',
      sicknesList: [],
      dgnwelfareSicknesList: [],
      ifFirst: '',
      domHight: 0,
      domWidth: 0,
      selectRow: {},
      selectSicknes: {},
      ifShowRight: false,
      isShowAdvice: false,
      sortable: null,
      deptArr: [],
      dragTopHeight: 30,
      centerDragWidth: 310,
      ifHasAdvice: true,
      textareaRow: { minRows: 6 },
      allConcDetailList: [],
      ksjlShow: false,
      allConcDetailListDetail: [],
      detailHeight: '300px',
      chooseCodeList: []
    }
  },
  computed: {
    ifShowIcon() {
      return !this.ifShowRight ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    sexClass() {
      if (this.selectRow.sex === undefined || this.selectRow.sex === null || this.selectRow.sex === '') return ''
      if (this.selectRow.sex === CodeEnum.CODE_SEX_WOMAN.key) return 'iconfont icon_td-Woman-L woman-color'
      if (this.selectRow.sex === CodeEnum.CODE_SEX_MAN.key) return 'iconfont icon_td-Man-L man-color'
      return ''
    },
    getContent() {
      const arr = []
      if (this.inspectionWelfareForm.bhkitmcombiList.length == 0) return ''
      this.inspectionWelfareForm.bhkitmcombiList.forEach(item => {
        const obj = this.scoureData.find(it => it.rid == item)
        if (obj) {
          arr.push(obj.bhkitmcombiName)
        }
      })
      return arr.join('、')
    },
    isMerge() {
      if (!this.inspectionWelfareForm.ifEdit) {
        return true
      }
      const arr = this.inspectionWelfareForm.sicknesList.filter(it => it.msChecked)
      return arr.length < 2
    }
  },
  watch: {
    inspectionWelfareForm: {
      handler(newV) {
        if ((this.ifWatchMark && this.inspectionWelfareForm.comTag === CodeEnum.DGN_DZJ.key) || (this.ifWatchMark && this.searchState == '5')) {
          const newDataText = this.dealWidthAction(newV)
          this.editingMark = this.$msSm.md5(JSON.stringify(this.oldDataText)) !== this.$msSm.md5(JSON.stringify(newDataText))
          this.$emit('changeEditingMark', this.editingMark)
        }
      },
      deep: true
    },
    ifShowRight: {
      handler(v) {
        this.computedWidth(v)
      }
    },
    bhkId: {
      handler(v) {
        this.$emit('changeBhkId', v)
      }
    },
    isShow: {
      handler(v) {
        if (v) {
          this.dragTopHeight = 250
        } else {
          this.dragTopHeight = 30
        }
      }
    }
  },
  mounted() {
    //福利主检是否需要健康建议参数
    this.$msApiCache.parameterCacheValue(this, 'IF_FL_PETYPE_ADVICE', data => {
      this.$nextTick(() => {
        this.ifHasAdvice = data == '1' ? true : false
        const allHeight = this.$refs.welfareIndex.offsetHeight
        let textAreaHeight
        if (this.ifHasAdvice) {
          textAreaHeight = allHeight - 350
        } else {
          textAreaHeight = allHeight - 168
        }
        this.textareaRow = { minRows: parseInt(textAreaHeight / 18) }
        this.mhkadvTextKey++
      })
    })
    const that = this
    // that.$msBases.listenDocumentWH(document.getElementsByClassName('welfare-rhk-line'), that.welfareRhkWidth)
    // 初始化常用语
    that.getWelfareWordsList()

    // 初始化合格 | 不合格的主检结论
    that.$msApiCache.parameterCacheValue(this, CodeEnum.FL_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      that.qualifiedConclusion = parameterValue || ''
    })
    that.$msApiCache.parameterCacheValue(this, CodeEnum.FL_QUALIFIED_FALSE_DEPT_CONCLUSION.key, parameterValue => {
      that.UnqualifiedConclusion = parameterValue || ''
    })

    that.$nextTick(() => {
      Tool.bhkitmAndChgitmList(that, function(data) {
        that.scoureData = data
        that.$refs.rhkitemcomplexRef && that.$refs.rhkitemcomplexRef.setLinearDataList(data)
      })

      const height = this.$refs.myElement.clientHeight
      const width = this.$refs.myElement.clientWidth
      this.domHight = height - 110
      this.domWidth = 300
      // this.$refs.drag.setHight(height - 110)

      const clientRect = this.$refs.mhkadvBtn.$el.getBoundingClientRect()
      this.$refs.fixBox.style.top = clientRect.top + 20 + 'px'
      this.$refs.fixBox.style.left = clientRect.left + 20 + 'px'

      this.detailHeight = this.$refs.welfareIndex.clientHeight - 100 + 'px'
    })
    if (window.innerWidth > 1600) {
      this.ifShowRight = true
    }

    this.computedWidth(this.ifShowRight)
  },
  methods: {
    // 收起
    packUp() {
      if (!this.inspectionWelfareForm.sicknesList.length) return
      this.inspectionWelfareForm.sicknesList.forEach(item => {
        if (item.subSicknesList && item.subSicknesList.length > 0) item.expend = false
      })
      this.$forceUpdate()
    },
    // 初始化拖拽
    initSortable() {
      // 异常指标项拖动
      if (this.sortable !== null) {
        this.sortable.destroy()
        this.sortable = null
      }
      this.$nextTick(() => {
        this.sortable = new Draggable({
          element: document.querySelector('.sick-box'),
          targetElement: 'sick-row',
          onBeforeMoveStart: callback => {
            if (!this.inspectionWelfareForm.ifEdit) return
            const isMove = this.inspectionWelfareForm.sicknesList.every(item => {
              if (item.subSicknesList && item.subSicknesList.length > 0) return !item.expend
              return true
            })
            if (!isMove) this.$msSystem.message('请收起展开项再拖动排序', 'warning')
            callback(isMove)
          },
          onEnd: (newIndex, oldIndex) => {
            this.inspectionWelfareForm.sicknesList.splice(newIndex, 0, this.inspectionWelfareForm.sicknesList.splice(oldIndex, 1)[0])
            this.sickIndex = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
            this.sickInfo = { ...this.inspectionWelfareForm.sicknesList[this.sickIndex] }
          }
        })
      })
    },
    // 滚动事件
    scrollEvent() {
      this.sortable.getRectList()
    },
    eventSplit(item) {
      const index = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == item.sicknesCode)
      const obj = this.inspectionWelfareForm.sicknesList.splice(index, 1)
      this.inspectionWelfareForm.sicknesList.push(...obj[0].subSicknesList)

      if (this.sickIndex == index) {
        if (this.inspectionWelfareForm.sicknesList.length > 0) this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
      }
      this.$nextTick(() => {
        this.sortable.getRectList()
      })
    },
    eventExpend(item) {
      this.$set(item, 'expend', !item.expend)
    },
    eventMerge() {
      const checkArr = this.inspectionWelfareForm.sicknesList.filter(it => it.msChecked).map(item => item.sicknesCode)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getSicknesUnify-1',
        {
          subCodeList: checkArr
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.tbTjSicknes && data.tbTjSicknes.sicknesCode) {
            this.updateShowList({ ...data.tbTjSicknes })
          } else {
            this.$refs.mergeRef.setShow(checkArr)
          }
        }
      )
    },
    updateShowList(obj) {
      this.sickIndex = 0
      const sourceData = JSON.parse(JSON.stringify(this.inspectionWelfareForm.sicknesList))
      const selectCheckArr = sourceData.filter(it => it.msChecked)
      const sourceSelectCheckArr = JSON.parse(JSON.stringify(selectCheckArr))
      sourceSelectCheckArr.forEach(it => {
        it.msChecked = false
        it.ifFocus = false
      })
      this.noCheckArr = sourceData.filter(it => it.sicknesCode !== obj.sicknesCode).filter(it => !it.msChecked)

      //原数据中是否存在父香
      const fObj = sourceData.find(it => it.sicknesCode == obj.sicknesCode) || {}
      const subSicknesList = []
      if (fObj.sicknesCode == obj.sicknesCode) {
        if (fObj.subSicknesList && fObj.subSicknesList.length > 0) {
          subSicknesList.push(...fObj.subSicknesList)
        } else {
          //如果父相再勾选列表里面，则不会将负向添加到子项里
          if (!sourceSelectCheckArr.some(it => it.sicknesCode == fObj.sicknesCode)) {
            subSicknesList.push(fObj)
          }
        }
      }
      this.inspectionWelfareForm.sicknesList.splice(0, this.inspectionWelfareForm.sicknesList.length)
      this.inspectionWelfareForm.sicknesList = [
        ...this.noCheckArr,
        {
          ...obj,
          ifFocus: false,
          subSicknesList: [...sourceSelectCheckArr, ...subSicknesList]
        }
      ]
      if (this.inspectionWelfareForm.sicknesList.length > 0) this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)

      this.$nextTick(() => {
        this.sortable.getRectList()
      })
    },
    jbpp(list, listOne) {
      // 福利主检选中的疾病
      this.inspectionWelfareForm.sicknesList = list
      this.chooseCodeList = listOne
      this.$nextTick(() => {
        this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
      })
      if (this.inspectionWelfareForm.sicknesList.length > 0) {
        this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
      }
    },
    eventMove(type) {
      const index = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
      if (!type) {
        if (index == 0) return
        const currRow = this.inspectionWelfareForm.sicknesList.splice(index, 1)[0]
        this.inspectionWelfareForm.sicknesList.splice(index - 1, 0, currRow)
      } else {
        if (index == this.inspectionWelfareForm.sicknesList.length - 1) return
        const currRow = this.inspectionWelfareForm.sicknesList.splice(index, 1)[0]
        this.inspectionWelfareForm.sicknesList.splice(index + 1, 0, currRow)
      }
      this.sickIndex = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
      this.sickInfo = { ...this.inspectionWelfareForm.sicknesList[this.sickIndex] }
    },

    cellStyle({ row }) {
      if (!row.ifQualified && !row.ifMissItem) {
        return 'color:red !important'
      }
    },
    showDeptDetail(row) {
      this.$msSystem.get(
        this.api + '/npe/getBhkRecordFlwcntInfo-1',
        { deptId: row.deptId, bhkId: this.bhkId },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.allConcDetailListDetail = data.flwcntConc.bhksubExpList
            this.ksjlShow = true
          }
        },
        () => {
          this.$msSystem.message(`数据查询失败`, 'error')
        }
      )
    },
    dragMousedown(event) {
      const mousedownY = event.clientY
      const mousedownX = event.clientX
      const top = this.$refs.fixBox.style.top.slice(0, -2)
      const left = this.$refs.fixBox.style.left.slice(0, -2)
      document.onmousemove = event => {
        const mousemoveY = event.clientY
        const mousemoveX = event.clientX
        this.$refs.fixBox.style.top = Number(top) + (mousemoveY - mousedownY) + 'px'
        this.$refs.fixBox.style.left = Number(left) + (mousemoveX - mousedownX) + 'px'
      }
      document.onmouseup = () => {
        document.onmousemove = null
        document.onmouseup = null
      }
      event.stopPropagation()
      event.preventDefault()
    },
    refreshUpdate() {
      // if (this.inspectionWelfareForm.sicknesList.length > 0) {
      //   this.$nextTick(() => {
      //     const codeArr = this.inspectionWelfareForm.sicknesList.map(sick => sick.sicknesCode)
      //     this.$refs.sicknessIndex.setEchoCheckDataCodeList(codeArr)
      //   })
      // }
      if (this.chooseCodeList.length > 0) {
        this.$nextTick(() => {
          this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
        })
      }
    },
    tableCellStyle({ row }) {
      if (row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    eventSetAdvice(item, it) {
      this.$set(item, 'advice', it.advice)
    },

    computedWidth(v) {
      const allWidth = this.$refs.welfareIndex.offsetWidth
      const leftShuWidth = this.$refs.leftShu.dragHorizontalContentWidth
      if (v) {
        this.centerDragWidth = allWidth - leftShuWidth - 400
        this.$refs.centerShu && this.$refs.centerShu.setWidth(this.centerDragWidth)
      } else {
        this.centerDragWidth = allWidth - leftShuWidth - 30
        this.$refs.centerShu && this.$refs.centerShu.setWidth(this.centerDragWidth)
      }
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.sicknesCode == this.selectSicknes.sicknesCode) {
        return 'choose-row'
      }
    },
    midTableRowClick(row) {
      this.$nextTick(() => {
        setTimeout(() => {
          this.selectSicknes = { ...row }
          this.sickIndex = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
          const elet = document.querySelectorAll('.abnormal-box-item')[this.sickIndex] || {}
          const container = this.$refs.scrollContainer || {}
          // 将滚动容器滚动到指定位置
          container.scrollTop = elet?.offsetTop ? elet?.offsetTop - 100 : 0 // 滚动到距离顶部 500px 的位置
          this.sickInfo = { ...this.inspectionWelfareForm.sicknesList[this.sickIndex] }
        }, 200)
      })
    },

    setCurrentWidth(value) {
      this.domWidth = value - 30
    },
    eventShowAdvice(type) {
      this.isShow = type
    },
    //疾病选择确认
    eventSicknessConfirm() {
      const sicknesList = this.$refs.sicknessIndex.getCheckDataList()
      if (sicknesList.length == 0) {
        this.inspectionWelfareForm.sicknesList = []
        this.chooseCodeList = []
        this.$nextTick(() => {
          this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
        })
        return
      }

      if (this.inspectionWelfareForm.sicknesList.length == 0) {
        this.inspectionWelfareForm.sicknesList = sicknesList
        this.chooseCodeList = sicknesList.map(it => it.sicknesCode)
        this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
        this.initSortable()
        return
      }

      this.$msSystem.postJson(
        this.api + '/npe/mergeComplexSicknesList-1',
        {
          dgnSicknesList: this.inspectionWelfareForm.sicknesList,
          chooseSicknesList: sicknesList
        },
        true,
        true,
        res => {
          if (res.type == '00') {
            this.inspectionWelfareForm.sicknesList = res.sickList
            this.inspectionWelfareForm.sicknesList.forEach(it => {
              this.$set(it, 'msChecked', false)
            })
            this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
            this.$nextTick(() => {
              this.sortable.getRectList()
              this.chooseCodeList = res.chooseCodeList
              this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
            })
          }
        }
      )
    },
    //删除异常指标
    deleteAbnormal(row) {
      //疾病库删除
      const idx = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == row.sicknesCode)
      const index = this.chooseCodeList.findIndex(it => it == row.sicknesCode)
      this.inspectionWelfareForm.sicknesList.splice(idx, 1)
      this.chooseCodeList.splice(index, 1)
      if (this.sickIndex == idx) {
        if (this.inspectionWelfareForm.sicknesList.length > 0) this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
      }
      this.$nextTick(() => {
        this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
        this.sortable.getRectList()
      })
    },
    /**
     * 处理保存的数据级
     */
    /**
     * 处理保存的数据级
     */
    dealWidthAction(inspectionWelfareForm) {
      const data = {}
      if (!inspectionWelfareForm) {
        return
      }
      data.dgnId = inspectionWelfareForm.dgnId
      data.mhkadv = inspectionWelfareForm.mhkadv
      data.rhkDate = inspectionWelfareForm.rhkDate
      data.mhkadvType = inspectionWelfareForm.ifRhk ? 3 : ''
      const sicknesList = []
      inspectionWelfareForm.sicknesList.forEach((sick, index) => {
        const sickinfo = {
          sicknesCode: sick.sicknesCode,
          source: sick.deptName,
          advice: sick.advice,
          medint: sick.medint,
          comcau: sick.comcau,
          ifFocus: sick.ifFocus,
          num: index,
          subSicknesList: sick.subSicknesList
        }
        sicknesList.push(sickinfo)
      })
      data.sicknesList = sicknesList
      const dgnrecprarhkList = []
      inspectionWelfareForm.bhkitmcombiList.forEach(bhkitmcombiId => {
        dgnrecprarhkList.push({
          bhkitmcombiId: bhkitmcombiId
        })
      })
      data.dgnrecprarhkList = dgnrecprarhkList
      data.healthAdvice = inspectionWelfareForm.healthAdvice
      return data
    },
    eventTableCurrent(row) {
      const rowBak = JSON.parse(JSON.stringify(row))
      this.selectRow = { ...row }
      const that = this
      that.ifWatchMark = false
      that.inspectionWelfareForm.dgnId = ''
      that.inspectionWelfareForm.empId = ''
      that.inspectionWelfareForm.comTag = ''
      that.inspectionWelfareForm.mhkadv = ''
      that.inspectionWelfareForm.healthAdvice = ''
      that.inspectionWelfareForm.exveRmk = ''
      that.inspectionWelfareForm.sicknesList = []
      that.inspectionWelfareForm.flwcntConcDetailList = []
      that.inspectionWelfareForm.noQualCombiCodeList = []
      that.inspectionWelfareForm.bhkitmcombiList = []
      that.inspectionWelfareForm.deptSickList = []
      that.inspectionWelfareForm.searchSicknesInput = ''
      that.sickInfo = {}
      that.sickIndex = -1
      that.inspectionWelfareForm.searchSicknesInput = ''
      that.allConcDetailList = []
      that.delayBhkcombiCodeList = []
      that.chooseCodeList = []
      // 清除复检信息
      that.inspectionWelfareForm.ifRhk = false
      that.inspectionWelfareForm.rhkDate = ''
      this.$nextTick(() => {
        this.$refs.sicknessIndex && this.$refs.sicknessIndex.setClear()
      })
      if (!row) {
        this.bhkId = null
        this.$emit('changeButtonDisabled', null, true)
        return
      }
      that.bhkId = row.rid || null
      that.inspectionWelfareForm.empId = row.fkByEmpId.rid
      that.inspectionWelfareForm.dgnId = row.dgnId
      const data = {
        dgnId: row.dgnId
      }
      that.$store.commit('ROUTER_LOADING', true)
      that.$msSystem.get(
        that.api + '/npe/getDgnwelfare-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            that.$store.commit('ROUTER_LOADING', false)
            const dgnwelfare = data.dgnwelfare

            const remindMessList = data.remindMessList || []
            this.$emit('setMessageList', JSON.parse(JSON.stringify(remindMessList)))
            // 完成标记
            that.inspectionWelfareForm.ifReview = data.ifReview
            that.inspectionWelfareForm.comTag = dgnwelfare.comTag
            that.inspectionWelfareForm.mhkadv = dgnwelfare.mhkadv || ''
            that.inspectionWelfareForm.healthAdvice = dgnwelfare.healthAdvice || ''
            that.inspectionWelfareForm.exveRmk = dgnwelfare.exveRmk || ''
            that.inspectionWelfareForm.ifRhk = dgnwelfare.mhkadvType === 3
            that.inspectionWelfareForm.rhkDate = dgnwelfare.rhkDate || ''
            that.inspectionWelfareForm.noQualCombiCodeList = dgnwelfare.bhkcombiCodeList || []
            // 科室小结
            that.inspectionWelfareForm.flwcntConcDetailList = dgnwelfare.flwcntConcDetailList || []

            that.delayBhkcombiCodeList = dgnwelfare.delayBhkcombiCodeList || []
            that.inspectionWelfareForm.dgnrecprarhkList = dgnwelfare.dgnrecprarhkList || []
            that.inspectionWelfareForm.bhkitmcombiList = that.inspectionWelfareForm.dgnrecprarhkList.map(item => item.bhkitmcombiId)
            const bhkitmcombiCodeList = that.inspectionWelfareForm.dgnrecprarhkList.map(item => item.bhkitmcombiCode)
            that.allConcDetailList = dgnwelfare.allConcDetailList || []

            // 福利主检选中的疾病
            this.inspectionWelfareForm.sicknesList = dgnwelfare.sicknesList || []
            // 初始化拖拽
            if (this.inspectionWelfareForm.sicknesList.length > 0) this.initSortable()

            this.inspectionWelfareForm.deptSickList = JSON.parse(JSON.stringify(dgnwelfare.sicknesList))

            this.chooseCodeList = data.simpleCodeList || []
            this.$nextTick(() => {
              this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
            })
            if (this.inspectionWelfareForm.sicknesList.length > 0) {
              this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
            }

            this.$emit('changeButtonDisabled', dgnwelfare.comTag, rowBak.dgnLock)
            // 自动生成检查结果
            if (!that.inspectionWelfareForm.mhkadv) {
              that.generateDeptResults()
            }
            that.cacheOldFormData()

            that.ifWatchMark = true
            if (data.ifRefresh && (dgnwelfare.comTag === CodeEnum.DGN_DZJ.key || dgnwelfare.comTag === CodeEnum.DGN_ZJTH.key)) {
              that.comfirmIfFreshPage()
            }
            that.$nextTick(() => {
              if (that.delayBhkcombiCodeList.length > 0) {
                that.$refs.rhkitemcomplexRef && that.$refs.rhkitemcomplexRef.setDisabledDataCodeList(that.delayBhkcombiCodeList)
              }

              that.$refs.rhkitemcomplexRef && that.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(bhkitmcombiCodeList)
              that.$refs['inspectionWelfareForm'] && that.$refs['inspectionWelfareForm'].clearValidate()
            })
          } else if (data.type === '99') {
            that.$router.push({ name: 'MsError', params: { mess: data.mess } })
            that.$store.commit('ROUTER_LOADING', false)
          } else {
            that.$msSystem.message(`${data.mess}`, 'error')
            that.$store.commit('ROUTER_LOADING', false)
          }
        },
        that.error
      )
    },

    // 获取建议结论模板
    getWelfareWordsList() {
      const that = this
      that.$msSystem.get(
        that.api + '/npe/findParameterDgnrecpraList-1',
        {
          peTypeStr: [CodeEnum.PE_WELFARE.key].join(',') // 福利
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return that.$msSystem.message(res.mess, 'error')
          }
          // 过滤福利主检结论建议模板和通用模板
          // const list = res.parameterDgnrecpraList.filter(item => item.mhktpe === CodeEnum.PE_WELFARE.key || item.mhktpe === CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
          // that.commonWords = list
          that.commonWords = res.parameterDgnrecpraList
        }
      )
    },

    /**
     * 验证复检日期
     */
    validateRhkDate: function(rules, value, callback) {
      if (!value && this.inspectionWelfareForm.ifRhk) {
        return callback(new Error('复检日期不能为空'))
      }
      return callback()
    },
    /**
     * 验证复检日期
     */
    validateBhkitmcombi: function(rules, value, callback) {
      if ((!this.inspectionWelfareForm.bhkitmcombiList || this.inspectionWelfareForm.bhkitmcombiList.length === 0) && this.inspectionWelfareForm.ifRhk) {
        return callback(new Error('复检项目不能为空'))
      }
      return callback()
    },

    /**
     * 恢复检查结果以及建议
     */
    recoveryMhkadv() {
      const that = this
      // 科室结果有值 则需要提醒是否覆盖
      if (that.inspectionWelfareForm.mhkadv) {
        that.comfirmChangeDeptResults(function() {
          that.generateDeptResults()
        })
      } else {
        that.generateDeptResults()
      }
    },

    /**
     * 合格
     */
    qualified() {
      // that.$msApiCache.parameterCacheValue(that, CodeEnum.FL_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      if (this.inspectionWelfareForm.mhkadv) {
        this.comfirmChangeDeptResults(() => {
          this.inspectionWelfareForm.mhkadv = this.qualifiedConclusion
        })
      } else {
        this.inspectionWelfareForm.mhkadv = this.qualifiedConclusion
      }
      // })
      this.$refs.inspectionWelfareForm.clearValidate(['mhkadv'])
    },

    /**
     * 生成科室结果
     */
    generateDeptResults() {
      const flwcntConcDetailList = this.inspectionWelfareForm.flwcntConcDetailList
      if (flwcntConcDetailList && flwcntConcDetailList.length > 0) {
        this.inspectionWelfareForm.mhkadv = ''
        let mhkadv = ''
        flwcntConcDetailList.forEach(conc => {
          mhkadv += '【' + conc.deptName + '】：' + conc.organSummary.replaceAll('\n', '；') + '\n'
        })
        mhkadv += this.UnqualifiedConclusion
        this.$set(this.inspectionWelfareForm, 'mhkadv', mhkadv)
      } else {
        this.$set(this.inspectionWelfareForm, 'mhkadv', this.qualifiedConclusion)
      }
      this.$nextTick(function() {
        this.$refs.inspectionWelfareForm.clearValidate(['mhkadv'])
      })
    },
    /**
     * 确实是否覆盖
     */
    comfirmChangeDeptResults(callback) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('已填写检查结果以及建议，是否确定覆盖？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          callback()
        })
    },

    /**
     * 疾病行选中事件
     */
    tableRowClick(row, index) {
      this.sickInfo = { ...row }
      this.sickIndex = index
      this.selectSicknes = { ...row }
    },

    /**
     * 确定勾选复检按钮
     */
    checkIfRhkBtn() {
      const that = this
      if (that.inspectionWelfareForm.ifRhk) {
        that.$nextTick(() => {
          that.inspectionWelfareForm.rhkDate = new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)
          that.$refs.rhkitemcomplexRef && that.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(this.inspectionWelfareForm.noQualCombiCodeList)
          that.changeRhkItems()
          that.$refs['inspectionWelfareForm'] && that.$refs['inspectionWelfareForm'].clearValidate()
        })
      } else {
        that.inspectionWelfareForm.bhkitmcombiList = []
        that.$nextTick(() => {
          that.inspectionWelfareForm.rhkDate = new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)
          that.$refs.rhkitemcomplexRef && that.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList([])
          that.$refs['inspectionWelfareForm'] && that.$refs['inspectionWelfareForm'].clearValidate()
        })
        that.inspectionWelfareForm.rhkDate = ''
      }
    },
    /**
     * 确定选中体检项目
     */
    changeRhkItems() {
      const res = this.$refs.rhkitemcomplexRef.getCheckDataList()
      this.inspectionWelfareForm.bhkitmcombiList = res.length > 0 ? res.map(item => item.rid) : []
      this.$refs['inspectionWelfareForm'].clearValidate('bhkitmcombiList')
    },

    comfirmWords(multipleSelection) {
      let words = ''
      if (multipleSelection) {
        multipleSelection.forEach((row, index) => {
          if (this.inspectionWelfareForm.healthAdvice.indexOf(row.mhkadv) === -1) {
            if (index === multipleSelection.length - 1) {
              words += row.mhkadv
            } else {
              words += row.mhkadv + '\r\n'
            }
          }
        })
      }
      if (words) {
        if (this.inspectionWelfareForm.healthAdvice) {
          this.$set(this.inspectionWelfareForm, 'healthAdvice', (this.inspectionWelfareForm.healthAdvice += '\r\n' + words))
        } else {
          this.inspectionWelfareForm.healthAdvice = ''
          this.$set(this.inspectionWelfareForm, 'healthAdvice', (this.inspectionWelfareForm.healthAdvice += words))
        }
      }
      this.$nextTick(function() {
        this.$refs.inspectionWelfareForm.clearValidate(['healthAdvice'])
      })
    },

    /**
     * 恢复异常有疾病
     */
    recoverySicknes(flage) {
      if (this.inspectionWelfareForm.sicknesList.length > 0) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('已填写异常指标解读，是否确定覆盖？', '信息提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(() => {
            this.inspectionWelfareForm.sicknesList[this.sickIndex].advice = this.inspectionWelfareForm.sicknesList[this.sickIndex].basicAdvice
          })
      }
    },

    /**
     * 是否确定重新主检
     */
    comfirmIfFreshPage() {
      const that = this
      that.$msSystem
        .windowTop()
        .vm.$confirm('该人员体检信息已发生改变，是否确定重新主检？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          // 重新生成结论
          that.generateDeptResults()
          // 福利主检选中的疾病
          that.inspectionWelfareForm.sicknesList = []
          // 清空选中状态
          that.sickInfo = {}
          that.sickIndex = -1
          that.cacheOldFormData()

          that.inspectionWelfareForm.sicknesList = JSON.parse(JSON.stringify(that.inspectionWelfareForm.deptSickList))

          this.$nextTick(() => {
            // 科室中的异常指标
            this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
          })
        })
    },

    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      this.oldDataText = JSON.parse(JSON.stringify(this.dealWidthAction(this.inspectionWelfareForm)))
      this.editingMark = false
      this.$emit('changeEditingMark', this.editingMark)
    },

    /**
     * 选择
     */
    selectAdvice() {
      this.$refs.proposalWelfareIndex && this.$refs.proposalWelfareIndex.setShowDialog(this.commonWords)
    },
    eventClearValidate() {
      this.$nextTick(() => {
        this.$refs.inspectionWelfareForm.clearValidate()
      })
    },
    submit() {
      return new Promise((resolve, reject) => {
        this.$refs['inspectionWelfareForm'].validate(valid => {
          if (valid) {
            resolve()
          } else {
            reject()
          }
        })
      })
    }
  },
  beforeDestroy() {
    this.sortable?.destroy()
    this.sortable = null
  }
}
</script>

<style lang="less" scoped>
.welfare-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: auto;
  border-left: 1px solid #c6cfde;
  &-content {
    flex: 1;
    height: 0;
    overflow: auto;
  }
  .inspection-rmk-line {
    display: flex;
    padding: 5px;
    font-size: 12px;
    color: #004bc7;
    user-select: none;
    background: #fff4f4;
    border-bottom: 1px #c6cfde solid;
    &-icon {
      width: 16px;
      height: 16px;
      margin-right: 6px;
      margin-left: 10px;
      content: url('../../../../assets/images/inspection/img_danger.png');
    }
  }
  &-contentform {
    display: flex;
    width: 100%;
    height: 100%;
    .ms-subtitle-button {
      margin-left: 9px;
      .el-button {
        padding: 0;
        font-size: 12px;
        color: rgba(0, 0, 0, 1);
        i {
          float: left;
          width: 12px;
          height: 12px;
          margin-right: 4px;
        }
      }
      &-recovery {
        width: 14px;
        height: 10px;
        content: url('../../../../assets/images/inspection/recovery.svg');
      }
      &-qualified {
        content: url('../../../../assets/images/inspection/qualified.svg');
      }
      &-select {
        content: url('../../../../assets/images/inspection/select.svg');
      }
    }
  }
  &-left {
    display: flex;
    flex: 2.5;
    flex-direction: column;
    // flex-shrink: 0;
    min-width: 330px;
    height: 100%;
    overflow: auto;
    border-right: 1px solid #c6cfde;
    //width: 330px;
    .person-info-box {
      padding: 13px;
      border-bottom: 1px #c6cfde solid;
      .name {
        margin-right: 5px;
        font-size: 14px !important;
        font-weight: 500 !important;
        color: #244e7d !important;
      }
      .man-color {
        color: #75b9eb !important;
      }
      .woman-color {
        color: #ff3ec9 !important;
      }
    }
    .ms-subtitle-textarea {
      box-sizing: border-box;
      padding: 13px;
      border-bottom: 1px #c6cfde solid;
      /deep/ .el-textarea__inner {
        // height: 100% !important;
      }
      /deep/ .el-form-item__content {
        // height: 100%;
      }
      .el-textarea {
        // height: 100% !important;
      }
      .el-form-item {
        width: 100%;
        height: 100%;
      }
    }
    .welfare-rhk-line {
      padding: 12px 12px 0;
      border-bottom: 1px #c6cfde solid;
    }
    .ms-subtitle-healthtextarea {
      // flex: 1;
      // height: 100px;
      box-sizing: border-box;
      padding: 13px;

      // /deep/ .el-textarea__inner {
      //   height: 100%;
      // }
      // /deep/ .el-form-item__content {
      //   height: 100%;
      // }
      // .el-textarea {
      //   height: 100%;
      // }
      .el-form-item {
        width: 100%;
        height: 100%;
      }
    }
  }
  &-center {
    display: flex;
    flex: 3;
    flex-direction: column;
    height: 100%;
    .sick-header {
      width: 100%;
      background: #f1f4f9 !important;
      border-top: 1px solid #c6cfde;
      .sick-col {
        text-align: center;
        &.sick-name-col {
          display: flex;
          align-items: center;
        }
      }
      .sick-row {
        display: flex;
        border-right: 1px solid #c6cfde;
        border-left: 1px solid #c6cfde;
      }
    }
    .sick-row {
      width: 100%;
      .sick-col {
        height: 30px;
        padding: 0 12px;
        font-size: 12px;
        line-height: 30px;
        color: #14285d;
        border-bottom: 1px solid #c6cfde;
        .iconfont {
          font-size: 12px;
          color: #666;
          cursor: pointer;
        }
        /deep/.el-button {
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          font-size: 12px !important;
        }
        &:first-child {
          width: 60px;
          text-align: center;
        }
        &:nth-child(2) {
          flex: 1;
          width: 0;
          overflow: hidden; /* 隐藏超出容器的内容 */
          text-overflow: ellipsis;
          // border-right: 1px solid #c6cfde;
          white-space: nowrap; /* 确保文本不换行 */
          border-left: 1px solid #c6cfde;
        }
        &:nth-child(3) {
          width: 80px;
          text-align: center;
          border-right: 1px solid #c6cfde;
          border-left: 1px solid #c6cfde;
        }
        &:last-child {
          width: 80px;
          text-align: center;
        }
      }
    }
    /deep/.table-box {
      display: flex;
      flex: 1;
      flex-direction: column;
      line-height: normal;
      // border-top: 1px solid #c6cfde;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
      border-left: 1px solid #c6cfde;
      .sick-row {
        cursor: pointer;
        &._active {
          .sick-col {
            background: #ffd479 !important;
          }
        }
      }
      .sick-row:nth-child(2n + 1) {
        background: #fff !important;
      }
      .sick-row:nth-child(2n) {
        background: #f1fafe !important;
      }
      .sick-sub-row {
        > div {
          height: 30px;
          padding: 0 12px;
          font-size: 12px;
          line-height: 30px;
          color: #14285d;
          background: #fff;
          border-bottom: 1px solid #c6cfde;
        }
      }
      .choose-row {
        .el-table__cell {
          background-color: rgb(255 212 121) !important;
        }
      }
    }
    .ms-anomaly-index {
      box-sizing: border-box;
      display: none;
      height: 0;
      // padding: 9px 11px;
      overflow: auto;
      .ms-anomaly-title {
        width: 100%;
        margin-bottom: 7px;
        font-size: 12px;
        color: rgba(34, 84, 140, 1);
      }
      .ms-anomaly-text {
        width: 100%;
        margin-bottom: 7px;
        font-size: 12px;
        color: rgba(32, 41, 55, 1);
      }
      &._isshow {
        display: block;
        height: auto !important;
      }
    }
    .ms-headline-iconfont {
      display: flex;
      justify-content: center;
      width: 40px;
      height: 28px;
      color: #76859f;
      text-align: center;
      cursor: pointer;
    }
  }
  &-right {
    display: flex;
    flex: 2;
    flex-direction: column;
    // min-width: 350px;
    // border-left: 1px solid #c6cfde;
    height: 100%;
    .subtitle {
      height: 30px;
      padding-left: 12px;
      line-height: 30px;
      color: rgb(91, 100, 144);
      background: rgb(222, 230, 238);
    }
    .abnormal-box {
      flex: 1;
      height: 0;
      overflow: auto;
      &-item {
        background: #fff;
        &-top {
          display: flex;
          justify-content: space-between;
          height: 30px;
          padding: 0 13px;
          border-bottom: 1px solid #c6cfde;
          > div {
            line-height: 30px;
          }
          &-cont {
            display: flex;
            flex: 1;
            width: 0;
            > div {
              flex: 1;
              width: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
        }
        &-text {
          padding: 5px 13px 0;
          // border-bottom: 1px solid #c6cfde;
        }
        &-bottom {
          display: flex;
          .tag {
            width: 70px;
            height: 20px;
            margin: 0 8px 8px;
            font-size: 12px;
            line-height: 20px;
            text-align: center;
            cursor: pointer;
            border-radius: 2px;
          }

          border-bottom: 1px solid #c6cfde;
        }
        &._active {
          background: #ffd479;
        }
      }
    }
  }
  .welfare-index-lefthide {
    position: relative !important;
    display: flex;
    flex-direction: column;
    width: 24px;
    height: 100%;
    background: #f2f7f9 !important;
    border-left: 1px solid #c6cfde;
  }
  .welfare-index-lefthide-btnbox {
    display: flex !important;
    align-items: center;
    justify-content: center;
    width: 100% !important;
    height: 30px !important;
    color: #22548c !important;
    cursor: pointer !important;
  }
  .welfare-index-lefthide-textbox {
    display: flex !important;
    flex: 1 !important;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 0 !important;
    font-size: 12px !important;
    color: #22548c !important;
    text-align: center;
  }
  .left-btnbox {
    position: absolute;
    right: 10px;
    color: #76859f;
    cursor: pointer;
  }
  .advice-headline {
    align-items: center !important;
    line-height: normal !important;
  }
  .ksjl {
    font-size: 12px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.2);
    .drag-head {
      display: flex;
      justify-content: space-between;
      height: 30px;
      padding: 0 10px;
      line-height: 30px;
      cursor: all-scroll;
      background: #f2f7f9;
      border-bottom: 1px solid #dcdfe6;
      span:nth-child(2) {
        cursor: pointer;
      }
    }
    .dept-1 {
      height: 30px;
      padding: 0 10px;
      line-height: 30px;
      background: #fff;
      border-bottom: 1px solid #dcdfe6;
      &:hover {
        background: #f2f7f9;
      }
    }
  }
  .movebtn {
    height: 20px !important;
    > :first-child {
      color: #000 !important;
    }
  }
}
</style>
<style lang="less">
.advice-popover {
  padding: 0 !important;
}
.advice-box {
  width: 300px;
  max-height: 600px;
  overflow: auto;
  background: #fff;
  border: 1px solid #d1d6df;
  &-item {
    cursor: pointer;
    .content {
      padding: 5px 15px;
      font-size: 12px;
      font-weight: 400;
      line-height: 18px;
      color: #000;
      letter-spacing: 0;
    }
    .active {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 24px;
      color: #22548c;
      border-top: 1px dashed rgba(157, 215, 253, 1);
      opacity: 0;
      > div {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
      }
    }
    & + & {
      border-top: 1px solid rgba(209, 214, 223, 1);
    }
    &:hover {
      background: rgba(230, 246, 253, 1);
      .active {
        opacity: 1;
      }
    }
  }
}
.multilinehide {
  width: 100% !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
