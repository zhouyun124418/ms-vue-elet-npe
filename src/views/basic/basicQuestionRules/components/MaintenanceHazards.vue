<template>
  <div class="question-hazards">
    <el-container class="question-hazards-form">
      <el-aside class="question-hazards-comb">
        <!-- 基础项目、优先推荐项目、可选项目 -->
        <div class="question-hazards-comb-item-itm">
          <ms-subtitle title="历史异常项目">
            <div class="ms-subtitle-button" v-if="!isEdit">
              <el-button type="text" @click="edit(1)">
                <i class="ms-subtitle-button-edit" />
                编辑
              </el-button>
            </div>
          </ms-subtitle>
          <div class="item-row">
            <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="abnbhkitmList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="bhkitmName" label="体检项目" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <!--  :style="{ color: scope.row.ifEnable ? '' : '#E76969' }" -->
                  <span>
                    {{ scope.row.bhkitmName || scope.row.name }}
                    <!-- <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i> -->
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.$index, 1)" :disabled="isEdit"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div class="question-hazards-comb-item-itm">
          <ms-subtitle title="历史阳性指征">
            <div class="ms-subtitle-button" v-if="!isEdit">
              <el-button type="text" @click="edit(2)">
                <i class="ms-subtitle-button-edit" />
                编辑
              </el-button>
            </div>
          </ms-subtitle>
          <div class="item-row">
            <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="positindicationList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="sicknesName" label="阳性指征" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <!-- :style="{ color: scope.row.ifEnable ? '' : '#E76969' }" -->
                  <span>
                    {{ scope.row.sicknesName }}
                    <!-- <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i> -->
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="60" align="center">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.$index, 2)" :disabled="isEdit"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-aside>
      <el-main style="min-width: 400px; padding: 0">
        <div class="question-hazards-comb-item-itm">
          <ms-subtitle title="关联健康问卷" slotLayout="left">
            <div class="ms-subtitle-button" style="margin-left: 12px" v-if="!isEdit">
              <el-button type="text" @click="add(1)">
                <i class="ms-subtitle-button-add" />
                新增
              </el-button>
            </div>
          </ms-subtitle>
          <empty-index v-if="!questionnaireList.length" style="margin-top: 50px !important" :type="2"></empty-index>
          <div class="item-row" v-else>
            <!-- accordion -->
            <el-collapse ref="collapseRef">
              <el-collapse-item v-for="(item, index) in questionnaireList" :key="index" :name="item.questionnaireId">
                <template slot="title">
                  <div class="ms-collapse-item" @click="show_collapse(item)">
                    <i
                      :class="{
                        'el-icon-arrow-right': !item.isActive,
                        'el-icon-arrow-down': item.isActive
                      }"
                      style="margin: 0 5px; line-height: unset"
                    ></i>
                    <div class="ms-collapse-item">
                      <div class="ms-collapse-item-title">
                        <span>问卷名称：</span>
                        <span>{{ item.questionnaireName }}-版本{{ item.verNum }}</span>
                        <span style="margin-left: 24px">关联选项：{{ item.optionNum }}个</span>
                      </div>
                      <!-- <div>
                        <span>关联选项：{{ item.optionNum }}个</span>
                      </div> -->
                      <div>
                        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-edit" @click.stop.native="editQustionnaire(item)" :disabled="isEdit">编辑</el-button>
                        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-delete" v-if="questionnaireList.length > 1" @click.stop.native="delQustionnaire(item, index)" :disabled="isEdit">删除</el-button>
                      </div>
                    </div>
                  </div>
                </template>
                <div class="ms-collapse-content">
                  <template v-if="item.subList && item.subList.length">
                    <div class="ms-collapse-content-item" v-for="itm in item.subList" :key="itm.rid">
                      <span>{{ itm.subjectName }}</span>
                      <div v-for="itm_sec in itm.subList">
                        <el-radio v-model="itm_sec.optionText" class="ms-radio ms-radio-label" :label="itm_sec.optionText" :disabled="true">{{ itm_sec.optionText }}</el-radio>
                      </div>
                    </div>
                  </template>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </el-main>
    </el-container>
    <!-- 选择问卷 -->
    <el-dialog custom-class="ms-dialog" title="选择问卷" width="460px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="10vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px 12px 8px">
        <el-form-item label-width="75px" label="请选择问卷" prop="questionId">
          <el-select class="ms-select" style="width: 340px !important" popper-class="ms-select-popper ms-select-popper-model" v-model="msForm.questionId" placeholder="请选择" clearable>
            <el-option v-for="item in questionList" :key="item.rid" :label="`${item.questionnaireName}-版本${item.verNum}`" :value="item.rid">
              <div class="question-select-item">
                <div class="question-select-item-left">
                  <!-- :style="registerUnitCrptNameStyle" -->
                  <div class="question-select-item-left-name">{{ item.questionnaireName }}-</div>
                  <div class="question-select-item-left-tag">
                    <span>版本{{ item.verNum }}</span>
                    <ms-sign style="margin-left: 6px" v-if="item.ifCurrentUse" innerBgColor="#2683EB">当前使用</ms-sign>
                  </div>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 历史异常项目 -->
    <dept-comb-index ref="detpCombRef" @eventCombChange="eventCombChange"></dept-comb-index>
    <!-- 疾病选择弹框 -->
    <sickness-index ref="inspectionSickness" @eventConfirm="eventConfirm"></sickness-index>
    <!-- 问卷预览弹框 -->
    <questionnaire-index ref="questionnaireRef" @changeQustionnaire="changeQustionnaire"></questionnaire-index>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import DeptCombIndex from './DeotComb'
