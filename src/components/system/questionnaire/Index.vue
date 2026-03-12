<template>
  <!-- 组合编辑 -->
  <el-dialog custom-class="ms-dialog standard-dialog questionnaire-dialog" center width="960px" :visible.sync="visible" @open="questionnaireOpen" @close="questionnaireClose" :close-on-click-modal="false" :show-close="false" v-el-drag top="5vh">
    <div class="questionnaire-dialog-content">
      <div style="padding:20px;display: flex;justify-content: space-between;border-bottom: 1px solid #c6cfde;">
        <el-select style="width:256px !important" class="ms-select" popper-class="ms-select-popper" v-model="questionnaireRid" placeholder="请选择" filterable :filter-method="questionnaireFilter" @change="questionnaireChange">
          <el-option v-for="item in showQuestionnaireList" :key="item.uid" :value="item.rid" :label="item.fillingTime + ' ' + item.questionnaireName"></el-option>
        </el-select>
        <i class="questionnaire-dialog-close el-icon-close" style="cursor: pointer" @click="visible = false"></i>
      </div>
      <div v-if="questionnaireRid" style="padding:20px 20px 0 20px;display: flex;justify-content: space-between;">
        <div>{{ tdQuestionnaireExp.questionnaireName }} v{{ tdQuestionnaireExp.verNum }} {{ getCodeName(tdQuestionnaireExp.fkByQuestionnaireNewId.questionnaireType) }}</div>
        <div>提交时间: {{ tdAnswerSheet.fillingTime }}</div>
      </div>
      <div class="questionnaire-dialog-content-box">
        <!-- 问卷题目 -->
        <div class="questionnaire-dialog-content-box-question quesiton1">
          <questionnaire-index ref="questionnaireRef"></questionnaire-index>
        </div>
      </div>
      <div class="questionnaire-dialog-content-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="visible = false">关闭</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import QuestionnaireIndex from './Questionnaire'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'QuestionnaireReviewIndex',
  components: { QuestionnaireIndex },
  props: {
    selectRow: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      questionnaireRid: '',
      questionnaireList: [],
      showQuestionnaireList: [],
      tdQuestionnaireExp: {
        fkByQuestionnaireNewId: {}
      },
      tdAnswerSheet: {},
      questionnaireTypeList: []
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
    getCodeName(type) {
      return this.questionnaireTypeList.find(it => it.codeNo == type)?.codeName
    },
    questionnaireChange() {
      this.$refs.questionnaireRef && this.$refs.questionnaireRef.setClear()
      if (!this.questionnaireRid) {
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/previewTdAnswerSheet-1', { rid: this.questionnaireRid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.tdQuestionnaireExp = data.tdQuestionnaireExp || {}
        this.tdAnswerSheet = data.tdAnswerSheet || {}
        this.$nextTick(() => {
          this.$refs.questionnaireRef && this.$refs.questionnaireRef.setPrivewQuestionnaireInfo(data)
        })
      })
    },

    questionnaireFilter(val) {
      if (val === '') {
        this.showQuestionnaireList = this.questionnaireList
      } else {
        this.showQuestionnaireList = this.questionnaireList.filter(item => {
          if (item.questionnaireName.indexOf(val) !== -1) {
            return item
          }
        })
      }
    },
    setShow() {
      this.visible = true
    },

    questionnaireOpen() {
      this.getTdAnswerSheetListByBhk()
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_QUESTIONNAIRE_TYPE.key, data => {
        this.questionnaireTypeList = data
      })
    },
    questionnaireClose() {
      this.$nextTick(() => {
        this.$refs.questionnaireRef && this.$refs.questionnaireRef.setClear()
      })
      Object.assign(this.$data, this.$options.data.call(this))
    },
    getTdAnswerSheetListByBhk() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdAnswerSheetListByBhk-1',
        {
          bhkCode: this.selectRow.bhkCode,
          fillingStatus: 1
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.questionnaireList = data.data || []
          this.questionnaireList.forEach(it => {
            it.fillingTime = it.fillingTime.split(' ')[0]
          })
          this.showQuestionnaireList = [...this.questionnaireList]
          this.questionnaireRid = this.questionnaireList.find(it => it.choose)?.rid || ''
          if (this.questionnaireRid) {
            this.questionnaireChange()
          }
        }
      )
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/ .questionnaire-dialog {
  .el-dialog__header {
    display: none;
  }
  .el-dialog__body {
    border-radius: 7px;
  }
  &-content {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: url('../../../assets/images/img_pop_bg.png') center center no-repeat;
    background-size: 100% 100%;
    &-tip {
      width: calc(100% - 120px);
      margin: 20px auto 0;
      font-size: 20px;
      font-weight: 600;
      line-height: 28px;
      color: #3b3939;
      text-align: center;
    }
    &-box {
      flex: 1;
      width: calc(100% - 40px);
      height: 0;
      margin: 20px;
      background: #fff;
      border-radius: 8px;
      box-shadow: 1px 2px 7px 0 #e5ebff;
      // opacity: 0.7;
      &-version {
        box-sizing: border-box;
        padding: 17px 20px;
        font-size: 14px;
        line-height: 14px;
        color: #595959;
        text-align: left;
        border-bottom: 1px solid #c3c3c3;
        opacity: 1 !important;
      }
      &-question {
        position: relative;
        height: 100%;
        opacity: 1 !important;
      }
      .quesiton1 {
        height: 100%;
      }
    }
    &-footer {
      display: flex;
      justify-content: center;
      padding-bottom: 12px;
      .ms-button {
        width: 100px !important;
        height: 38px !important;
        border-radius: 8px !important;
      }
    }
  }
  &-close {
    font-size: 22px;
    color: #3b3939;
  }
}
</style>

<style lang="less"></style>
