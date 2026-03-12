<template>
  <div class="qestionnaire-index">
    <el-form class="ms-form qestionnaire-index-form" key="questionnaireInfo" ref="questionnaireInfo" :model="questionnaireInfo" :rules="rules" label-position="right">
      <!-- 一级标题 分段标题 -->
      <empty-index v-if="!questionnaireInfo.upTdSubjectExpList || (questionnaireInfo.upTdSubjectExpList && questionnaireInfo.upTdSubjectExpList.length == 0)" style="margin-top: 50px !important" :type="2"></empty-index>
      <template v-else>
        <div v-for="items in questionnaireInfo.upTdSubjectExpList" :key="items.rid">
          <div class="qestionnaire-index-form-title" :key="items.rid">
            <span style="margin-right: 12px">{{ items.showQuestionNum }}</span>
            <span>{{ items.subjectName }}</span>
          </div>
          <template v-if="items.tdSubjectGroupList && items.tdSubjectGroupList.length > 0">
            <div v-for="item in items.tdSubjectGroupList" :key="item.rid">
              <el-form-item v-if="![3, 5, 11].includes(item.subjectType)" style="width: 100%">
                <!-- 标题 -->
                <div class="qestionnaire-index-form-item-title">
                  <i class="el-icon-star-on required-icon" v-if="item.ifMustAnswer"></i>
                  <span>{{ item.showQuestionNum }}、</span>
                  <span>{{ item.subjectName }}</span>
                  <!-- subjectType string 题型必需 题型 0、标题 1、单选题 2、多选题 3、滑动题 4、填空题 5、是非题 6、日期填空题 7、整数填空题 8、数字填空题 9、下拉单选题 10、下拉多选 11、地区选择题 -->
                  <ms-sign style="margin-left: 6px" v-if="[2, 10].includes(item.subjectType)" innerBgColor="#2683EB">多选</ms-sign>
                </div>
                <div style="padding-left: 24px">
                  <!-- 单选 -->
                  <template v-if="item.subjectType == 1">
                    <div v-for="itm in item.tdSubjectOptionExpList || []" :key="itm.rid">
                      <el-radio disabled class="ms-radio qestionnaire-radio" v-model="item.answerValue" :key="itm.rid" :label="itm.rid">{{ itm.optionText }}</el-radio>
                      <el-input disabled v-if="itm.ifFillBlank && [1, 2, 3].includes(itm.optionFillType)" style="width: 200px !important; margin: 0 12px" class="ms-input" v-model="itm.answerValue" placeholder="请输入" clearable></el-input>
                      <el-date-picker disabled v-if="itm.ifFillBlank && [4].includes(itm.optionFillType)" style="width: 200px !important; margin: 0 12px" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="itm.answerValue" align="left" type="date" placeholder="" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
                    </div>
                  </template>
                  <!-- 多选 -->
                  <template v-if="item.subjectType == 2">
                    <el-checkbox-group disabled class="ms-checkbox-group" v-model="item.answerValue">
                      <div v-for="itm in item.tdSubjectOptionExpList || []" :key="itm.rid">
                        <el-checkbox disabled class="ms-checkbox qestionnaire-checkbox" :key="itm.rid" :label="itm.rid">{{ itm.optionText }}</el-checkbox>
                        <el-input disabled v-if="itm.ifFillBlank && [1, 2, 3].includes(itm.optionFillType)" style="width: 200px !important; margin: 0 12px" class="ms-input" v-model="itm.answerValue" placeholder="请输入" clearable></el-input>
                        <el-date-picker disabled v-if="itm.ifFillBlank && [4].includes(itm.optionFillType)" style="width: 200px !important; margin: 0 12px" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="itm.answerValue" align="left" type="date" placeholder="" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
                      </div>
                    </el-checkbox-group>
                  </template>
                  <!-- 填空题 -->
                  <template v-if="item.subjectType == 4">
                    <el-input disabled class="ms-input ms-input-top" v-model="item.answerValue" placeholder="请输入" clearable></el-input>
                  </template>
                  <!-- 日期填空题 -->
                  <template v-if="item.subjectType == 6">
                    <el-date-picker disabled v-if="item.dateType == 0" class="ms-date-picker ms-input-top" popper-class="ms-date-picker-popper" v-model="item.answerValue" align="left" type="date" placeholder="" format="yyyy-MM-dd" value-format="yyyy-MM-dd"></el-date-picker>
                    <el-date-picker disabled v-if="item.dateType == 1" class="ms-date-picker ms-input-top" popper-class="ms-date-picker-popper" v-model="item.answerValue" align="left" type="year" placeholder="" format="yyyy" value-format="yyyy"></el-date-picker>
                    <el-date-picker disabled v-if="item.dateType == 3" class="ms-date-picker ms-input-top" popper-class="ms-date-picker-popper" v-model="item.answerValue" align="left" type="month" placeholder="" format="yyyy-MM" value-format="yyyy-MM"></el-date-picker>
                  </template>
                  <!-- 整数填空题 -->
                  <template v-if="item.subjectType == 7">
                    <el-input disabled class="ms-input ms-input-top" v-model="item.answerValue" placeholder="请输入" clearable></el-input>
                  </template>
                  <!-- 数字填空题 -->
                  <template v-if="item.subjectType == 8">
                    <el-input disabled class="ms-input ms-input-top" v-model="item.answerValue" placeholder="请输入" clearable></el-input>
                  </template>
                  <!-- 下拉单选 、多选-->
                  <el-select disabled class="ms-select" style="width: 280px !important; margin-top: 10px" v-if="item.subjectType == 9 || item.subjectType == 10" popper-class="ms-select-popper" v-model="item.answerValue" placeholder="请选择" clearable :multiple="item.subjectType == 9 ? false : true">
                    <el-option :label="itm.optionText" :value="itm.rid" v-for="itm in item.tdSubjectOptionExpList || []" :key="itm.rid"></el-option>
                  </el-select>
                  <!-- 地区选择 -->
                  <template v-if="item.subjectType == 11">
                    <ms-cascader-area disabled ref="zoneCodeArea" :ifLastClick="true" zoneCode12From="000000000000" :showFullName="true" zoneTypeMax="1" zoneTypeMin="5" :clearable="true" />
                  </template>
                </div>
              </el-form-item>
            </div>
          </template>
        </div>
      </template>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'QuestionnaireIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      questionnaireInfo: {
        upTdSubjectExpList: []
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
    // 获取问卷详情预览
    setPrivewQuestionnaireInfo(data) {
      Object.assign(this.questionnaireInfo, data.tdQuestionnaireExp)
    },
    setClear() {
      this.questionnaireInfo = {
        upTdSubjectExpList: []
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.qestionnaire-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  .qestionnaire-index-form {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    padding: 20px 40px 30px;
    overflow-y: auto;
    &-title {
      margin: 20px auto;
      font-size: 16px;
      font-weight: 700;
      line-height: 16px;
      color: #1f2d3d;
      text-align: center;
    }
    &-item-title {
      position: relative;
      width: 100%;
      margin: 6px auto;
      // max-width: 50%;
      font-size: 14px;
      font-weight: 600;
      line-height: 20px;
      color: #1f2d3d;
      text-align: left;
      .required-icon {
        position: absolute;
        top: 5px;
        left: -10px;
        font-size: 9px;
        color: #f56c6c;
      }
    }
  }
}
.ms-sign {
  line-height: 16px !important;
}
.ms-input-top {
  width: 280px !important;
  margin-top: 10px;
}
.qestionnaire-radio {
  max-width: calc(100% - 230px);
  height: 32px !important;
  /deep/.el-radio__label {
    white-space: wrap !important;
  }
}
.qestionnaire-radio + .qestionnaire-radio {
  margin-left: 0 !important;
}
.qestionnaire-checkbox {
  max-width: calc(100% - 230px);
  height: 32px !important;
}
.qestionnaire-checkbox + .qestionnaire-checkbox {
  margin-left: 0 !important;
}
</style>

<style lang="less"></style>