import SicknessIndex from './Sickness'
import QuestionnaireIndex from './Questionnaire'
export default {
  name: 'MaintenanceHazardsIndex',
  components: { DeptCombIndex, SicknessIndex, QuestionnaireIndex },
  props: {
    isEdit: {
      require: true,
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      sex_man: CodeEnum.CODE_SEX_MAN.key,
      sex_women: CodeEnum.CODE_SEX_WOMAN.key,
      visible: false,
      questionList: [],
      positindicationList: [], // 历史阳性指征
      abnbhkitmList: [], // 历史异常项目
      questionnaireList: [], // 问卷列表
      sicknesLists: [], // 阳性指征
      ruleId: '', // 问卷筛查规则rid
      ruleName: '', // 问卷筛查名称
      msForm: {
        questionId: ''
      },
      rules: {
        questionId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择问卷')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      questionnaireInfo: null
    }
  },
  watch: {},
  created() {
    // 获取问卷列表
    this.getQuestionnaireList()
  },
  mounted() {},
  methods: {
    show_collapse(item) {
      item.isActive = !item.isActive
      this.$forceUpdate() //强制刷新
    },
    // 编辑问卷
    editQustionnaire(item) {
      this.msForm.questionId = item.questionnaireId
      // 获取问卷详情
      this.getQuestionnaireWithRuleList()
    },
    // 删除问卷
    delQustionnaire(item, index) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除与问卷的关联关系？', '信息提示', {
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
          this.delRid = item.questionnaireId
          // 保存
          this.$emit('save', true)
          // return
          // this.$store.commit('ROUTER_LOADING', true)
          // this.$msSystem.postJson(
          //   this.api + '/que/deleteTdTjSicksiftQuestionnaire-1',
          //   {
          //     questionnaireId: item.questionnaireId, // 问卷id
          //     sicksiftRuleId: this.ruleId // 疾病筛查规则维护id
          //   },
          //   true,
          //   true,
          //   res => {
          //     this.$store.commit('ROUTER_LOADING', false)
          //     if (res.type == '00') {
          //       this.$msSystem.message(res.mess, 'success')
          //       // 刷新
          //       this.$emit('save')
          //       this.questionnaireList.splice(index, 1)
          //     } else {
          //       this.$msSystem.message(res.mess, 'error')
          //     }
          //   },
          //   this.error
          // )
        })
        .catch(err => err)
    },
    // 项目组合编辑
    edit(type) {
      // 历史异常项目
      if (type === 1) return this.$refs.detpCombRef.setShow(this.abnbhkitmList || [])
      // 历史阳性指征
      this.$refs.inspectionSickness && this.$refs.inspectionSickness.setClear(this.positindicationList || [])
    },
    // 新增问卷
    add() {
      this.visible = true
      this.msForm.questionId = ''
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
      // if (this.questionList.length) return
      // 获取问卷列表
      this.getQuestionnaireList()
    },
    // 获取选中的项目组合
    eventCombChange(checkList) {
      this.abnbhkitmList = checkList || []
    },
    // 历史阳性指征
    eventConfirm() {
      const sicknessSelectList = this.$refs.inspectionSickness && this.$refs.inspectionSickness.getCheckDataList()
      this.positindicationList = sicknessSelectList || []
    },
    // 删除体检项目、历史阳性指征
    deleteFul(index, type) {
      // 历史体检项目
      if (type === 1) return this.abnbhkitmList.splice(index, 1)
      // 历史阳性指征
      if (type === 2) return this.positindicationList.splice(index, 1)
    },
    // 问卷选择
    confirmEdit() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          // 获取问卷详情
          this.getQuestionnaireWithRuleList()
        }
      })
    },
    // 保存问卷填写
    changeQustionnaire(questionnaireInfo) {
      this.questionnaireInfo = questionnaireInfo || null
      this.$emit('save')
    },
    // 获取关联问卷筛查详情列表
    getQuestionnaireWithRuleList() {
      if (!this.msForm.questionId) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdQuestionnaireWithRuleDetail-1',
        {
          rid: this.msForm.questionId, // 问卷id
          sicksiftRuleId: this.ruleId // 疾病筛查规则维护id
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            if (!res.tdQuestionnaireExp?.subjectList || (res.tdQuestionnaireExp?.subjectList && !res.tdQuestionnaireExp?.subjectList.length)) return this.$msSystem.message('该问卷未维护题目，请先维护后重试！', 'error')
            // 打开问卷预览弹框
            this.$refs.questionnaireRef.setShow(res.tdQuestionnaireExp || {}, this.ruleName)
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        this.error
      )
    },
    // 查询问卷列表（弹框选择问卷）
    getQuestionnaireList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdQuestionnaireWithRuleList-1',
        { sicksiftRuleId: this.ruleId },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            this.questionList = res.tdQuestionnaireList || []
            // this.$msSystem.message(res.mess, 'success')
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        this.error
      )
    },
    // 处理问卷数据提交
    handlerQustuinnaireList(flag) {
      if (!this.questionnaireList.length && !this.questionnaireInfo) return
      const newQuestionnaireList = JSON.parse(JSON.stringify(this.questionnaireList))
      if (flag && this.delRid) {
        const idx = newQuestionnaireList.findIndex(e => e.questionnaireId == this.delRid)
        if (idx !== -1) newQuestionnaireList.splice(idx, 1)
      }
      const idx = newQuestionnaireList.findIndex(e => e.questionnaireId == this.questionnaireInfo?.rid)
      const obj = {
        questionnaireName: this.questionnaireInfo?.questionnaireName,
        optionNum: '',
        questionnaireId: this.questionnaireInfo?.rid,
        subList: this.questionnaireInfo?.subjectList
      }
      if (idx !== -1) {
        newQuestionnaireList[idx] = obj
      } else {
        newQuestionnaireList.push(obj)
      }
      const arr = []
      newQuestionnaireList.map(e => {
        if (e.subList && e.subList.length) {
          e.subList.map(e1 => {
            arr.push({
              rid: e.questionnaireId,
              subjectId: e1.subjectId || e1.rid,
              optionIdList: e1.optionIdList || (e1.subList && e1.subList.map(item => item.optionId))
            })
          })
        }
      })
      return arr
    },
    setShow(data) {
      this.positindicationList =
        data.positindicationList &&
        data.positindicationList.map(e => {
          e.rid = e.fkByPositiveIndicationId?.rid
          return e
        })
      this.abnbhkitmList =
        data.abnbhkitmList &&
        data.abnbhkitmList.map(e => {
          e.rid = e.fkByHistbhkitmId?.rid
          return e
        })
      // 关联问卷列表
      this.questionnaireList = data.sicksiftQuestionnaireList || []
      // 问卷筛查rid
      this.ruleId = data.rid
      this.ruleName = data.sicksiftRuleName
    },
    setClear() {
      this.questionList = []
      this.questionnaireList = []
      this.positindicationList = []
      this.abnbhkitmList = []
      this.questionnaireInfo = null
      this.ruleId = ''
      this.ruleName = ''
      this.delRid = ''
      this.$nextTick(() => {
        this.$refs.collapseRef && this.$refs.collapseRef.init()
      })
    },
    // 关闭问卷弹框、问卷选择弹框
    close() {
      this.visible = false
      this.$refs.questionnaireRef.cancel()
    },
    // 提交校验
    submitValidate() {
      let flag = true
      // 校验 项目组合必填
      if (!this.questionnaireList.length && !this.questionnaireInfo) {
        flag = false
        this.$msSystem.message('选择关联健康问卷', 'error')
      }
      return flag
    },
    getData(flag) {
      const data = {
        hisSicknesIdList: this.positindicationList.map(e => e.rid),
        bhkitmIdList: this.abnbhkitmList.map(e => e.rid),
        questionnaireList: this.handlerQustuinnaireList(flag)
      }
      return data
    },
    // 网络连接错误
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.question-hazards {
  width: 100%;
  height: calc(100% - 32px);
  &-form {
    height: 100%;
  }
  &-comb {
    display: flex;
    flex-direction: column;
    min-width: 400px;
    max-width: 600px;
    height: 100%;
    &-item-itm {
      display: flex;
      flex: 1;
      flex-direction: column;
      border-right: 1px solid #d3dce6;
      .item-row {
        flex: 1;
        height: 0;
      }
    }
  }
  .ms-subtitle-button {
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
    &-edit {
      content: url('../../../../assets/images/basic/edit.svg');
    }
    &-add {
      content: url('../../../../assets/images/basic/add.svg');
    }
  }
}
.ms-collapse-item {
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding-right: 12px;
  &-title {
    flex: 0.8;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.ms-collapse-content {
  box-sizing: border-box;
  padding: 12px 24px;
  &-item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 8px;
  }
}
/deep/ .el-collapse-item__content {
  padding-bottom: 0 !important;
  background: #f2f7f9 !important;
}
.active {
  transform: rotate(-90deg);
}
/deep/.el-collapse-item__arrow {
  display: none !important;
}
/deep/.ms-radio.ms-radio-label {
  margin-left: 12px;
  .el-radio__label {
    color: #e6a23c !important;
  }
}
.ms-select-popper-model.el-select-dropdown .el-select-dropdown__list .el-select-dropdown__item {
  max-width: 340px;
}
.question-select-item {
  &-left {
    display: flex !important;
    align-items: center !important;
    &-name {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
  }
  .ms-sign {
    line-height: 16px !important;
  }
}
</style>
