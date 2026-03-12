<template>
  <div class="welfare-right-main">
    <el-form v-show="inspectionWelfareForm.dgnId" style="width:100%;height:100%" class="ms-form" key="msForm" :rules="inspectionWelfareFormRules" ref="inspectionWelfareForm" :model="inspectionWelfareForm" label-position="right" submit.native.prevent>
      <el-container class="welfare-container">
        <el-main>
          <div class="inspection-rmk-line" v-if="codeEnum.DGN_ZJTH.key === inspectionWelfareForm.comTag">
            <div class="inspection-rmk-line-icon"></div>
            <div>{{ '退回原因：' + inspectionWelfareForm.exveRmk }}</div>
          </div>
          <div class="scrollbarRef" style="width:100%;overflow-x: hidden;overflow-y: auto;" :style="codeEnum.DGN_ZJTH.key === inspectionWelfareForm.comTag ? 'height:calc(100% - 30px);' : 'height:100%;'">
            <!-- 检查结果 -->
            <ms-headline title="检查结果" slotLayout="left">
              <div class="ms-subtitle-button">
                <el-button type="text" @click="recoveryMhkadv" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-recovery" />
                  恢复
                </el-button>
                <el-divider direction="vertical"></el-divider>
                <el-button type="text" @click="qualified" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-qualified" />
                  合格
                </el-button>
              </div>
            </ms-headline>
            <div class="ms-subtitle-textarea">
              <el-form-item prop="mhkadv" :rules="inspectionWelfareFormRules.mhkadv">
                <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" :autosize="{ minRows: 4, maxRows: 6 }" v-model="inspectionWelfareForm.mhkadv" placeholder=""></el-input>
              </el-form-item>
            </div>
            <!-- 健康建议 -->
            <ms-headline title="健康建议" slotLayout="left">
              <div class="ms-subtitle-button">
                <el-button type="text" @click="selectAdvice" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-select" />
                  选择
                </el-button>
              </div>
            </ms-headline>
            <div class="ms-subtitle-textarea">
              <el-form-item>
                <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" :autosize="{ minRows: 4, maxRows: 6 }" v-model="inspectionWelfareForm.healthAdvice" placeholder=""></el-input>
              </el-form-item>
            </div>
            <div class="welfare-rhk-line">
              <el-checkbox class="ms-checkbox" style="margin-top: 1px;margin-bottom: 12px" v-model="inspectionWelfareForm.ifRhk" border :disabled="!inspectionWelfareForm.ifEdit" @change="checkIfRhkBtn">复检</el-checkbox>
              <div v-show="inspectionWelfareForm.ifRhk">
                <el-form-item prop="rhkDate" label="复检日期" label-width="70px">
                  <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="inspectionWelfareForm.rhkDate" format="yyyy-MM-dd" :disabled="!inspectionWelfareForm.ifEdit" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="startDatePicker"></el-date-picker>
                </el-form-item>
              </div>
              <div v-show="inspectionWelfareForm.ifRhk">
                <el-form-item prop="bhkitmcombiList" label-width="2px" style="width: 100%;">
                  <el-tooltip class="item" :content="getContent" placement="top-start" :disabled="!getContent">
                    <ms-complex :innerWidth="rhkSelectWidth" ref="rhkitemcomplexRef" class="ms-complex select-complex-change-style" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" placeholder="请选择复检项目" :ifCanSelectAll="false" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" @eventConfirm="changeRhkItems" :disabled="!inspectionWelfareForm.ifEdit"></ms-complex>
                  </el-tooltip>
                </el-form-item>
              </div>
            </div>
            <ms-headline title="异常指标" slotLayout="left">
              <div class="ms-subtitle-button">
                <el-button type="text" @click="recoverySicknes" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-recovery" />
                  恢复
                </el-button>
                <el-divider direction="vertical"></el-divider>
                <el-button type="text" @click="addSicknes" :disabled="!inspectionWelfareForm.ifEdit">
                  <i class="ms-subtitle-button-select" />
                  新增
                </el-button>
              </div>
            </ms-headline>
            <div class="draggable3">
              <el-table class="ms-table ms-table-welfare" ref="welfareTable" row-key="sicknesCode" highlight-current-row :data="inspectionWelfareForm.sicknesList" border @row-click="tableRowClick" :span-method="sicknesTableSpanMethod">
                <template slot="empty">
                  <empty-index style="height:220px !important;" :type="2"></empty-index>
                </template>
                <el-table-column label="疾病或异常指标" header-align="center" align="left" :resizable="false">
                  <template slot-scope="scope">
                    <div style="display: flex">
                      <div class="welfare-table-column-sick">
                        {{ scope.row.sicknesName }}
                      </div>
                      <div class="welfare-table-column-dept">
                        {{ scope.row.source }}
                      </div>
                      <div class="welfare-table-column-focus">
                        <el-form-item :prop="'sicknesList.' + scope.$index + '.ifFocus'" style="width: 100%;">
                          <el-checkbox class="ms-checkbox" v-model="scope.row.ifFocus" :disabled="!inspectionWelfareForm.ifEdit"></el-checkbox>
                        </el-form-item>
                      </div>
                    </div>
                    <div class="welfare-table-column-textarea">
                      <el-form-item :prop="'sicknesList.' + scope.$index + '.advice'" style="width: 100%;" :rules="inspectionWelfareFormRules.advice">
                        <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!inspectionWelfareForm.ifEdit" :autosize="{ minRows: 2, maxRows: 3 }" v-model="scope.row.advice" placeholder=""></el-input>
                      </el-form-item>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="" label="来源" width="220" header-align="center" align="left" :resizable="false"></el-table-column>
                <el-table-column prop="" label="是否重点关注" width="120" header-align="center" align="left" :resizable="false"></el-table-column>
                <el-table-column label="操作" width="70" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="!inspectionWelfareForm.ifEdit" @click.native.stop="deleteSicknes(scope.row, scope.$index)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-main>
        <el-aside width="274px">
          <ms-headline title="指标示意"></ms-headline>
          <div class="scrollbarRef" style="width:100%;height: calc(100vh - 84px);overflow-x: hidden; overflow-y: auto;">
            <div class="ms-anomaly-index">
              <div class="ms-anomaly-title">健康建议</div>
              <div class="ms-anomaly-text">{{ sickInfo.basicAdvice || '无' }}</div>
              <div class="ms-anomaly-title">医学解释</div>
              <div class="ms-anomaly-text">{{ sickInfo.medint || '无' }}</div>
              <div class="ms-anomaly-title">常见原因</div>
              <div class="ms-anomaly-text">{{ sickInfo.comcau || '无' }}</div>
            </div>
            <div v-if="inspectionWelfareForm.ifEdit" class="ms-table-bottom-line">
              <el-input class="ms-input ms-input-append-button" @input="searchSicknesByKey" style="width: 246px!important;margin: 11px 12px" clearable :disabled="!inspectionWelfareForm.ifEdit" v-model.trim="inspectionWelfareForm.searchSicknesInput" placeholder="请输入关键词模糊检索">
                <el-button slot="append" icon="el-icon-search" @click="searchSicknesByKey"></el-button>
              </el-input>
            </div>
            <el-table ref="sickNesMultipleTable" class="ms-table" style="width: 100%;" row-key="sicknesCode" :data="inspectionWelfareForm.deptSickShowList" border stripe @selection-change="deptSicknesChange">
              <el-table-column type="selection" width="48" :reserve-selection="true" v-if="inspectionWelfareForm.ifEdit"></el-table-column>
              <el-table-column prop="sicknesName" label="异常指标" header-align="center" align="left"></el-table-column>
              <el-table-column prop="deptName" min-width="50" label="体检科室" header-align="center" align="center"></el-table-column>
              <template slot="empty">
                <empty-index v-if="inspectionWelfareForm.deptSickShowList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
              </template>
            </el-table>
          </div>
        </el-aside>
      </el-container>
    </el-form>
    <empty-index v-show="!inspectionWelfareForm.dgnId" style="height: 100% !important;" :type="2"></empty-index>
    <el-dialog custom-class="ms-dialog" title="选择疾病" width="680px" :visible.sync="selectSicknesForm.visible" :close-on-click-modal="false" @closed="cancelSicknesDialog" v-el-drag>
      <el-container class="sicknes-dialog-container">
        <el-aside width="240px" style="background-color: #f2f7f9;border-right: 1px solid rgb(198, 207, 222);">
          <ms-headline title="待选疾病"></ms-headline>
          <div class="sicknes-dialog-search-input" style="padding: 10px;background-color: #f2f7f9;">
            <el-input class="ms-input" v-model="selectSicknesForm.keyWords" style="width: 100%!important;" placeholder="关键词检索" clearable></el-input>
          </div>
          <!-- 所有疾病 -->
          <div class="register-dialog-comb-index-box-left-tree">
            <ms-scrollbar-y style=" width: 100%;height: 403px" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="sicknesTree" :data="selectSicknesForm.treeData" node-key="sicknesCode" :default-checked-keys="selectSicknesForm.defaultCheckedKeys" :default-expanded-keys="selectSicknesForm.defaultCheckedKeys" :props="defaultSickProps" show-checkbox @check="getNodeKeys" accordion :filter-node-method="filterNodeMethod" :check-on-click-node="true" :check-strictly="true"></el-tree>
            </ms-scrollbar-y>
          </div>
        </el-aside>
        <el-main style="padding: 0;">
          <ms-headline title="已选疾病"></ms-headline>
          <el-table class="ms-table" style="width: 100%;" row-key="rid" height="450px" :data="selectSicknesForm.sicknesList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column prop="sicknesName" label="疾病名称" header-align="center" align="left"></el-table-column>
            <el-table-column prop="userNo" label="操作" width="55" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteBasicSicknes(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancelSicknesDialog">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="comfirmSelectSicknes">确认</el-button>
      </span>
    </el-dialog>
    <!--选择主检结论常用语和处理建议常用语弹出框-->
    <proposal-index ref="proposalWelfareIndex" title="健康建议" @comfirmWords="comfirmWords"></proposal-index>
  </div>
</template>

<script>
import ProposalIndex from '../../components/proposal/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '../js/tool'
import Sortable from 'sortablejs'
export default {
  name: 'WelfareContent',
  components: { ProposalIndex },
  props: {
    searchState: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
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
        deptSickShowList: [],
        ifRhk: false,
        rhkDate: '',
        bhkitmcombiList: [],
        // 不合格的项目组合
        noQualCombiCodeList: []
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
            trigger: ['blur']
          }
        ],
        rhkDate: [{ required: true, validator: this.validateRhkDate, trigger: ['blur'] }],
        bhkitmcombiList: [{ required: true, validator: this.validateBhkitmcombi, trigger: ['blur'] }]
      },
      selectSicknesForm: {
        visible: false,
        treeData: [],
        sicknesList: [],
        keyWords: '',
        defaultCheckedKeys: []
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
      defaultSickProps: {
        children: 'sicknesList',
        label: 'sicknesName'
      },
      // 合格的检查结论
      qualifiedConclusion: '',
      // 不合格的检查结论
      UnqualifiedConclusion: '',
      bhkId: ''
    }
  },
  watch: {
    'inspectionWelfareForm.sicknesList': {
      handler() {
        if (this.inspectionWelfareForm.sicknesList.length > 0) {
          this.rowDrop()
        }
      }
    },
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
    'selectSicknesForm.keyWords': {
      handler(newV) {
        this.$refs['sicknesTree'] && this.$refs['sicknesTree'].filter(newV)
      },
      deep: true
    },
    bhkId: {
      handler(v) {
        this.$emit('changeBhkId', v)
      }
    }
  },
  mounted() {
    const that = this
    that.$msBases.listenDocumentWH(document.getElementsByClassName('welfare-rhk-line'), that.welfareRhkWidth)
    // 初始化常用语
    that.getWelfareWordsList()
    // 初始化疾病库
    that.getBasicSicknesData()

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
    })
  },
  computed: {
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
    }
  },
  methods: {
    //行拖拽
    rowDrop() {
      const tbody = document.querySelector('.draggable3 .el-table__body-wrapper tbody')
      const _this = this
      Sortable.create(tbody, {
        animation: 150,
        draggable: '.draggable3 .el-table__row',
        onEnd({ newIndex, oldIndex }) {
          const currRow = _this.inspectionWelfareForm.sicknesList.splice(oldIndex, 1)[0]
          _this.inspectionWelfareForm.sicknesList.splice(newIndex, 0, currRow)
        }
      })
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
     * 选中人员事件
     */
    eventTableCurrent(row, index, ifBhkCodeSearch) {
      const that = this
      that.ifWatchMark = false
      that.inspectionWelfareForm.dgnId = ''
      that.inspectionWelfareForm.empId = ''
      that.inspectionWelfareForm.comTag = ''
      that.inspectionWelfareForm.mhkadv = ''
      that.inspectionWelfareForm.healthAdvice = ''
      that.inspectionWelfareForm.exveRmk = ''
      that.inspectionWelfareForm.sicknesList = []
      that.inspectionWelfareForm.deptSickShowList = []
      that.inspectionWelfareForm.flwcntConcDetailList = []
      that.inspectionWelfareForm.deptSickList = []
      that.inspectionWelfareForm.searchSicknesInput = ''
      that.sickInfo = {}
      that.sickIndex = -1
      that.inspectionWelfareForm.searchSicknesInput = ''
      that.selectSicknesForm.sicknesList = []
      that.selectSicknesForm.defaultCheckedKeys = []
      if (!row) {
        this.bhkId = null
        // that.changeButtonDisabled(null, true)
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
            const dgnwelfare = data.dgnwelfare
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
            // 福利主检选中的疾病
            that.inspectionWelfareForm.sicknesList = dgnwelfare.sicknesList || []
            that.delayBhkcombiCodeList = dgnwelfare.delayBhkcombiCodeList || []
            that.inspectionWelfareForm.dgnrecprarhkList = dgnwelfare.dgnrecprarhkList || []
            that.inspectionWelfareForm.bhkitmcombiList = that.inspectionWelfareForm.dgnrecprarhkList.map(item => item.bhkitmcombiId)
            const bhkitmcombiCodeList = that.inspectionWelfareForm.dgnrecprarhkList.map(item => item.bhkitmcombiCode)
            if (that.inspectionWelfareForm.sicknesList.length === 0) {
              that.$nextTick(function() {
                // 清空选中状态
                that.$refs.sickNesMultipleTable.clearSelection()
              })
            }
            // 各个科室涉及的疾病
            that.inspectionWelfareForm.deptSickList = data.deptSickList || []
            that.inspectionWelfareForm.deptSickList.forEach(deptsick => {
              deptsick.basicAdvice = deptsick.advice
            })
            that.inspectionWelfareForm.deptSickShowList = data.deptSickList || []
            // that.changeButtonDisabled(dgnwelfare.comTag, row.dgnLock)
            this.$emit('changeButtonDisabled', dgnwelfare.comTag, row.dgnLock)
            that.$store.commit('ROUTER_LOADING', false)
            // 自动生成检查结果
            if (!that.inspectionWelfareForm.mhkadv) {
              that.generateDeptResults()
            }
            that.cacheOldFormData()
            // 第一次进入主检默认选中全部疾病
            if (data.ifFirst) {
              this.generateSicknes()
              // this.$store.commit('ROUTER_LOADING', true)
              // this.$msSystem.get(
              //   this.api + '/npe/getDeptSickByBhkId-1',
              //   {
              //     bhkId: row.rid
              //   },
              //   true,
              //   true,
              //   data => {
              //     if (data.type === '00') {
              //       this.$store.commit('ROUTER_LOADING', false)
              //     } else if (data.type === '99') {
              //       this.$store.commit('ROUTER_LOADING', false)
              //       this.$router.push({ name: 'MsError', params: { mess: data.mess } })
              //     } else {
              //       this.$store.commit('ROUTER_LOADING', false)
              //       this.$msSystem.message(`${data.mess}`, 'error')
              //     }
              //   }
              // )
            } else {
              that.initDeptSicknes()
            }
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
          that.$refs.sickNesMultipleTable.clearSelection()
          that.sickInfo = {}
          that.sickIndex = -1
          that.cacheOldFormData()
        })
    },
    /**
     * 改变宽度
     */
    welfareRhkWidth(offsetWidth, offsetHeight) {
      this.rhkSelectWidth = offsetWidth - 330
      if (this.rhkSelectWidth < 100) {
        this.rhkSelectWidth = offsetWidth - 20
      }
    },
    // 获取疾病库疾病数据
    getBasicSicknesData() {
      const that = this
      that.$msSystem.get(that.api + '/npe/getBasicSicknesListTree-1', { ifEnable: true }, true, true, res => {
        if (res.type !== '00') {
          return that.$msSystem.message(res.mess, 'error')
        }
        that.selectSicknesForm.treeData = res.dataList
      })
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
     * 选择
     */
    selectAdvice() {
      this.$refs.proposalWelfareIndex && this.$refs.proposalWelfareIndex.setShowDialog(this.commonWords)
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
    /**
     * 恢复异常有疾病
     */
    recoverySicknes() {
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
            this.generateSicknes()
          })
      } else {
        this.generateSicknes()
      }
    },
    /**
     * 选中疾病库中的疾病
     */
    generateSicknes() {
      // 先清空在全选
      this.$refs.sickNesMultipleTable.clearSelection()
      this.inspectionWelfareForm.sicknesList = []
      this.$refs.sickNesMultipleTable.toggleAllSelection()
    },
    /**
     * 添加疾病库中的疾病
     */
    addSicknes() {
      this.selectSicknesForm.visible = true
      this.selectSicknesForm.keyWords = ''
      if (this.inspectionWelfareForm.sicknesList.length > 0) {
        this.selectSicknesForm.sicknesList = JSON.parse(JSON.stringify(this.inspectionWelfareForm.sicknesList))
        this.selectSicknesForm.defaultCheckedKeys = this.inspectionWelfareForm.sicknesList.map(sick => sick.sicknesCode)
      } else {
        this.selectSicknesForm.sicknesList = []
        this.selectSicknesForm.defaultCheckedKeys = []
      }
    },
    /**
     * 疾病行选中事件
     */
    tableRowClick(row, column) {
      if (row) {
        this.sickInfo = row
        this.sickIndex = row.index
      } else {
        this.sickInfo = {}
        this.sickIndex = -1
      }
    },
    /**
     * 异常指标解读合并单元格
     */
    sicknesTableSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
        return [1, 3]
      } else if (columnIndex === 1 || columnIndex === 2) {
        return [0, 0]
      }
    },
    /**
     * 删除疾病行数据
     */
    deleteSicknes(row, index) {
      this.inspectionWelfareForm.sicknesList.splice(index, 1)
      const deptSick = this.inspectionWelfareForm.deptSickList.find(sick => {
        return sick.sicknesCode === row.sicknesCode
      })
      this.$refs.sickNesMultipleTable.toggleRowSelection(deptSick, false)
      // 默认选中第一行
      this.currentFirstRow()
    },
    /**
     * 异常指标解读默认选中第一行
     */
    currentFirstRow() {
      this.$nextTick(() => {
        if (this.inspectionWelfareForm.sicknesList.length > 0) {
          this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], {})
          this.$refs.welfareTable.setCurrentRow(this.inspectionWelfareForm.sicknesList[0])
        } else {
          this.sickInfo = {}
          this.sickIndex = -1
        }
      })
    },
    /**
     * 初始化科室疾病的勾选状态
     */
    initDeptSicknes() {
      this.$refs.sickNesMultipleTable.clearSelection()
      this.inspectionWelfareForm.searchSicknesInput = ''
      const sickCodesList = this.inspectionWelfareForm.sicknesList.map(sick => sick.sicknesCode)
      this.inspectionWelfareForm.deptSickList.forEach(sick => {
        if (sickCodesList.indexOf(sick.sicknesCode) !== -1) {
          this.$refs.sickNesMultipleTable.toggleRowSelection(sick)
        }
      })
      // 默认选中第一行
      this.currentFirstRow()
    },
    /**
     * 科室疾病关键词搜索
     */
    searchSicknesByKey() {
      const deptSickShowList = []
      const deptSickList = this.inspectionWelfareForm.deptSickList
      if (deptSickList) {
        deptSickList.forEach(sick => {
          if (sick.sicknesName.indexOf(this.inspectionWelfareForm.searchSicknesInput) !== -1 || sick.pyxName.toUpperCase().indexOf(this.inspectionWelfareForm.searchSicknesInput.toUpperCase()) !== -1 || sick.deptName.indexOf(this.inspectionWelfareForm.searchSicknesInput) !== -1) {
            deptSickShowList.push(sick)
          }
        })
      }
      this.inspectionWelfareForm.deptSickShowList = deptSickShowList
    },
    /**
     * 科室疾病选中改变事件
     */
    deptSicknesChange(val) {
      if (!this.ifWatchMark) {
        return
      }
      // 已选择的疾病集合
      const sickCodes = this.inspectionWelfareForm.sicknesList.map(sick => sick.sicknesCode)
      if (val.length > 0) {
        const deptSickCodes = val.map(sick => sick.sicknesCode)
        // 找出异常指标解读中在科室结论的中的疾病或者是疾病库中的疾病
        const sicknesList = this.inspectionWelfareForm.sicknesList.filter(sick => {
          return deptSickCodes.indexOf(sick.sicknesCode) !== -1 || sick.source === '疾病库'
        })
        // 找出需要增加的疾病
        const sickArr = val.filter(sick => {
          this.$set(sick, 'source', sick.deptName)
          this.$set(sick, 'advice', sick.basicAdvice)
          return sickCodes.indexOf(sick.sicknesCode) === -1
        })
        this.inspectionWelfareForm.sicknesList = sicknesList.concat(sickArr)
        // this.inspectionWelfareForm.sicknesList.sort(this.compare('seveLevel', 'num'))
      } else {
        const deptSickCodes = this.inspectionWelfareForm.deptSickList.map(sick => sick.sicknesCode)
        // 找出已填写科室异常解读的科室疾病 将其删除
        const sickArr = this.inspectionWelfareForm.sicknesList.filter(sick => {
          return deptSickCodes.indexOf(sick.sicknesCode) === -1
        })
        this.inspectionWelfareForm.sicknesList = sickArr
        // this.inspectionWelfareForm.sicknesList = sickArr.sort(this.compare('seveLevel', 'num')) || []
      }
      // 默认选中第一行
      this.currentFirstRow()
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
    // 排序
    compare(key1, key2) {
      return function(a, b) {
        let value1 = a[key1]
        let value2 = b[key1]
        if (value1 && value2 && value1 === value2) {
          value1 = a[key2]
          value2 = b[key2]
          const c = value1 > value2
          return c ? 1 : -1
        }
        const c = value1 > value2
        return c ? 1 : -1
      }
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
      data.mhkadv = inspectionWelfareForm.mhkadv
      data.rhkDate = inspectionWelfareForm.rhkDate
      data.mhkadvType = inspectionWelfareForm.ifRhk ? 3 : ''
      const sicknesList = []
      inspectionWelfareForm.sicknesList.forEach((sick, index) => {
        const sickinfo = {
          sicknesCode: sick.sicknesCode,
          source: sick.source,
          advice: sick.advice,
          medint: sick.medint,
          comcau: sick.comcau,
          ifFocus: sick.ifFocus,
          num: index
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
    /**
     * 关闭疾病选择框
     */
    cancelSicknesDialog() {
      // 清空疾病树选中状态
      this.$refs.sicknesTree.setCheckedNodes([])
      this.selectSicknesForm.sicknesList = []
      this.selectSicknesForm.defaultCheckedKeys = []
      this.selectSicknesForm.visible = false
    },
    /**
     * 疾病树改变事件
     */
    getNodeKeys(data) {
      if (!data.upSicknesCode && data.sicknesList && data.sicknesList.length > 0) return
      const index = this.selectSicknesForm.sicknesList.findIndex(item => item.sicknesCode === data.sicknesCode)
      // 勾选
      if (index === -1) {
        // 新增选中的疾病
        this.selectSicknesForm.sicknesList.push(JSON.parse(JSON.stringify(data)))
      } else {
        this.selectSicknesForm.sicknesList.splice(index, 1)
      }
    },
    // 疾病树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return (data.sicknesName && data.sicknesName.indexOf(query) !== -1) || (data.pyxName && data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
    },
    /**
     * 删除弹出框中的疾病
     */
    deleteBasicSicknes(index) {
      this.selectSicknesForm.sicknesList.splice(index, 1)
      this.$refs.sicknesTree.setCheckedNodes([])
      this.selectSicknesForm.defaultCheckedKeys = []
      this.$nextTick(() => {
        const sickCodes = this.selectSicknesForm.sicknesList.map(sick => sick.sicknesCode)
        this.selectSicknesForm.defaultCheckedKeys = sickCodes
        this.$refs.sicknesTree.setCheckedNodes(sickCodes)
      })
    },
    /**
     * 选中疾病库中的疾病
     */
    comfirmSelectSicknes() {
      if (this.selectSicknesForm.sicknesList.length === 0) {
        this.$refs.sickNesMultipleTable.clearSelection()
        this.inspectionWelfareForm.sicknesList = []
        this.inspectionWelfareForm.deptSickList = []
        this.selectSicknesForm.visible = false
        return
      }
      // 科室中的异常指标
      const deptSickArr = this.inspectionWelfareForm.deptSickList.map(sick => sick.sicknesCode)
      // 弹出框中已选择的疾病
      const dialogSickArr = this.selectSicknesForm.sicknesList.map(sick => sick.sicknesCode)

      // 已选择的异常指标在弹出框选中已被删除的疾病
      const dialogSicknesList = this.inspectionWelfareForm.sicknesList.filter((sick, index) => {
        sick.deletIndex = index
        return dialogSickArr.indexOf(sick.sicknesCode) === -1
      })
      // 删除已选的异常疾病
      const tempArray = []
      dialogSicknesList.forEach(sick => {
        if (deptSickArr.indexOf(sick.sicknesCode) === -1) {
          tempArray.push(sick.deletIndex)
          // this.inspectionWelfareForm.sicknesList.splice(sick.deletIndex, 1)
        } else {
          this.$nextTick(function() {
            // 清空选中状态
            this.$refs.sickNesMultipleTable.toggleRowSelection(sick, false)
          })
        }
      })
      this.inspectionWelfareForm.sicknesList = this.inspectionWelfareForm.sicknesList.filter((item, index) => {
        return !tempArray.includes(index)
      })
      // 已选择的异常指标
      const selectSickArr = this.inspectionWelfareForm.sicknesList.map(sick => sick.sicknesCode)
      this.selectSicknesForm.sicknesList.forEach(sick => {
        // 过滤掉已选择的疾病
        if (selectSickArr.indexOf(sick.sicknesCode) === -1) {
          //  选中的疾病是否为科室中的疾病
          const index = deptSickArr.indexOf(sick.sicknesCode)
          if (index === -1) {
            this.$set(sick, 'source', '疾病库')
            this.$set(sick, 'basicAdvice', sick.advice)
            this.$set(sick, 'ifFocus', false)
            this.inspectionWelfareForm.sicknesList.push(JSON.parse(JSON.stringify(sick)))
          } else {
            const sickInfo = this.inspectionWelfareForm.deptSickList[index]
            this.$refs.sickNesMultipleTable.toggleRowSelection(sickInfo, true)
          }
        }
      })
      // this.inspectionWelfareForm.sicknesList.sort(this.compare('seveLevel', 'num'))
      this.selectSicknesForm.visible = false
      // 默认选中第一行
      this.currentFirstRow()
    },
    /**
     * 确定选中常用语
     */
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
  }
}
</script>

<style lang="less" scoped>
.welfare-right-main {
  height: 100%;
  border-left: 1px solid #c6cfde;
}
.welfare-container {
  height: 100% !important;
  /deep/ .el-aside {
    height: 100% !important;
  }
  /deep/ .el-main {
    padding: 0 !important;
    overflow: hidden !important;
    border-right: 1px solid #c6cfde;
  }
}
/deep/ .ms-table-welfare .el-table__body tr td {
  padding: 0 !important;
}
/deep/ .ms-table-welfare .el-table__body tr td .cell {
  padding: 0 !important;
}
/deep/ .ms-table-welfare .el-table__body tr.current-row td {
  background-color: #ffd479 !important;
}
.welfare-table-column-sick {
  width: calc(100% - 338px);
  padding: 0 12px;
  border-right: 1px solid #c6cfde;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-dept {
  width: 219px;
  padding: 0 12px;
  text-align: center;
  border-right: 1px solid #c6cfde;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-focus {
  width: 119px;
  text-align: center;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-textarea {
  padding: 12px;
  /deep/ .el-textarea__inner {
    overflow: auto !important;
  }
}
.ms-anomaly-index {
  padding: 9px 11px;
  border-bottom: 1px solid #c6cfde;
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
    content: url('../../../../assets/images/inspection/info.svg');
  }
}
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
.ms-subtitle-textarea {
  padding: 13px 13px 5px;
  border-bottom: 1px #c6cfde solid;
  /deep/ .el-textarea__inner {
    overflow: auto !important;
  }
  .el-form-item {
    width: 100%;
  }
}
.common-words-main {
  /deep/ tbody > tr:last-child > td {
    border-bottom: 1px #c6cfde solid !important;
  }
}
.common-words-bottom-line {
  height: 1px !important;
  background: #d8d8d8 !important;
}
.welfare-rhk-line {
  padding: 12px 12px 0;
  border-bottom: 1px #c6cfde solid;
  > div {
    display: inline-block;
  }
}
</style>
