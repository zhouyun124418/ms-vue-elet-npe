<template>
  <!-- 组合编辑 -->
  <el-dialog custom-class="ms-dialog standard-dialog questionnaire-dialog" center width="960px" :visible.sync="visible" :close-on-click-modal="false" :show-close="false" v-el-drag top="5vh">
    <div class="questionnaire-dialog-content">
      <i class="questionnaire-dialog-close el-icon-close" style="cursor: pointer" @click="visible = false"></i>
      <div class="questionnaire-dialog-content-tip">{{ title }}</div>
      <div class="questionnaire-dialog-content-box">
        <!-- 发布版本号 -->
        <div v-if="type == 1" class="questionnaire-dialog-content-box-version">本次发布版本号：{{ selectNode.currVerNum }}</div>
        <!-- 问卷题目 -->
        <div class="questionnaire-dialog-content-box-question" :class="{ quesiton1: type == 1 }">
          <questionnaire-index ref="questionnaireRef"></questionnaire-index>
        </div>
      </div>
      <div class="questionnaire-dialog-content-footer">
        <el-button v-if="type == 2" class="ms-button ms-button-secondary-28" @click="visible = false">关闭</el-button>
        <template v-if="type == 1">
          <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">发布</el-button>
        </template>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import QuestionnaireIndex from './Questionnaire'
export default {
  name: 'QuestionnaireReviewIndex',
  components: { QuestionnaireIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      type: 0,
      selectNode: {}
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    title() {
      return this.selectNode?.questionnaireName
    }
  },
  created() {},
  mounted() {},
  methods: {
    setShow(selectNode, type) {
      this.selectNode = selectNode
      this.type = type
      this.visible = true
      if (!this.selectNode?.tdQuestionnaireExp?.rid) return
      // 获取问卷详情预览
      this.$nextTick(() => {
        this.$refs.questionnaireRef && this.$refs.questionnaireRef.getPrivewQuestionnaireInfo(this.selectNode?.tdQuestionnaireExp?.rid)
      })
    },
    // 获取问卷预览详情
    cancel() {
      this.visible = false
    },
    // 确认发布
    confirmEdit() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/publishQuestionnaire-1', { rid: this.selectNode?.tdQuestionnaireExp?.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.visible = false
        this.$emit('refresh')
      })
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
    background: url('../../../../assets/images/img_pop_bg.png') center center no-repeat;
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
        height: calc(100% - 50px);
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
    position: absolute;
    top: 16px;
    right: 16px;
    font-size: 22px;
    color: #3b3939;
  }
}
</style>

<style lang="less"></style>
