<template>
  <div class="welfare-index" ref="welfareIndex">
    <el-form style="width:100%;height:100%" class="ms-form" key="msForm" :rules="inspectionWelfareFormRules" ref="inspectionWelfareForm" :model="inspectionWelfareForm" label-position="right" submit.native.prevent>
      <div class="welfare-index-content" ref="welfareContent">
        <Shu :innerWidth="centerDragWidth" :innerMinWidth="300" :innerMaxWidth="2000" widthKey="occuPartBThree">
          <div class="welfare-index-center" ref="myElement">
            <!-- <ms-scrollbar-y style="height: 100%  !important" @scrollTop="scrollEvent"> -->
            <ms-headline title="异常指标" slotLayout="left" style="border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
              <div class="ms-subtitle-button">
                <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(0)" :disabled="!inspectionWelfareForm.ifEdit">上移</el-button>
                <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(1)" :disabled="!inspectionWelfareForm.ifEdit">下移</el-button>
                <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMerge" :disabled="isMerge">合并</el-button>
                <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="packUp" :disabled="!inspectionWelfareForm.ifEdit">收起</el-button>
              </div>
            </ms-headline>
            <div v-show="inspectionWelfareForm.ifEdit" class="ms-table-bottom-line" style="padding: 8px 12px;border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
              <WelfareSickness innerWidth="100%" class="select-complex-change-style" ref="sicknessIndex" :disabled="!inspectionWelfareForm.ifEdit" @eventConfirm="eventSicknessConfirm" placeholder="请选择疾病" @refreshUpdate="refreshUpdate"></WelfareSickness>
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
                <!-- <el-table ref="sickNesMultipleTable" class="ms-table" row-key="sicknesCode" :key="tableKey" style="width: 100%;height:100%" :data="inspectionWelfareForm.sicknesList" border stripe :row-class-name="tableRowClassName" @row-click="midTableRowClick">
                  <el-table-column prop="isChecked" label="操作" width="60" v-if="inspectionWelfareForm.ifEdit" align="center">
                    <template slot-scope="scope">
                      <el-checkbox v-if="scope.row.deptName !== '疾病库'" class="ms-checkbox" :value="scope.row.isChecked" @change="deleteAbnormal(scope.row, 1)"></el-checkbox>
                      <el-button v-else class="trash-icon ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteAbnormal(scope.row, 0)"></el-button>
                    </template>
                  </el-table-column>
                  <el-table-column min-width="55" width="55" label="序号" header-align="center" align="center">
                    <template slot-scope="scope">
                      {{ scope.$index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="sicknesName" label="异常指标" header-align="center" align="left"></el-table-column>
                  <el-table-column prop="deptName" min-width="50" label="来源" header-align="center" align="center"></el-table-column>
                  <el-table-column prop="ifFocus" min-width="80" width="80" label="重点关注" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox :disabled="!inspectionWelfareForm.ifEdit" class="ms-checkbox" :value="scope.row.ifFocus" @change="changeFocus(scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                  <template slot="empty">
                    <empty-index v-if="inspectionWelfareForm.sicknesList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
                  </template>
                </el-table> -->
                <template v-if="inspectionWelfareForm.sicknesList && inspectionWelfareForm.sicknesList.length > 0">
                  <div class="sick-box">
                    <div class="sick-row" :class="{ _active: item.sicknesCode == selectSicknes.sicknesCode }" v-for="(item, idx) in inspectionWelfareForm.sicknesList" :key="item.sicknesCode" @click="midTableRowClick(item)">
                      <div style="display: flex;width: 100%;">
                        <div class="sick-col">
                          <i v-if="item.subSicknesList && item.subSicknesList.length > 0" class="iconfont icon_fr-Right-L" :style="{ display: 'inline-block', transform: item.expend ? 'rotate(90deg)' : '' }" @click="eventExpend(item)"></i>
                          <el-checkbox v-else class="ms-checkbox" v-model="item.msChecked" :disabled="!inspectionWelfareForm.ifEdit"></el-checkbox>
                        </div>
                        <div class="sick-col">{{ item.sicknesName }}</div>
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
            <!-- <div class="btn-box">
              只显示已选项
              <el-switch v-model="isSelect" style="margin-left:5px" @change="switchChange"></el-switch>
            </div> -->
          </div>
        </Shu>

        <div class="welfare-index-right" v-if="ifShowRight">
          <ms-headline title="异常指标" slotLayout="left">
            <div class="ms-subtitle-button">
              <!-- <el-button type="text" @click="recoverySicknes(true)" :disabled="!inspectionWelfareForm.ifEdit"> -->
              <el-button type="text" @click="recoverySicknesCurrent(true)" :disabled="!inspectionWelfareForm.ifEdit">
                <i class="ms-subtitle-button-recovery" />
                恢复
              </el-button>
            </div>
            <div class="left-btnbox" @click="ifShowRight = false">
              <i :class="ifShowIcon" />
            </div>
          </ms-headline>

          <div class="abnormal-box" ref="scrollContainer">
            <div class="abnormal-box-item" :class="{ _active: sickIndex == index }" v-for="(item, index) in inspectionWelfareForm.sicknesList" :key="item.sicknesCode">
              <div class="abnormal-box-item-top">
                <div class="abnormal-box-item-top-cont">
                  <div>
                    <el-input class="ms-input" style="width: 150px!important;" :disabled="!inspectionWelfareForm.ifEdit" v-model="item.sicknesName" placeholder="" @change="nameChange(item, sickIndex)" maxlength="40"></el-input>
                  </div>
                </div>
                <div class="ms-subtitle-button" v-if="item.adviceList && item.adviceList.length > 1">
                  <el-popover popper-class="advice-popover" placement="bottom" width="300" trigger="click">
                    <div class="advice-box">
                      <div class="advice-box-item" v-for="(it, idx) in item.adviceList" :key="idx">
                        <div class="content">
                          {{ it.advice }}
                        </div>
                        <div class="active">
                          <div @click="eventSetAdvice(item, it)">
                            <img style="margin-right:3px" src="~@/assets/images/inspection/add.svg" alt="" />
                            添加
                          </div>
                        </div>
                      </div>
                    </div>

                    <el-button slot="reference" type="text">
                      <i class="ms-subtitle-button-select" />
                      选择健康建议
                    </el-button>
                  </el-popover>
                </div>
              </div>
              <div class="abnormal-box-item-text">
                <el-form-item :prop="'sicknesList.' + index + '.advice'" style="width: 100%;" :rules="inspectionWelfareFormRules.advice">
                  <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" autosize v-model="item.advice" placeholder="" @change="contentChange(item, sickIndex)"></el-input>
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
    <!-- <empty-index v-show="!inspectionWelfareForm.dgnId" style="height: 100% !important;" :type="2"></empty-index> -->
    <!--选择主检结论常用语和处理建议常用语弹出框-->
    <MergeDialog ref="mergeRef"></MergeDialog>
  </div>
</template>

<script>
import MergeDialog from '@/views/inspection/occu/healthAdvice/MergeDialog.vue'
import WelfareSickness from '@/components/system/welfareSickness/Index.vue'
// import Drag from './Drag.vue'
import Shu from './Shu.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
import Draggable from '../../welfare/js/ms-drag-sort'
export default {
  name: 'Welfare',
  props: {
    searchState: {
      type: String,
      default: ''
    },
    btnDisabled: {
      type: Boolean,
      default: false
    }
  },
  components: { Shu, MergeDialog, WelfareSickness },
  data() {
    return {
      tableKey: 0,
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
        ifEdit: true,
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
        noQualCombiCodeList: []
      },
      inspectionWelfareFormRules: {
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
        bhkitmcombiList: [{ required: true, validator: this.validateBhkitmcombi, trigger: ['blur'] }]
      },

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

      bhkId: '',
      sicknesList: [],
      dgnwelfareSicknesList: [],
      ifFirst: '',
      domHight: 0,
      domWidth: 0,
      selectSicknes: {},
      ifShowRight: false,
      isShowAdvice: false,
      sortable: null,
      deptArr: [],
      centerDragWidth: 400,
      ifHasAdvice: true,
      isSelect: true,
      hideSickShowList: [],
      chooseCodeList: []
    }
  },
  computed: {
    fixStyle() {
      return `position: fixed;top: 0px;left: 0px;z-index: 999999999;`
    },
    ifShowIcon() {
      return !this.ifShowRight ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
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
      const arr = this.inspectionWelfareForm.sicknesList && this.inspectionWelfareForm.sicknesList.length > 0 ? this.inspectionWelfareForm.sicknesList.filter(it => it.msChecked) : []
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
    btnDisabled: {
      handler(v) {
        this.inspectionWelfareForm.ifEdit = !v
      },
      immediate: true
    },
    bhkId: {
      handler(v) {
        this.$emit('changeBhkId', v)
      }
    }
  },
  mounted() {
    //福利主检是否需要健康建议参数
    this.$msApiCache.parameterCacheValue(this, 'IF_FL_PETYPE_ADVICE', data => {
      this.ifHasAdvice = data == '1' ? true : false
    })
    const that = this
    // that.$msBases.listenDocumentWH(document.getElementsByClassName('welfare-rhk-line'), that.welfareRhkWidth)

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

      // const dom = this.$refs.sickNesMultipleTable.bodyWrapper
      // dom.addEventListener('scroll', this.handleScroll)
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
    jbpp(list, codeList) {
      if (list && list.length > 0) {
        this.inspectionWelfareForm.sicknesList = list
        this.chooseCodeList = codeList
        this.$nextTick(() => {
          this.$refs.sicknessIndex.setEchoCheckDataCodeList(codeList)
        })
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
    switchChange() {
      if (this.isSelect) {
        this.hideSickShowList = this.inspectionWelfareForm.sicknesList.filter(it => {
          if (it.deptName !== '疾病库' && !it.isChecked) {
            return it
          }
        })
        this.inspectionWelfareForm.sicknesList = this.inspectionWelfareForm.sicknesList.filter(it => {
          if (it.deptName == '疾病库' || it.isChecked) {
            return it
          }
        })
      } else {
        if (this.hideSickShowList.length > 0) {
          this.inspectionWelfareForm.sicknesList.push(...this.hideSickShowList)
        }
      }
    },
    refreshUpdate() {
      if (this.chooseCodeList.length > 0) {
        this.$nextTick(() => {
          this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
        })
      }
    },
    nameChange(item, index) {
      const indexx = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == item.sicknesCode)
      this.inspectionWelfareForm.sicknesList[indexx].sicknesName = item.sicknesName
      // this.inspectionWelfareForm.sicknesList[index].sicknesName = item.sicknesName
    },
    contentChange(item, index) {
      const indexx = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == item.sicknesCode)
      this.inspectionWelfareForm.sicknesList[indexx].advice = item.advice
      // this.inspectionWelfareForm.sicknesList[index].advice = item.advice
    },
    eventSetAdvice(item, it) {
      this.$set(item, 'advice', it.advice)
    },
    changeFocus(row) {
      row.ifFocus = !row.ifFocus
      const indx = this.inspectionWelfareForm.sicknesList.findIndex(it => it.sicknesCode == row.sicknesCode)
      this.$set(this.inspectionWelfareForm.sicknesList[indx], 'ifFocus', row.ifFocus)
    },
    computedWidth(v) {
      const allWidth = this.$refs.welfareIndex.offsetWidth
      if (v) {
        this.centerDragWidth = 400
      } else {
        this.centerDragWidth = allWidth - 30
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
          const container = this.$refs.scrollContainer
          // 将滚动容器滚动到指定位置
          container.scrollTop = elet?.offsetTop ? elet?.offsetTop - 100 : 0 // 滚动到距离顶部 500px 的位置
          this.sickInfo = { ...this.inspectionWelfareForm.sicknesList[this.sickIndex] }
        }, 200)
      })
    },
    setCurrentWidth(value) {
      this.domWidth = value - 30
    },
    //疾病选择确认
    eventSicknessConfirm() {
      const sicknesList = this.$refs.sicknessIndex.getCheckDataList()
      if (sicknesList.length == 0) {
        this.inspectionWelfareForm.sicknesList = []
        this.chooseCodeList = []
        return
      }

      if (this.inspectionWelfareForm.sicknesList == 0) {
        this.inspectionWelfareForm.sicknesList = sicknesList
        this.chooseCodeList = sicknesList.map(it => it.sicknesCode)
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
    /**
     * 处理保存的数据级
     */
    dealWidthAction(inspectionWelfareForm) {
      const data = {}
      if (!inspectionWelfareForm) {
        return
      }
      data.dgnId = inspectionWelfareForm.dgnId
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
          sicknesName: sick.sicknesName,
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

    eventTableCurrent(row, flage = false) {
      const that = this
      that.ifWatchMark = false
      that.inspectionWelfareForm.dgnId = ''
      that.inspectionWelfareForm.empId = ''
      that.inspectionWelfareForm.comTag = ''
      that.inspectionWelfareForm.healthAdvice = ''
      that.inspectionWelfareForm.exveRmk = ''
      that.inspectionWelfareForm.sicknesList = []
      that.inspectionWelfareForm.flwcntConcDetailList = []
      that.inspectionWelfareForm.deptSickList = []
      that.inspectionWelfareForm.searchSicknesInput = ''
      that.sickInfo = {}
      that.sickIndex = -1
      that.inspectionWelfareForm.searchSicknesInput = ''
      if (!row) {
        this.bhkId = null
        this.$emit('changeButtonDisabled', null, true)
        return
      }
      that.bhkId = row.rid || null
      that.inspectionWelfareForm.empId = row.fkByEmpId.rid
      that.inspectionWelfareForm.dgnId = row.dgnId
      const data = {
        rid: row.dgnId
      }
      that.$store.commit('ROUTER_LOADING', true)
      that.$msSystem.get(
        that.api + '/npe/getDgnSicknesInfo-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            that.$store.commit('ROUTER_LOADING', false)
            const dgnwelfare = data.dgnwelfare
            dgnwelfare.sicknesList = dgnwelfare.dgnSicknesList
            // 完成标记
            that.inspectionWelfareForm.ifReview = data.ifReview
            that.inspectionWelfareForm.comTag = dgnwelfare.comTag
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

            // 福利主检选中的疾病
            this.inspectionWelfareForm.sicknesList = dgnwelfare.sicknesList
            // 初始化拖拽
            // if (this.inspectionWelfareForm.sicknesList.length > 0) this.initSortable()

            that.inspectionWelfareForm.deptSickList = data.deptSickList

            this.chooseCodeList = data.simpleCodeList || []
            this.$nextTick(() => {
              this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.chooseCodeList)
            })

            if (this.inspectionWelfareForm.sicknesList.length > 0) {
              this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)
            }

            // that.changeButtonDisabled(dgnwelfare.comTag, row.dgnLock)
            this.$emit('changeButtonDisabled', dgnwelfare.comTag, row.dgnLock)
            that.cacheOldFormData()

            that.ifWatchMark = true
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

    /**
     * 验证复检日期
     */
    validateBhkitmcombi: function(rules, value, callback) {
      if ((!this.inspectionWelfareForm.bhkitmcombiList || this.inspectionWelfareForm.bhkitmcombiList.length === 0) && this.inspectionWelfareForm.ifRhk) {
        return callback(new Error('复检项目不能为空'))
      }
      return callback()
    },

    ifFlag(advice, it) {
      const arr = it.adviceList.map(it => it.advice)
      return arr.includes(advice)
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
     * 确定选中体检项目
     */
    changeRhkItems() {
      const res = this.$refs.rhkitemcomplexRef.getCheckDataList()
      this.inspectionWelfareForm.bhkitmcombiList = res.length > 0 ? res.map(item => item.rid) : []
      this.$refs['inspectionWelfareForm'].clearValidate('bhkitmcombiList')
    },

    /**
     * 恢复异常有疾病
     */
    recoverySicknesCurrent() {
      if (this.sickIndex === '') return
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
          this.inspectionWelfareForm.sicknesList[this.sickIndex].advice = this.inspectionWelfareForm.sicknesList[this.sickIndex].basicAdvice || this.inspectionWelfareForm.sicknesList[this.sickIndex].basicAdvice
          this.inspectionWelfareForm.sicknesList[this.sickIndex].sicknesName = this.inspectionWelfareForm.sicknesList[this.sickIndex].basicSicknesName || this.inspectionWelfareForm.sicknesList[this.sickIndex].basicSicknesName
        })
    },

    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      this.oldDataText = JSON.parse(JSON.stringify(this.dealWidthAction(this.inspectionWelfareForm)))
      // this.oldDataText = this.$msSm.md5(
      //   JSON.stringify(this.dealWidthAction(this.inspectionWelfareForm))
      //     .replaceAll('\\n', '')
      //     .replaceAll('\\r', '')
      //     .replaceAll('\\r\\n', '')
      //     .split('')
      //     .sort()
      // )
      this.editingMark = false
      this.$emit('changeEditingMark', this.editingMark)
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
          expend: false,
          ifFocus: false,
          subSicknesList: [...sourceSelectCheckArr, ...subSicknesList]
        }
      ]

      if (this.inspectionWelfareForm.sicknesList.length > 0) this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], 0)

      this.$nextTick(() => {
        this.sortable.getRectList()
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
  width: 100%;
  height: 100%;
  overflow: auto;
  &-content {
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
      &-cxbm {
        content: url('../../../../assets/images/inspection/import.svg');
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
        border-bottom: none !important;
      }
      .sick-row {
        display: flex;
        // border-left: 1px solid #c6cfde;
        border-right: 1px solid #c6cfde;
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
      border-top: 1px solid #c6cfde;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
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
    .ms-headline-iconfont {
      display: flex;
      justify-content: center;
      width: 40px;
      height: 28px;
      color: #76859f;
      text-align: center;
      cursor: pointer;
    }
    .btn-box {
      display: flex;
      align-items: center;
      height: 36px;
      padding-left: 15px;
      font-size: 12px;
      border-top: 1px solid #c6cfde;
    }
  }
  &-right {
    display: flex;
    flex: 2;
    flex-direction: column;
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
          height: 40px;
          padding: 5px 13px;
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
