<template>
  <div class="questionnaire-fill">
    <action-index
      ref="actionIndex"
      :layoutActionList="layoutActionList"
      @dc="eventOpenExport"
      @cx="eventSearch"
      @quxiao="eventBack"
      @xg="eventModify"
      @tj="eventSave"
      @mbpz="dyTempaltePz"
      @dy="
        $msSystem.debounce(() => {
          eventBtnClick(1)
        })
      "
      @yl="eventBtnClick(2)"
      @eventExit="eventExit"
      @resetPrinter="resetPrinter"
      :layoutList="[2, 3]"
    >
      <div slot="btn-right">
        <el-checkbox class="ms-checkbox" style="margin: 15px 0 0 6px;" v-model="checked">提交后打印</el-checkbox>
      </div>
    </action-index>
    <div class="questionnaire-fill-main">
      <QuestionnaireSearch ref="questionnaireSearchRef" :editing="isModify" :deptSearchModule="5" @eventTableCurrent="deptSearchTableCurrent"></QuestionnaireSearch>
      <div class="questionnaire-fill-main-content">
        <QuestionnaireFillPage ref="questionnaireFillRef" :isEdit="isEdit" :selectRow="selectRow" @setModify="setModify" @saveSuccess="saveSuccess"></QuestionnaireFillPage>
      </div>
    </div>
    <ExportIndex ref="exportIndexRef"></ExportIndex>
    <!-- fastreport流转单、模板设计 -->
    <frprint :ref="frprint" @returnPrintType="btnCallback"></frprint>
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import QuestionnaireFillPage from '@/views/dept_exam/questionnaire_fill/components/questionnairefillpage.vue'
import ExportIndex from '@/views/dept_exam/questionnaire_fill/components/exportIndex.vue'
export default {
  name: 'QuestionnaireFill',
  components: {
    QuestionnaireFillPage,
    ExportIndex
  },
  data() {
    return {
      menuCode: '0849650aaf4c1b2b',
      api: this.$store.state.api,
      file: this.$store.state.file,
      layoutActionList: [
        { name: 'cx', disabled: false }, //disabled为true表示需要禁用此按钮
        { name: 'tj', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: true },
        { name: 'dc', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      selectRow: {},
      personInfo: {},
      isEdit: true,
      sourceData: [],
      isModify: false,
      checked: false,
      printId: '',
      ifPrint: false,
      templateData: {},
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      type: 1,
      rid: ''
    }
  },
  created() {},
  mounted() {
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit // 获取操作栏宽度
  },
  methods: {
    eventOpenExport() {
      this.$refs.exportIndexRef.dialogVisible = true
    },
    setModify(v) {
      this.isModify = v
      if (!this.checked) return
      // 提交后打印
      this.rid = this.selectRow?.rid || ''
      this.eventBtnClick(2)
    },
    // 提交成功 打印
    saveSuccess() {
      if (!this.checked) return
      // 提交后打印
      this.rid = this.selectRow?.rid || ''
      this.eventBtnClick(2)
    },
    eventSearch() {
      this.$refs['questionnaireSearchRef'].setSearch()
    },
    eventModify() {
      this.isEdit = false
      this.setActionButton(['cx', 'xg'])
    },
    // 处理多项填空题的换行和填空
    formattedLines(item) {
      const lines = item.subjectName.split('\n')
      let fillIndex = 0
      return lines.map(line => {
        if (line.trim() === '') {
          return { isNewLine: true }
        }
        const segments = []
        let remainingText = line
        let pos = remainingText.indexOf('{填空}')
        while (pos !== -1) {
          // 添加前面的文本
          if (pos > 0) {
            segments.push({
              isText: true,
              content: remainingText.substring(0, pos),
              ifMustAnswer: item.fillRangeList[fillIndex]?.ifMustAnswer || false
            })
          }
          // 添加填空
          const fill = {
            fillType: item.fillRangeList[fillIndex]?.fillType || 4, // 默认填空类型为文本
            isText: false,
            fillIndex: fillIndex++,
            fillVal: item.fillValueList[fillIndex - 1] || item.fillRangeList[fillIndex - 1]?.defaultValue || undefined,
            subjectMax: item.fillRangeList[fillIndex - 1]?.subjectMax || undefined,
            subjectMin: item.fillRangeList[fillIndex - 1]?.subjectMin || undefined
          }
          // 这里把源数据改成数值类型，因为el-input-number组件若传字符串会自动转为数值类型，导致源数据与现数据不一致，会导致组件setModify为true
          if ([7, 8].includes(fill.fillType)) fill.fillVal = fill.fillVal ? Number(fill.fillVal) : undefined // 数字类型转换
          segments.push(fill)

          // 截取剩余文本
          remainingText = remainingText.substring(pos + '{填空}'.length)
          pos = remainingText.indexOf('{填空}')
        }
        // 添加剩余文本
        if (remainingText.length > 0) {
          segments.push({
            isText: true,
            content: remainingText
          })
        }
        return { isNewLine: false, segments }
      })
    },
    eventBack() {
      this.isEdit = true
      this.setActionButton(['tj', 'quxiao'])
      const obj = JSON.parse(JSON.stringify(this.sourceData))
      this.$refs.questionnaireFillRef.setData(obj || [])
      this.isModify = false
    },
    deptSearchTableCurrent(row) {
      this.selectRow = row || {}
      if (!this.selectRow.rid) {
        this.personInfo = {}
        this.$refs.questionnaireFillRef.setData([])
        this.setActionButton(['xg', 'tj', 'quxiao', 'dy', 'yl', 'mbpz'])
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/queryNeedFillDetail-1', { rid: this.selectRow.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.personInfo = data.bhk
        if (this.personInfo.ifComplete) {
          this.isEdit = true
          this.setActionButton(['tj', 'quxiao'])
        } else {
          this.isEdit = false
          this.setActionButton(['xg', 'quxiao', 'dy'])
        }
        const deepQuestionnaireList = data.questionnaireList || []
        if (deepQuestionnaireList.length > 0) {
          deepQuestionnaireList.forEach(item => {
            item.subjectList.forEach(it => {
              if (it.subjectType == 12) {
                if (!it.multipleFill || it.multipleFill.length == 0) {
                  it.multipleFill = this.formattedLines(it)
                }
              }
            })
          })
        }
        this.sourceData = JSON.parse(JSON.stringify(deepQuestionnaireList))
        this.$refs.questionnaireFillRef.setData(deepQuestionnaireList || [])
        this.isModify = false
      })
    },
    eventSave() {
      this.$refs.questionnaireFillRef.save()
    },
    setActionButton(arr) {
      this.layoutActionList.forEach(act => {
        if (arr.includes(act.name)) {
          act.disabled = true
        } else {
          act.disabled = false
        }
      })
    },
    // 体检报告打印模板配置
    dyTempaltePz() {
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/getQuestionnairePrint-1',
        params: JSON.parse(JSON.stringify({ rid: this.rid || this.selectRow?.rid, ifSeal: false, printTag: 2, uid: this.rid || this.selectRow?.rid }))
      }
      this.rid = ''
      // 判断打印模板弹框是否打开
      tools
        .getPrintModelList(this, [CodeEnum.REPORT_TYPE_52.key])
        .then(data => {
          this.ifPrint = false
          if (data.length === 1) {
            this.templateData.params.printId = data[0].rid
            tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }
          // 选择打印模板模板（弹框）
          this.$refs[this.templateSelectRef].setShow([CodeEnum.REPORT_TYPE_52.key])
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 获取打印模板rid
    confirmOrder(printModel) {
      if (!this.ifPrint) {
        this.templateData.params.printId = printModel
        tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
        return
      }
      this.printId = printModel
      this.printReportFastreport(this.type)
    },
    // 问卷打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },

    async eventBtnClick(type) {
      this.type = type
      // 判断打印模板弹框是否打开
      tools
        .getPrintModelList(this, [CodeEnum.REPORT_TYPE_52.key])
        .then(data => {
          if (data.length === 1) {
            this.printId = data[0].rid
            this.printReportFastreport(type)
            return
          }
          this.ifPrint = true
          // 选择打印模板模板（弹框）
          this.$refs[this.templateSelectRef].setShow([CodeEnum.REPORT_TYPE_52.key])
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },

    // 打印、预览fastreport
    printReportFastreport(type) {
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_52.key,
        requestmode: 'postJson',
        api: '/npe/getQuestionnairePrint-1',
        dataList: []
      }
      printList.dataList.push(JSON.parse(JSON.stringify({ filepath: '', fileName: `问卷`, params: { printTag: type, rid: this.rid || this.selectRow?.rid, printId: this.printId } })))
      this.rid = ''
      switch (type) {
        case 1:
          this.$refs[this.frprint].noshowpreview(printList)
          break
        case 2:
          this.$refs[this.frprint].showpreview(printList)
          break
        default:
          break
      }
    },
    //打印回调(更新已打印、已导出状态)
    btnCallback() {
      this.rid = ''
    },
    // 重置打印机
    resetPrinter() {
      this.$refs['actionIndex'] && this.$refs['actionIndex'].setreportTypeList([CodeEnum.REPORT_TYPE_52.key])
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.questionnaire-fill {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    &-content {
      flex: 1;
      width: 0;
      height: 100%;
      border-left: 1px #c6cfde solid;
    }
  }
}
</style>
