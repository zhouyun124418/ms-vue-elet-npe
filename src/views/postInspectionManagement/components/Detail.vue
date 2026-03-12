<template>
  <div style="width: 100%;height: 100%;" v-show="ifShow" class="abc">
    <div class="management-health-index">
      <!-- 工具栏 -->
      <action-index ref="actionindex2" :layoutActionList="layoutActionList" :layoutList="[2]" @wxsf2="wxsf" @back="back" @prePerson="prePerson" @nextPerson="nextPerson" @eventExit="eventExit"></action-index>
      <div class="management-health-index-container">
        <!-- 左侧人员信息 -->
        <div class="management-health-index-container-search">
          <div style="display: flex; flex-direction: column;height: 100%;">
            <ms-headline title="人员信息" slotLayout="right">
              <i :class="searchIcon" @click.stop="ifTermShow = !ifTermShow" style="color: #5f5b5b; cursor: pointer;"></i>
            </ms-headline>
            <div class="person-info">
              <div class="info-1">
                <img :src="personInfo.photo ? file + personInfo.photo : defaultPortraitPath" alt="" />
                <div class="basic-info">
                  <div class="basic-info-1">
                    <div class="basic-info-1-1">{{ personInfo.personName }}</div>
                    <i :class="sexClass"></i>
                    <div class="basic-info-1-1" style="margin-left: 15px;">{{ personInfo.age }}岁</div>
                    <div class="basic-info-1-1" style="margin-left: 15px;" v-if="personInfo.maritalStatusName">{{ personInfo.maritalStatusName }}</div>
                  </div>
                  <div class="basic-info-2">
                    <div class="basic-info-2-1">体检编号：{{ personInfo.bhkCode }}</div>
                    <div class="basic-info-2-1">体检日期：{{ personInfo.peDate }}</div>
                    <div class="basic-info-2-1" v-if="personInfo.mobileTel">联系方式：{{ this.$msSm.sm4JsDecrypt(personInfo.mobileTel) }}</div>
                    <div class="basic-info-2-1">企业名称：{{ personInfo.workCrptName || personInfo.perCrptName || '' }}</div>
                  </div>
                </div>
              </div>
              <div class="info-2" v-show="ifTermShow">
                <!-- <div class="info-2-1" v-if="personInfo.maritalStatusName">婚姻状况：{{ personInfo.maritalStatusName }}</div> -->
                <div class="info-2-1" v-if="personInfo.zgzt">在岗状态：{{ personInfo.zgzt }}</div>
                <div class="info-2-1" v-if="personInfo.gz && personInfo.gz != 'undefined'">工种：{{ personInfo.gz }}</div>
                <div class="info-2-1" v-if="personInfo.workingYears">工龄：{{ personInfo.workingYears }}</div>
                <div class="info-2-1" v-if="personInfo.touchBadWorkingYears">接害工龄：{{ personInfo.touchBadWorkingYears }}</div>
                <div class="info-2-1" v-if="personInfo.zywh">职业危害：{{ personInfo.zywh }}</div>
              </div>
            </div>
            <ms-headline title="随访重点" slotLayout="right"></ms-headline>
            <div class="person-sickness-list">
              <div v-for="item in currentData.criticalList" :key="item.sicknesCode">
                <div :class="['person-sickness-list-1', item.seveLevel == 1 ? 'border-1' : 'border-2']">
                  <div class="sickness-name">
                    <div class="name">{{ item.sicknesName }}</div>
                    <ms-sign style="margin-left: 10px;line-height: 16px !important;" innerBgColor="#e75d55" v-if="item.seveLevel === 1">A类</ms-sign>
                    <ms-sign style="margin-left: 10px;line-height: 16px !important;" innerBgColor="#fa8c15" v-if="item.seveLevel === 2">B类</ms-sign>
                  </div>
                  <div class="sickness-from">
                    <div class="from-1">来源：{{ item.dataSource == 1 ? '主检判定' : item.dataSource == 2 ? '手动加入' : '科室检查' }}</div>
                    <div class="from-2">{{ item.dataSource == 3 ? '检查' : '主检' }}医生： {{ item.joinUser }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 中间添加计划 -->
        <Shu :innerWidth="586" :innerMinWidth="586" :innerMaxWidth="1500" ref="leftShu" widthKey="postInspectionManagement">
          <div class="plan-list">
            <ms-headline title="随访计划" slotLayout="right">
              <div style="display: flex; align-items: center;">
                <el-button class="ms-button ms-button-sign-plus-20 add-btn" icon="el-icon-circle-plus-outline" @click="addPlan">新增</el-button>
              </div>
            </ms-headline>
            <div style="height: calc(100% - 30px);">
              <el-table class="ms-table" style="width: 100%;" height="100%" ref="tableRef" :data="planList" @cell-dblclick="handleDeal" @row-click="rowClick" highlight-current-row border stripe>
                <template slot="empty">
                  <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
                </template>
                <el-table-column label="状态" width="80" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    {{ scope.row.interviewState | stateFilter }}
                  </template>
                </el-table-column>
                <el-table-column label="计划日期" width="180" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div v-if="scope.row.isEdit" style="padding: 6px 0;">
                      <el-date-picker ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.planDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
                    </div>
                    <div v-else>
                      {{ scope.row.planDate || '--' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="随访重点" min-width="200" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div v-if="scope.row.isEdit">
                      <el-select class="ms-select" style="width:100%!important;" popper-class="ms-select-popper" v-model="scope.row.sicknesCodeList" placeholder="请选择" multiple clearable>
                        <el-option v-for="item in currentData.criticalList" :key="item.rid" :label="item.sicknesName" :value="item.rid"></el-option>
                      </el-select>
                    </div>
                    <div v-else>
                      {{ scope.row.sicknesNames || '--' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="随访人" width="120" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div v-if="scope.row.isEdit">
                      <el-select class="ms-select" style="width:100%!important;" popper-class="ms-select-popper" v-model="scope.row.interviewUserUid" placeholder="请选择" clearable @change="personChange(scope.row)" filterable>
                        <el-option v-for="item in personList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                      </el-select>
                    </div>
                    <div v-else>
                      {{ scope.row.interviewUser || '--' }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="100" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-text-26" type="text" v-show="scope.row.isEdit" @click="savePlan(scope.row, scope.$index)">保存</el-button>
                    <el-button class="ms-button ms-button-text-26" type="text" v-show="!scope.row.isEdit && scope.row.interviewState != 1" @click="edit(scope.row, scope.$index)">修改</el-button>
                    <el-button class="ms-button ms-button-text-26" type="text" v-show="scope.row.isEdit && scope.row.rid" @click.stop="cancleEdit(scope.row, scope.$index)">取消</el-button>
                    <el-button class="ms-button ms-button-text-26" type="text" v-show="scope.row.interviewState != 1 && (!scope.row.isEdit || (scope.row.isEdit && !scope.row.rid))" @click="deletePlan(scope.row, scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="deal-detail">
            <ms-headline title="随访内容" slotLayout="right"></ms-headline>
            <div style="height: calc(100% - 30px);overflow-y: auto;" v-show="msForm.rid">
              <div style="padding:20px 12px;">
                <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
                  <div>
                    <el-form-item label-width="70px" label="随访日期" prop="interviewDate">
                      <el-date-picker ref="datePicker" :disabled="formDisabled" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.interviewDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
                    </el-form-item>
                    <el-form-item label-width="120px" label="随访方式" prop="interviewType">
                      <el-select class="ms-select" style="width:200px!important;" :disabled="formDisabled" popper-class="ms-select-popper" v-model="msForm.interviewType" placeholder="请选择" @change="typeChange" clearable>
                        <el-option :key="1" label="短信" :value="1"></el-option>
                        <el-option :key="2" label="电话" :value="2"></el-option>
                        <el-option :key="3" label="上门" :value="3"></el-option>
                        <el-option :key="4" label="其他" :value="4"></el-option>
                      </el-select>
                    </el-form-item>
                  </div>
                  <div>
                    <el-form-item label-width="70px" label="随访重点" prop="sicknesCodeList">
                      <el-select class="ms-select" style="width:480px !important;" popper-class="ms-select-popper" :disabled="formDisabled" v-model="msForm.sicknesCodeList" placeholder="请选择" multiple clearable>
                        <el-option v-for="item in currentData.criticalList" :key="item.rid" :label="item.sicknesName" :value="item.rid"></el-option>
                      </el-select>
                    </el-form-item>
                  </div>
                  <div v-if="msForm.interviewType == 1">
                    <el-form-item label-width="70px" label="短信模板" prop="smsTemplateId">
                      <el-select class="ms-select" style="width:480px !important;" popper-class="ms-select-popper" :disabled="formDisabled" v-model="msForm.smsTemplateId" placeholder="请选择" clearable @change="templateChange">
                        <el-option v-for="item in smsTemplateList" :key="item.rid" :label="item.tempName" :value="item.rid"></el-option>
                      </el-select>
                      <!-- <el-button class="ms-button ms-button-text-26" type="text" style="margin-left:15px" @click="prewviewContent" :disabled="formDisabled">预览</el-button> -->
                    </el-form-item>
                  </div>
                  <div>
                    <div class="ms-subtitle-button">
                      <span style="font-size: 16px;color: red;">*</span>
                      <span>随访内容</span>
                      <el-button type="text" :disabled="formDisabled" @click="selectAdvice">
                        <i class="ms-subtitle-button-select" />
                        选择
                      </el-button>
                    </div>
                    <div>
                      <el-form-item label-width="70px" prop="interviewContent">
                        <el-input class="ms-textarea" style="width:480px !important;" type="textarea" :disabled="formDisabled" v-model="msForm.interviewContent" placeholder="请输入" :autosize="{ minRows: 4, maxRows: 200 }"></el-input>
                      </el-form-item>
                    </div>
                  </div>
                  <div class="submit-btn">
                    <el-button class="ms-button ms-button-operation-32" @click="saveDeal" v-if="!formDisabled">保存</el-button>
                    <el-button class="ms-button ms-button-operation-32" @click="formDisabled = false" v-if="formDisabled">修改</el-button>
                    <el-button class="ms-button ms-button-operation-32" @click="sendMessage" v-if="msForm.interviewType == 1">发送短信</el-button>
                  </div>
                </el-form>
              </div>
            </div>
          </div>
        </Shu>
        <div style="flex: 1;height: 100%;" v-if="rid">
          <History ref="history"></History>
        </div>
      </div>
    </div>
    <el-dialog custom-class="ms-dialog" title="无需随访" width="400px" :visible.sync="wxsfDialogVisible" :close-on-click-modal="false" append-to-body>
      <div style="padding: 10px;font-size: 14px;">
        <div>请确认该体检用户无需进行随访</div>
        <div style="padding: 10px 0;">无需随访说明：</div>
        <el-input class="ms-textarea" style="width:100% !important;" type="textarea" v-model="interviewRmk" placeholder="请输入" :autosize="{ minRows: 4, maxRows: 200 }"></el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="wxsfDialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmWxsf">确认</el-button>
      </span>
    </el-dialog>
    <!-- 随访内容常用语 -->
    <PostCommonIndex ref="postCommonRef" @comfirmWords="comfirmWords"></PostCommonIndex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Shu from '@/views/inspection/occu/Shu.vue'
import History from './History.vue'
import PostCommonIndex from './PostCommon.vue'
export default {
  name: 'Detail',
  components: { Shu, History, PostCommonIndex },
  data() {
    return {
      rid: '',
      empId: '',
      currentDate: '',
      menuCode: '886b426b3c3224b8',
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'back', disabled: false },
        { name: 'prePerson', disabled: false },
        { name: 'nextPerson', disabled: false },
        { name: 'wxsf2', disabled: false }
      ],
      interviewRmk: '',
      wxsfDialogVisible: false,
      currentData: {},
      ifShow: false,
      defaultPortraitPath: require('../../../assets/images/img_photo.png'),
      personInfo: {
        personName: '',
        age: '',
        sex: '',
        photo: '',
        bhkCode: '',
        peDate: '',
        mobileTel: '',
        perCrptName: '',
        workCrptName: '',
        maritalStatusName: '',
        touchBadWorkingYears: '',
        workingYears: '',
        zgzt: '',
        gz: '',
        zywh: ''
      },
      formDisabled: false,
      ifTermShow: true,
      planList: [],
      personList: [],
      rules: {
        interviewDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        interviewType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        sicknesCodeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访重点')
            },
            trigger: ['change', 'blur']
          }
        ],
        interviewContent: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写随访内容')
            },
            trigger: ['change', 'blur']
          }
        ]
        // smsTemplateId: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请选择短信模板')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ]
      },
      msForm: {
        interviewDate: '',
        interviewType: '',
        rid: '',
        interviewUser: '',
        interviewUserUid: '',
        sicknesCodeList: [],
        interviewContent: '',
        interviewEmpId: '',
        smsTemplateId: '',
        ifFirstInterview: false
      },
      smsTemplateList: [],
      allPersonList: [], //上一个下一个用
      allCodeList: []
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    sexClass() {
      if (this.personInfo.sex === undefined || this.personInfo.sex === null || this.personInfo.sex === '') return ''
      if (this.personInfo.sex === CodeEnum.CODE_SEX_WOMAN.key) return 'iconfont icon_td-Woman-L woman-color'
      if (this.personInfo.sex === CodeEnum.CODE_SEX_MAN.key) return 'iconfont icon_td-Man-L man-color'
      return ''
    },
    searchIcon() {
      return this.ifTermShow ? 'iconfont icon_fr-DoubleUp-L' : 'iconfont icon_fr-DoubleDown-L'
    }
  },
  filters: {
    stateFilter(val) {
      const stateList = [
        {
          key: 0,
          value: '未随访'
        },
        {
          key: 1,
          value: '已随访'
        }
      ]
      const result = stateList.find(el => el.key === val)
      return result ? result.value : '——'
    }
  },
  watch: {},
  mounted() {},
  created() {
    this.getSmsTemplate()
  },
  methods: {
    // 选择随访内容常用语
    selectAdvice() {
      this.$refs.postCommonRef && this.$refs.postCommonRef.setShowDialog(this.msForm.ifFirstInterview)
    },
    // 常用语
    comfirmWords(multipleSelection) {
      let words = ''
      if (multipleSelection) {
        multipleSelection.forEach((row, index) => {
          if (this.msForm.interviewContent.indexOf(row.interviewText) === -1) {
            if (index === multipleSelection.length - 1) {
              words += row.interviewText
            } else {
              words += row.interviewText + '\r\n'
            }
          }
        })
      }
      if (words) {
        if (this.msForm.interviewContent) {
          this.$set(this.msForm, 'interviewContent', (this.msForm.interviewContent += '\r\n' + words))
        } else {
          this.msForm.interviewContent = ''
          this.$set(this.msForm, 'interviewContent', (this.msForm.interviewContent += words))
        }
      }

      this.$nextTick(function() {
        this.$refs.msForm.clearValidate(['interviewContent'])
      })
    },
    templateChange(val) {
      if (val) {
        this.prewviewContent()
      }
    },
    typeChange(val) {
      if (val == 1 && this.smsTemplateList && this.smsTemplateList.length > 0) {
        this.msForm.smsTemplateId = this.smsTemplateList[0].rid
        this.prewviewContent()
      } else {
        this.msForm.smsTemplateId = ''
      }
    },
    confirmWxsf() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/batchUpdateTdTjInterviewEmpDealState-1',
        {
          dealState: 3,
          rids: [this.rid],
          interviewRmk: this.interviewRmk,
          sign: '1'
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message('操作成功', 'success')
          this.wxsfDialogVisible = false
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('系统错误，请稍后再试', 'error')
        }
      )
    },
    //无需随访
    wxsf() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTdTjInterviewEmp-1',
        { rid: this.rid },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.data.dealState == 0) {
            this.interviewRmk = ''
            this.wxsfDialogVisible = true
          } else {
            this.$msSystem.message('该人员状态不是待处理状态，不可进行无需随访操作', 'error')
          }
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('查询人员状态失败', 'error')
        }
      )
    },
    prewviewContent() {
      if (!this.msForm.smsTemplateId) return this.$msSystem.message('必须选择短信模版', 'error')
      if (!this.msForm.sicknesCodeList || this.msForm.sicknesCodeList.length === 0) return this.$msSystem.message('必须选择随访重点', 'error')
      const sicknesCodeList = []
      this.currentData.criticalList.forEach(item => {
        if (this.msForm.sicknesCodeList.indexOf(item.rid) !== -1 && item.sicknesCode) {
          sicknesCodeList.push(item.sicknesCode)
        }
      })
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/previewPlanSendMsg-1',
        {
          smsTemplateId: this.msForm.smsTemplateId,
          sicknesCodeList: sicknesCodeList,
          planId: this.msForm.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.msForm.interviewContent = res.plan.interviewContent
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('系统错误，请稍后再试', 'error')
        }
      )
    },
    resetPersonInfo() {
      this.personInfo = {
        personName: '',
        age: '',
        sex: '',
        photo: '',
        bhkCode: '',
        peDate: '',
        mobileTel: '',
        perCrptName: '',
        workCrptName: '',
        maritalStatusName: '',
        touchBadWorkingYears: '',
        workingYears: '',
        zgzt: '',
        gz: '',
        zywh: ''
      }
    },

    sendMessage() {
      this.$refs.msForm.validate(valid => {
        if (!valid) return
        this.$store.commit('ROUTER_LOADING', true)
        this.msForm.interviewUser = ''
        this.msForm.interviewUserUid = ''
        this.$msSystem.postJson(
          this.api + '/npe/sendInterviewPlanMsg-1',
          this.msForm,
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
            this.$msSystem.message('发送成功', 'success')
            this.getPersonData(this.rid)
            this.$refs.history && this.$refs.history.refreshPlan()
            this.resetMsform()
          },
          (e, a) => {
            // console.log(e, a)
            this.$store.commit('ROUTER_LOADING', false)
            return this.$msSystem.message('发送失败', 'error')
          }
        )
      })
    },
    //获取检后通知模板
    getSmsTemplate() {
      this.$msSystem.get(
        this.api + '/npe/getTbSmsTemplateList-1',
        {},
        true,
        true,
        res => {
          if (res.type == '00') {
            const item = res.tbSmsTemplateList.find(itm => itm.tempName == '检后随访' && itm.tempType == 5)
            if (item) {
              this.smsTemplateList = item.childList
            }
          }
        },
        () => {}
      )
    },
    resetMsform() {
      this.msForm = {
        interviewDate: '',
        interviewType: '',
        rid: '',
        interviewUser: '',
        interviewUserUid: '',
        interviewEmpId: '',
        sicknesCodeList: [],
        interviewContent: '',
        smsTemplateId: '',
        ifFirstInterview: false
      }
      setTimeout(() => {
        this.$refs.msForm.clearValidate()
      }, 100)
    },
    handleDeal(row) {
      // if (!row.rid) return
      // if (row.interviewState == 0) {
      //   this.formDisabled = false
      // } else {
      //   this.formDisabled = true
      // }
      // this.msForm.interviewDate = row.interviewDate || row.planDate || ''
      // this.msForm.interviewType = row.interviewType || ''
      // this.msForm.rid = row.rid || ''
      // this.msForm.interviewUser = row.interviewUser || ''
      // this.msForm.interviewUserUid = row.interviewUserUid || ''
      // this.msForm.sicknesCodeList = row.sicknesCodeList || []
      // this.msForm.interviewContent = row.interviewContent || ''
      // this.msForm.interviewEmpId = this.rid
      // this.msForm.smsTemplateId = row.smsTemplateId || ''
    },
    rowClick(row) {
      if (!row.rid) {
        this.resetMsform()
        return
      }
      // this.formDisabled = true
      this.msForm.interviewDate = row.interviewDate || row.planDate || ''
      this.msForm.interviewType = row.interviewType || ''
      this.msForm.rid = row.rid || ''
      this.msForm.interviewUser = row.interviewUser || ''
      this.msForm.interviewUserUid = row.interviewUserUid || ''
      this.msForm.sicknesCodeList = row.sicknesCodeList || []
      this.msForm.interviewContent = row.interviewContent || ''
      this.msForm.interviewEmpId = this.rid
      this.msForm.smsTemplateId = row.smsTemplateId || ''
      this.msForm.ifFirstInterview = row.ifFirstInterview || false
      setTimeout(() => {
        this.$refs.msForm.clearValidate()
      }, 100)
    },
    saveDeal() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/interviewPlanAccess-1',
            this.msForm,
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
              this.$msSystem.message('保存成功', 'success')
              this.getPersonData(this.rid)
              this.$refs.history && this.$refs.history.refreshPlan()
              this.resetMsform()
            },
            (e, a) => {
              // console.log(e, a)
              this.$store.commit('ROUTER_LOADING', false)
              return this.$msSystem.message('保存失败', 'error')
            }
          )
        }
      })
    },
    edit(row) {
      this.$set(row, 'isEdit', true)
    },
    personChange(row) {
      if (!row.interviewUserUid) return false
      const result = this.personList.find(el => el.uid === row.interviewUserUid)
      row.interviewUser = result.userName
    },
    cancleEdit(row) {
      row.isEdit = false
      this.$msSystem.get(
        this.api + '/npe/getTdTjInterviewPlan-1',
        { rid: row.rid },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          const newData = res.tdTjInterviewPlan
          Object.assign(row, newData)
          this.rowClick(row)
          row.isEdit = false
        },
        () => {}
      )
    },
    savePlan(row) {
      if (!row.planDate) return this.$msSystem.message('该条记录计划时间必须填写', 'error')
      // if (!row.interviewUserUid) return this.$msSystem.message('该条记录必须选择随访人员', 'error')
      if (!row.sicknesCodeList || row.sicknesCodeList.length == 0) return this.$msSystem.message('该条记录必须选择随访重点', 'error')
      const data = {
        sicknesCodeList: row.sicknesCodeList,
        interviewUserUid: row.interviewUserUid,
        planDate: row.planDate,
        interviewUser: row.interviewUser,
        interviewEmpId: this.rid,
        rid: row.rid
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyTdTjInterviewPlan-1',
        data,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          const newData = res.data
          Object.assign(row, newData)
          row.isEdit = false
          this.$refs.tableRef.setCurrentRow()
          this.resetMsform()
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          return this.$msSystem.message('保存失败', 'error')
        }
      )
    },
    deletePlan(row, index) {
      if (!row.rid) {
        this.planList.splice(index, 1)
      } else {
        this.$msSystem
          .windowTop()
          .vm.$confirm('确认删除该条计划？', '信息提示', {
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
            this.$store.commit('ROUTER_LOADING', true)
            this.$msSystem.postJson(
              this.api + '/npe/deleteTdTjInterviewPlan-1',
              { rid: row.rid },
              true,
              true,
              res => {
                this.$store.commit('ROUTER_LOADING', false)
                if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
                this.planList.splice(index, 1)
                this.resetMsform()
              },
              () => {
                this.$store.commit('ROUTER_LOADING', false)
                return this.$msSystem.message('删除失败', 'error')
              }
            )
          })
          .catch(() => {})
      }
    },
    addPlan() {
      this.planList.push({
        rid: '',
        isEdit: true,
        sicknesCodeList: [...this.allCodeList],
        planDate: '',
        interviewUser: '',
        interviewUserUid: ''
      })
      this.$refs.tableRef.setCurrentRow()
      this.resetMsform()
    },
    planCurrentChange() {},
    setShow(rid, empId, bhkId) {
      this.rid = rid
      this.empId = empId
      this.ifShow = true
      // 129506
      this.getPersonData(rid)
      this.getPersonDetail(bhkId)
      this.$nextTick(() => {
        this.$refs.history && this.$refs.history.setShow(0, empId)
      })
    },

    searchAllPersonList(searchForm) {
      this.$msSystem.postJson(
        this.api + '/npe/getTdTjInterviewEmpList-1',
        { ...searchForm },
        true,
        true,
        res => {
          this.allPersonList = res.tdTjInterviewEmpList
        },
        () => {}
      )
    },

    getPersonData(rid) {
      this.$msSystem.get(this.api + '/npe/getTdTjInterviewEmp-1', { rid: rid }, true, true, res => {
        this.currentData = res.data
        this.allCodeList = this.currentData.criticalList.map(itm => itm.rid)
        this.planList = res.data.planList
      })
    },

    getPersonDetail(rid) {
      this.$msSystem.get(this.api + '/npe/getDeptSearchInfo-1', { rid: rid }, true, true, res => {
        this.personInfo = res.bhk
        if (this.personInfo.workInfoList && this.personInfo.workInfoList.length > 0) {
          let zgzt = ''
          let gz = ''
          let zywh = ''
          this.personInfo.workInfoList.forEach((item, index) => {
            zgzt += item.wrkSta + '、'
            let workName = item.workTypeName
            if (item.workOther) {
              workName = workName + '(' + item.workOther + ')'
            }
            if (workName && index == 0) {
              gz += workName + '、'
            }
            const hazards = item.expoRaHazards || item.expoHazards || ''
            if (hazards) {
              const expoHazardsName = hazards + '(' + item.wrkSta + ')'
              zywh += expoHazardsName + '、'
            }
          })
          this.personInfo.zgzt = zgzt.substring(0, zgzt.length - 1)
          this.personInfo.gz = gz.substring(0, gz.length - 1)
          this.personInfo.zywh = zywh.substring(0, zywh.length - 1)
        }
      })
    },
    back() {
      this.ifShow = false
      this.rid = ''
      this.empId = ''
      this.planList = []
      this.resetMsform()
      this.resetPersonInfo()
      this.$emit('back')
    },
    nextPerson() {
      const index = this.allPersonList.findIndex(item => item.rid === this.rid)
      if (index === this.allPersonList.length - 1) return this.$msSystem.message('暂无下一个人', 'error')
      this.setShow(this.allPersonList[index + 1].rid, this.allPersonList[index + 1].fkByEmpId.rid, this.allPersonList[index + 1].fkByBhkId.rid)
      this.resetMsform()
    },
    prePerson() {
      const index = this.allPersonList.findIndex(item => item.rid === this.rid)
      if (index === 0) return this.$msSystem.message('暂无上一个人', 'error')
      this.setShow(this.allPersonList[index - 1].rid, this.allPersonList[index - 1].fkByEmpId.rid, this.allPersonList[index - 1].fkByBhkId.rid)
      this.resetMsform()
    },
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
.management-health-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-container {
    display: flex;
    flex: 1;
    height: 0;
    &-search {
      flex: 0 0 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      &-detail {
        margin-top: 8px;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
    }
    &-table {
      display: flex !important;
      flex: 1;
      flex-direction: column !important;
      &-detail {
        display: flex !important;
        flex: 1;
        flex-direction: column !important;
        .tableBox {
          position: relative;
          flex: 1;
          height: 0;
          &-container {
            position: absolute;
            width: 100% !important;
            height: 100% !important;
          }
          // /deep/.el-table {
          //   position: absolute;
          //   min-width: 1300px;
          // }
          /deep/.ms-table .el-table__body tr td:last-child .cell {
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
          }
          /deep/.el-table__body {
            overflow: hidden !important;
          }
        }
      }
    }
    .person-info {
      padding: 12px;
      .info-1 {
        display: flex;
        width: 100%;
        img {
          display: block;
          width: 100px !important;
          height: 133px !important;
        }
        .basic-info {
          width: 100%;
          padding-left: 7px;
          .basic-info-1 {
            display: flex;
            align-items: center;
            padding-bottom: 5px;
            border-bottom: 1px solid #d8d8d8;
            .basic-info-1-1 {
              font-size: 14px;
              line-height: 16px;
              color: #244e7d;
            }
            .iconfont {
              margin-left: 2px !important;
              font-size: 18px !important;
            }
            .man-color {
              color: #75b9eb !important;
            }
            .woman-color {
              color: #ff3ec9 !important;
            }
          }
          .basic-info-2 {
            .basic-info-2-1 {
              padding-top: 7px;
              font-size: 12px;
              color: #202937;
            }
          }
        }
      }
      .info-2 {
        .info-2-1 {
          padding-top: 7px;
          font-size: 12px;
          color: #202937;
        }
      }
    }
    .person-sickness-list {
      flex: 1;
      height: 0;
      padding: 12px;
      overflow: auto;
      & > div {
        padding: 10px;
        margin: 7px 0;
        background: #fff;
        box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
        .person-sickness-list-1 {
          padding: 5px;
          padding: 0 5px 0 10px;
          background: #fff;
          &.border-1 {
            border-left: 2px solid #ea2020;
          }
          &.border-2 {
            border-left: 2px solid #287fed;
          }
          &.border-3 {
            border: 2px solid #c6cfde;
          }
          .sickness-name {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
            font-size: 12px;
            .normal {
              width: 32px;
              height: 20px;
              margin-right: 8px;
              line-height: 20px;
              color: #fff;
              text-align: center;
              background: #4269f2;
            }
            .serious {
              width: 32px;
              height: 20px;
              margin-right: 8px;
              line-height: 20px;
              color: #fff;
              text-align: center;
              background: #ff7979;
            }
            .name {
              font-size: 14px;
              font-weight: bold;
              color: #202937;
            }
          }
          .sickness-from {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 14px;
            color: #202937;
          }
        }
      }
    }
    .plan-list {
      width: 100%;
      height: 50%;
    }
    .deal-detail {
      width: 100%;
      height: 50%;
      overflow-y: auto;
    }
  }
  .add-btn {
    font-size: 12px !important;
    color: #4269f2;
  }
  /deep/ .el-button--text {
    padding: 0 !important;
    font-size: 12px;
  }
  .submit-btn {
    display: inline-block;
    margin-left: 79px;
  }
  .ms-subtitle-button {
    margin-bottom: 6px;
    margin-left: 11px;
    font-size: 12px;
    color: #202937;
    .el-button {
      padding: 0;
      margin-left: 6px;
      font-size: 12px;
      color: rgba(0, 0, 0, 1);
      i {
        float: left;
        width: 12px;
        height: 12px;
        margin-right: 4px;
      }
    }
    &-select {
      content: url('../../../assets/images/inspection/select.svg');
    }
  }
}
</style>
