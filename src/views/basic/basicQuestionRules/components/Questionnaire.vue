<template>
  <!-- 组合编辑 -->
  <el-dialog custom-class="ms-dialog standard-dialog" :title="questionnaireInfo.questionnaireName" center width="760px" :visible.sync="visible" :close-on-click-modal="false" :show-close="false" v-el-drag top="5vh">
    <div class="qestionnaire-index-box">
      <!-- <div class="qestionnaire-index-box-subtitle">请选择与{{ sicksiftRuleName }}相关的问卷选项</div> -->
      <div style="flex: 1;height: 0;">
        <ms-scrollbar-y style="width: 100%; height: 100%">
          <el-form class="ms-form qestionnaire-index-form" key="questionnaireInfo" ref="questionnaireInfo" :model="questionnaireInfo" :rules="rules" label-position="right">
            <div v-for="(item, index) in questionnaireInfo.subjectList" :key="item.rid + $msSystem.uuid()">
              <!-- :prop="`subjectList.${index}.optionsId`"
            :rules="item.ifMustAnswer? [{required: true,validator: (rule, value, callback) => {return $msValidate.message(rule, value, callback, '请选择')},trigger: ['change', 'blur']}] : [{ required: false }]" -->
              <el-form-item v-if="[1, 2, 9, 10].includes(item.subjectType)">
                <!-- 标题 -->
                <div class="qestionnaire-index-form-item-title">
                  <!-- <i class="el-icon-star-on required-icon" v-if="item.ifMustAnswer"></i> -->
                  <span>{{ item.showQuestionNum }}.</span>
                  {{ item.subjectName }}
                  <ms-sign style="margin-left: 6px;" v-if="[2, 10].includes(item.subjectType)" innerBgColor="#2683EB">多选</ms-sign>
                </div>
                <div style="padding-left: 12px;">
                  <!-- 单选 -->
                  <template v-if="item.subjectType == 1">
                    <el-radio class="ms-radio qestionnaire-radio" v-model="item.optionsId" v-for="itm in item.optionList" :key="item.rid" :label="itm.rid">{{ itm.optionText }}</el-radio>
                  </template>
                  <!-- 多选 -->
                  <template v-if="item.subjectType == 2">
                    <el-checkbox-group class="ms-checkbox-group" v-model="item.optionsId">
                      <el-checkbox class="ms-checkbox qestionnaire-checkbox" v-for="itm in item.optionList" :key="item.rid" :label="itm.rid">{{ itm.optionText }}</el-checkbox>
                    </el-checkbox-group>
                  </template>
                  <!-- 下拉单选 、多选-->
                  <el-select class="ms-select" style="margin-top: 10px" v-if="item.subjectType == 9 || item.subjectType == 10" popper-class="ms-select-popper" v-model="item.optionsId" placeholder="请选择" clearable :multiple="item.subjectType == 9 ? false : true">
                    <el-option :label="itm.optionText" :value="itm.rid" v-for="itm in item.optionList" :key="itm.rid"></el-option>
                  </el-select>
                </div>
              </el-form-item>
            </div>
          </el-form>
        </ms-scrollbar-y>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'QuestionnaireIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      sicksiftRuleName: '',
      questionnaireInfo: {
        questionnaireName: '',
        subjectList: []
      },
      rules: {}
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
  mounted() {},
  methods: {
    setShow(questionnaireForm, sicksiftRuleName) {
      const newSubjectList = []
      // 处理选项中的单选、多选值
      if (questionnaireForm?.subjectList && questionnaireForm?.subjectList.length) {
        questionnaireForm.subjectList.map(e => {
          // 1、单选题 2、多选题9、下拉单选题 10、下拉多选
          if ([1, 9].includes(e.subjectType)) {
            const res = e.optionList.find(e1 => e1.ifCheck)
            e.optionsId = res?.rid || ''
          } else if ([2, 10].includes(e.subjectType)) {
            e.optionsId = e.optionList.filter(e1 => e1.ifCheck).map(e1 => e1.rid)
          }
          newSubjectList.push(e)
        })
      }
      this.questionnaireInfo = Object.assign({}, questionnaireForm)
      this.questionnaireInfo.subjectList = newSubjectList
      this.sicksiftRuleName = sicksiftRuleName
      this.visible = true
    },
    cancel() {
      this.visible = false
      this.questionnaireInfo = {
        questionnaireName: '',
        subjectList: []
      }
    },
    // 确认- 保存
    confirmEdit() {
      let flag = false
      // 处理问卷
      if (this.questionnaireInfo?.subjectList && this.questionnaireInfo.subjectList.length) {
        this.questionnaireInfo.subjectList.map(e => {
          // 选项初始化
          e.optionIdList = []
          // e.optionList = this.setInitCheck(e?.optionList || [])
          // 1、单选题 2、多选题9、下拉单选题 10、下拉多选
          if ([1, 9].includes(e.subjectType) && e.optionsId) {
            // const res = e.optionList.find(e1 => e1.rid == e.optionsId)
            // e.ifCheck = !res ? false : true
            e.optionIdList.push(e.optionsId)
            flag = true
          } else if ([2, 10].includes(e.subjectType) && e.optionsId.length > 0) {
            e.optionIdList.push(...e.optionsId)
            flag = true
            // e.optionList.map(e1 => {
            //   if (e.optionsId.includes(e1.rid)) {
            //     e1.ifCheck = true
            //   }
            // })
          }
          return e
        })
      }
      if (!flag) return this.$msSystem.message('至少选一个选项', 'error')
      // 保存
      this.$emit('changeQustionnaire', this.questionnaireInfo)
    },
    // 设置选项值初始化
    setInitCheck(optionList) {
      if (!optionList.length) return
      return optionList.map(e => {
        e.ifCheck = false
        return e
      })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.qestionnaire-index-box {
  display: flex;
  flex-direction: column;
  height: 100%;
  &-subtitle {
    box-sizing: border-box;
    padding: 12px 0;
    font-size: 16px;
    text-align: center;
    box-shadow: 0 4px 13px -9px #d3dce6, 0 -1px 0 0 #c6cfde inset !important;
  }
  .qestionnaire-index-form {
    box-sizing: border-box;
    display: table;
    max-width: 80%;
    padding: 12px;
    margin: auto;
    &-item-title {
      // max-width: 50%;
      font-size: 15px;
      font-weight: 600;
      line-height: 28px;
      color: #333;
      .required-icon {
        position: relative;
        top: -4px;
        font-size: 9px;
        color: rgb(245, 108, 108);
      }
    }
  }
}
.qestionnaire-radio {
  display: block !important;
}
.qestionnaire-radio + .qestionnaire-radio {
  margin-left: 0 !important;
}
.qestionnaire-checkbox {
  display: block !important;
}
.qestionnaire-checkbox + .qestionnaire-checkbox {
  margin-left: 0 !important;
}
.ms-sign {
  line-height: 16px !important;
}
</style>

<style lang="less"></style>
