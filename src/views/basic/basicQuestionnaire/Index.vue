<template>
  <div class="basic-questionnaire-index">
    <!-- 工具栏 -->
    <div class="basic-questionnaire-index-toolbar">
      <action-index :layoutActionList="layoutActionList" @xz="eventAdd" @xg="eventEdit" @bc="eventSave" @quxiao="eventOff" @sc="eventDelete" @fb="eventFb" @yl="eventYl" @lsbb="eventLsbb" @lbgzwh="lbgzwh" :layoutList="[2]" @eventExit="eventExit"></action-index>
    </div>
    <div class="basic-questionnaire-index-main">
      <!-- 左侧树 -->
      <div class="basic-questionnaire-index-main-aside">
        <config-search-index ref="configSearchIndex" :only-key="onlyKey" :default-props="defaultProps" @eventSelectChange="selectChange" :show-switch="false"></config-search-index>
      </div>
      <div class="basic-questionnaire-index-main-content">
        <QuestionnaireContent ref="questionnaireRef" :isEdit="isEdit" :selectNode="selectNode"></QuestionnaireContent>
      </div>
    </div>
    <!-- 问卷预览 -->
    <questionnaire-review-index ref="qustionnaireRef" @refresh="refresh"></questionnaire-review-index>
    <!-- 历史版本弹框 -->
    <history-version-index ref="historyVersionRef" @refresh="refresh"></history-version-index>
    <!-- 量表规则维护 -->
    <scale-rule ref="scaleRuleRef"></scale-rule>
  </div>
</template>

