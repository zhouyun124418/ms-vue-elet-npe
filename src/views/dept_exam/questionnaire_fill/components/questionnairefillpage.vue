<template>
  <div class="questionnaire-fill-page">
    <template v-if="questionnaireList.length > 0">
      <ms-tab-more ref="tabMore" :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
      <div class="answer-measure" v-if="answerMeasureStr">
        <div class="answer-measure-icon"></div>
        <div>{{ answerMeasureStr }}</div>
      </div>
      <div class="content">
        <QuestionnaireContent ref="questionnaireContentRef" v-on="$listeners" v-bind="$attrs"></QuestionnaireContent>
      </div>
    </template>
    <template v-else>
      <empty-index style="min-height: 550px !important;" :type="2"></empty-index>
    </template>
  </div>
</template>

<script>
import QuestionnaireContent from '@/views/dept_exam/questionnaire_fill/components/questionnairecontent.vue'
export default {
  name: '',
  components: { QuestionnaireContent },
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
      questionnaireList: [],
      activeIndex: 0
    }
  },
  computed: {
    contentList() {
      return this.questionnaireList.map(it => it.questionnaireName)
    },
    answerMeasureStr() {
      if (!this.questionnaireList.length) return ''
      const answerMeasureList = this.questionnaireList[this.activeIndex]?.answerSheet?.answerMeasureList || null
      if (!answerMeasureList || !answerMeasureList.length) return ''
      return answerMeasureList.map(it => it.ruleName || '--').join('、')
    }
  },
  methods: {
    setData(data) {
      this.questionnaireList = data
      this.questionnaireList.forEach(item => {
        item.subjectList.forEach(it => {
          if (![1, 9, 2, 10, 12].includes(it.subjectType)) {
            it.fillValueList = it.fillValueList && it.fillValueList.length > 0 ? it.fillValueList[0] : ''
          } else {
            if (it.subjectType == 9 || it.subjectType == 1) {
              it.fillValueList = it.optionIdList && it.optionIdList.length > 0 ? it.optionIdList[0] : ''
            } else if (it.subjectType != 12) {
              it.fillValueList = it.optionIdList
            }
          }
        })
      })
      if (this.questionnaireList.length > 0) {
        this.$nextTick(() => {
          this.$refs.tabMore.setActiveIndex(0)
          this.eventActive(0)
        })
      }
    },
    eventActive(index) {
      this.activeIndex = index
      this.$nextTick(() => {
        console.log(this.questionnaireList[this.activeIndex])
        this.$refs.questionnaireContentRef.setShow(this.questionnaireList[this.activeIndex])
      })
    },
    save() {
      this.$refs.questionnaireContentRef.saveForm().then(res => {
        if (res) {
          let flage = true
          this.questionnaireList.forEach(item => {
            item.subjectList.forEach(it => {
              if (it.ifMustAnswer && it.ifShow && (it.fillValueList == '' || it.fillValueList.length == 0)) {
                flage = false
              }
            })
          })
          if (!flage) {
            return this.$msSystem.message(`有未完成填写项！`, 'error')
          }
          const params = {
            bhkId: this.selectRow.rid,
            answerSheetList: []
          }
          this.questionnaireList.forEach(item => {
            const obj = {
              rid: item.answerSheet.rid,
              combiIdList: item.combiIdList,
              questionnaireId: item.rid,
              sheetChildList: []
            }
            item.subjectList.forEach(it => {
              if (it.ifShow) {
                if (it.subjectType === 12 && it.multipleFill.length > 0) {
                  const segments = []
                  it.multipleFill.forEach(e => {
                    if (e.segments && Array.isArray(e.segments) && e.segments.length > 0) {
                      const valArr = e.segments.filter(i => !i.isText) || []
                      segments.push(...valArr)
                    }
                  })
                  if (segments.length > 0) {
                    it.fillValueList = segments.map(e => {
                      if ([7, 8].includes(e.fillType)) e.fillVal = e.fillVal + ''
                      return e.fillVal || ''
                    })
                  }
                }
                let sheetFillList = null
                if (it.subjectType === 12) {
                  sheetFillList = it.fillValueList.length > 0 ? it.fillValueList : null
                } else if (![1, 2, 9, 10, 12].includes(it.subjectType)) {
                  sheetFillList = it.fillValueList && !Array.isArray(it.fillValueList) ? [it.fillValueList] : null
                } else {
                  sheetFillList = null
                }
                obj.sheetChildList.push({
                  subjectId: it.rid,
                  sheetFillList,
                  sheetOptionList: [1, 2, 9, 10].includes(it.subjectType) ? this.getOptionData(it) : null
                })
              }
            })
            params.answerSheetList.push(obj)
          })
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(this.api + '/npe/saveAnswerFillDate-1', { ...params }, true, true, data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.$msSystem.message(data.mess, 'success')
            this.$emit('setModify', false)
            this.$emit('saveSuccess')
            this.$parent.eventSearch()
          })
        }
      })
    },
    getOptionData(it) {
      const arr = []
      const list = [1, 9].includes(it.subjectType) ? (it.fillValueList ? [it.fillValueList] : []) : it.fillValueList
      if (list.length == 0) {
        return []
      } else {
        list.forEach(e => {
          const o = it.optionList.find(i => i.rid == e)
          arr.push({
            optionId: e,
            fillValue: o.fillValue
          })
        })
        return arr
      }
    }
  }
}
</script>

<style lang="less" scoped>
.questionnaire-fill-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .answer-measure {
    display: flex;
    padding: 5px;
    font-size: 14px;
    color: #004bc7;
    user-select: none;
    background: #f4f9ff;
    border-bottom: 1px #c6cfde solid;
    &-icon {
      width: 18px;
      height: 18px;
      margin-right: 6px;
      margin-left: 10px;
      content: url('~@/assets/images/inspection/info.svg');
    }
  }
  .content {
    flex: 1;
    height: 0;
  }
}
</style>