<script>
import ConfigSearchIndex from '@/components/layout/config/search/Index.vue'
import QuestionnaireContent from '@/views/basic/basicQuestionnaire/components/QuestionnaireContent.vue'
import QuestionnaireReviewIndex from './components/QuestionnaireReviewDialog'
import HistoryVersionIndex from './components/HistoryVersion.vue'
import ScaleRule from './components/ScaleRule.vue'
export default {
  name: 'BasicQuestionnaire',
  components: {
    ConfigSearchIndex,
    QuestionnaireContent,
    QuestionnaireReviewIndex,
    HistoryVersionIndex,
    ScaleRule
  },
  data() {
    return {
      menuCode: '50c11a77420b9a88',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'xz', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'quxiao', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'fb', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'lsbb', disabled: true },
        { name: 'lbgzwh', chineseaname: '量表规则维护', ico: require('@/assets/ico/ic_ziliao.png'), disabled: true }
      ],
      defaultProps: {
        children: 'tdQuestionnaireNewExpList',
        label: 'questionnaireName'
      },
      onlyKey: 'questionnaireCode',
      selectNode: {},
      oldSelectNode: {},
      isEdit: true,
      currentQuestionnaireId: ''
    }
  },
  mounted() {
    // 获取是否外出体检(获取接口参数)
    window['eventTabsWillRemove'] = this.eventExit
    this.getTdQuestionnaireNewContents()
  },
  methods: {
    eventDelete() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该问卷吗？', '信息提示', {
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
          this.$msSystem.get(this.api + '/que/deleteTdQuestionnaireNew-1', { rid: this.selectNode.rid }, true, true, data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.$msSystem.message(data.mess, 'success')
            this.selectNode = {}
            this.getTdQuestionnaireNewContents()
          })
        })
        .catch(() => {})
    },
    eventEdit() {
      if (this.selectNode.tdQuestionnaireExp.status == 1) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/que/copyTdQuestionnaireNew-1', { ...this.selectNode }, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.getTdQuestionnaireNewContents(false)
        })
      } else {
        this.isEdit = false
        this.setLayoutActionList(['xz', 'xg', 'fb', 'sc', 'yl', 'lsbb', 'lbgzwh'])
      }
    },
    eventSave() {
      this.$refs.questionnaireRef.save()
    },
    getDetail() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdQuestionnaireDetail-1', { rid: this.selectNode.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        // this.isEdit = true
        this.currentQuestionnaireId = data.data?.currentUseId || ''
        const lbgzwhBtn = this.layoutActionList.find(item => item.name === 'lbgzwh')
        if (lbgzwhBtn) {
          this.$set(lbgzwhBtn, 'disabled', !this.currentQuestionnaireId)
        }
        this.$refs.questionnaireRef.setInit(data.data)
      })
    },
    eventOff() {
      if (this.selectNode[this.onlyKey] === '0000') {
        this.treeData.shift()
        this.$refs.configSearchIndex.setDataList(this.treeData)
        if (this.oldSelectNode[this.onlyKey] && this.oldSelectNode[this.onlyKey] !== '0000') {
          this.$nextTick(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.oldSelectNode[this.onlyKey])
            this.selectChange(this.oldSelectNode)
          })
        } else {
          this.setLayoutActionList(['xg', 'bc', 'sc', 'quxiao', 'fb', 'yl', 'lsbb', 'lbgzwh'])
          this.$refs.questionnaireRef.isEmpty = true
        }
      } else {
        this.selectChange(this.selectNode)
      }
    },
    eventAdd() {
      this.oldSelectNode = JSON.parse(JSON.stringify(this.selectNode))
      const addObj = {
        questionnaireName: '新建问卷',
        questionnaireCode: '0000', //新增项目uid
        ifEnable: true
      }
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.$nextTick(() => {
        this.isEdit = false
        this.selectNode = { ...addObj }
        this.$refs.configSearchIndex.setCurrentNode('0000')
        this.$refs.questionnaireRef.add()
        this.setLayoutActionList(['xz', 'sc', 'xg', 'fb', 'yl', 'lsbb', 'lbgzwh'])
      })
    },
    selectChange(node, flag = true) {
      this.selectNode = { ...node }
      if (flag) {
        const arr = ['bc', 'quxiao']
        if (this.selectNode?.tdQuestionnaireExp?.status == 1) {
          arr.push('fb')
        }
        this.setLayoutActionList(arr)
        this.isEdit = true
      } else {
        this.setLayoutActionList(['xz', 'sc', 'xg', 'fb', 'yl', 'lsbb', 'lbgzwh'])
        this.isEdit = false
      }
      this.getDetail()
    },
    getTdQuestionnaireNewContents(flag = true) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdQuestionnaireNewContents-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          this.treeData = data.data || []
          this.treeData.forEach(it => {
            this.$set(it, 'ifChoose', false)
          })
          this.$refs.configSearchIndex.setDataList(this.treeData)
          if (this.treeData.length > 0) {
            const expandArr = this.treeData.map(it => it.questionnaireCode)
            this.$nextTick(() => {
              if (Object.keys(this.selectNode).length > 0 && this.selectNode.questionnaireCode !== '0000') {
                // 判断数组中是否有子项 没有重新选择默认值
                const res = this.treeData.find(e => e.questionnaireCode === this.selectNode?.questionnaireType)
                let idx = ''
                if (res && res.tdQuestionnaireNewExpList && res.tdQuestionnaireNewExpList.length) {
                  idx = res.tdQuestionnaireNewExpList.findIndex(e => e.questionnaireCode === this.selectNode[this.onlyKey])
                }
                if (idx !== -1 && idx !== '') {
                  this.$refs.configSearchIndex.setCurrentNode(this.selectNode[this.onlyKey])
                  const dataInfo = (this.$refs.configSearchIndex.getCurrentNode(this.selectNode[this.onlyKey]) && this.$refs.configSearchIndex.getCurrentNode(this.selectNode[this.onlyKey]).data) || {}
                  this.selectChange(dataInfo, flag)
                  this.$refs.configSearchIndex.expandDefault = [...expandArr]
                } else {
                  this.setTreeInit(expandArr)
                }
              } else {
                this.setTreeInit(expandArr)
              }
            })
          } else {
            this.selectNode = {}
            this.$refs.questionnaireRef && this.$refs.questionnaireRef.setInit(null)
            this.setLayoutActionList(['xg', 'bc', 'sc', 'quxiao', 'fb', 'yl', 'lsbb', 'lbgzwh'])
          }
        }
      })
    },
    // 设置左侧列表选择
    setTreeInit(expandArr) {
      for (let i = 0; i < this.treeData.length; i++) {
        if (this.treeData[i].tdQuestionnaireNewExpList && this.treeData[i].tdQuestionnaireNewExpList.length > 0) {
          const obj = this.treeData[i].tdQuestionnaireNewExpList[0]
          this.$refs.configSearchIndex.setCurrentNode(obj[this.onlyKey])
          this.selectChange(obj)
          this.$refs.configSearchIndex.expandDefault = [...expandArr]
          return
        }
        this.$refs.questionnaireRef && this.$refs.questionnaireRef.setInit(null)
        this.setLayoutActionList(['xg', 'bc', 'sc', 'quxiao', 'fb', 'yl', 'lsbb', 'lbgzwh'])
      }
    },
    setLayoutActionList(list) {
      this.layoutActionList.forEach(item => {
        if (list.includes(item.name)) {
          this.$set(item, 'disabled', true)
        } else {
          this.$set(item, 'disabled', false)
        }
      })
    },
    // 发布问卷
    eventFb() {
      // 打开预览弹框
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow(this.selectNode, 1)
    },
    // 问卷预览
    eventYl() {
      // 打开预览弹框
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow(this.selectNode, 2)
    },
    // 历史版本
    eventLsbb() {
      if (!this.selectNode?.rid) return
      this.$refs.historyVersionRef && this.$refs.historyVersionRef.setShow(this.selectNode?.rid)
    },
    // 量表规则维护
    lbgzwh() {
      this.$refs.scaleRuleRef && this.$refs.scaleRuleRef.setShow(this.currentQuestionnaireId)
    },
    // 刷新
    refresh() {
      this.isEdit = true
      this.getTdQuestionnaireNewContents()
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.basic-questionnaire-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    position: relative;
    display: flex;
    flex: 1;
    height: 0;
    &-aside {
      width: 260px;
      height: 100%;
      background: transparent;
      .config-search-index {
        background: transparent;
        /deep/ .el-tree {
          background: transparent;
        }
      }
    }
    &-content {
      position: relative;
      flex: 1;
      width: 0;
    }
  }
}
</style>
