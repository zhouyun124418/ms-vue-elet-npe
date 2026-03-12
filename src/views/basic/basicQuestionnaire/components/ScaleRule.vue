<template>
  <el-dialog custom-class="ms-dialog standard-dialog" title="量表规则维护" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag-dialog top="5vh" @close="modelClose">
    <div class="scale-rule-main">
      <div class="scale-rule-main-left">
        <ms-headline title="量表结论来源"></ms-headline>
        <el-select style="width: 100% !important;" class="ms-select" popper-class="ms-select-popper" v-model="scaleSourceCode" @change="handleScaleSourceChange">
          <el-option v-for="item in scaleSourceList" :key="item.code" :value="item.code" :label="item.name"></el-option>
        </el-select>
        <el-table ref="conclusionTableRef" class="ms-table" :data="conclusionList" height="calc(100% - 58px)" stripe highlight-current-row row-key="codeNo" :current-row-key="conclusionCode" @row-click="conclusionRowClick" @row-dblclick="conclusionDbRowClick">
          <template slot="empty">
            <empty-index style="margin: 50px auto !important" :type="1"></empty-index>
          </template>
          <el-table-column prop="codeName" label="结论条目" min-width="100"></el-table-column>
        </el-table>
      </div>
      <div class="scale-rule-main-content">
        <div class="scale-rule-main-content-title">
          <span>规则脚本</span>
          <div class="btn" @click="testScript">
            <span class="icon run"></span>
            <span>运行</span>
          </div>
          <div class="btn" @click="save">
            <span class="icon save"></span>
            <span>保存</span>
          </div>
        </div>
        <el-input class="ms-textarea rule-script" type="textarea" resize="none" v-model="msForm.ruleScript" placeholder="请输入内容" @blur="blurEvent"></el-input>
      </div>
      <div class="scale-rule-main-right">
        <el-table class="ms-table" :data="subjectList" height="100%" stripe highlight-current-row @row-dblclick="subjectDbRowClick">
          <template slot="empty">
            <empty-index style="margin: 50px auto !important" :type="1"></empty-index>
          </template>
          <el-table-column label="问卷题目" min-width="100">
            <template slot-scope="scope">
              <span>{{ scope.row.code }}</span>
              -
              <span>{{ scope.row.name }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </el-dialog>
</template>

<script>
// import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ScaleRule',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      questionnaireId: '',
      scaleSourceList: [],
      scaleSourceCode: '',
      orginalScaleSourceCode: '',
      conclusionList: [],
      conclusionCode: '',
      subjectList: [],
      blurIndex: null,
      msForm: {
        ruleScript: ''
      },
      orginalRuleScript: '',
      clickTimer: null // 用于存放单击定时器
    }
  },
  computed: {},
  created() {
    this.getScaleSourceList()
  },
  mounted() {},
  methods: {
    setShow(questionnaireId) {
      this.questionnaireId = questionnaireId
      this.handleScaleSourceChangeConfirm()
      this.getSubjectList()
      this.dialogVisible = true
    },
    // 关闭
    modelClose() {
      this.questionnaireId = ''
      this.scaleSourceCode = this.orginalScaleSourceCode = this.scaleSourceList[0]?.code || ''
      this.conclusionCode = ''
      this.subjectList = []
      this.msForm.ruleScript = this.orginalRuleScript = ''
      this.dialogVisible = false
    },
    // 获取量表结论来源
    getScaleSourceList() {
      this.$msSystem.get(this.api + '/que/getQuestionnaireCodeList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          this.scaleSourceList = data.resultList || []
          this.scaleSourceCode = this.orginalScaleSourceCode = this.scaleSourceList[0]?.code || ''
          this.handleScaleSourceChange()
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },
    //改变量表结论来源
    handleScaleSourceChange() {
      if (this.msForm.ruleScript !== this.orginalRuleScript) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('您的修改未保存，是否切换？', '信息提示', {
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
            this.handleScaleSourceChangeConfirm()
          })
          .catch(() => {
            this.scaleSourceCode = this.orginalScaleSourceCode
          })
      } else {
        this.handleScaleSourceChangeConfirm()
      }
    },
    handleScaleSourceChangeConfirm() {
      this.orginalScaleSourceCode = this.scaleSourceCode
      this.conclusionList = []
      this.conclusionCode = ''
      this.msForm.ruleScript = this.orginalRuleScript = ''
      if (this.scaleSourceCode) {
        const temp = this.scaleSourceList.find(item => item.code === this.scaleSourceCode)
        if (temp) {
          this.conclusionList = temp.child || []
          if (this.conclusionList[0]?.codeNo) {
            this.conclusionRowClickConfirm(this.conclusionList[0])
          }
        }
      }
    },
    // 获取问卷题目
    getSubjectList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getSubjectsByQuestion-1',
        { questionnaireId: this.questionnaireId },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.subjectList = data.subjects || []
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 结论条目点击
    conclusionRowClick(row) {
      clearTimeout(this.clickTimer)
      this.clickTimer = setTimeout(() => {
        if (this.msForm.ruleScript !== this.orginalRuleScript) {
          this.$msSystem
            .windowTop()
            .vm.$confirm('您的修改未保存，是否切换？', '信息提示', {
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
              this.conclusionRowClickConfirm(row)
            })
            .catch(() => {
              const temp = this.conclusionList.find(item => item.codeNo === this.conclusionCode)
              if (temp) {
                this.$refs['conclusionTableRef'] && this.$refs['conclusionTableRef'].setCurrentRow(temp)
              }
            })
        } else {
          this.conclusionRowClickConfirm(row)
        }
      }, 200)
    },
    // 结论条目点击确认切换
    conclusionRowClickConfirm(row) {
      this.conclusionCode = row.codeNo
      if (!this.questionnaireId) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getQuestionnaireMeasure-1',
        { questionnaireId: this.questionnaireId, ruleCode: row.codeNo },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.msForm.ruleScript = this.orginalRuleScript = data.questionnaireMeasure?.ruleScript || ''
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 结论条目双击
    conclusionDbRowClick(row) {
      clearTimeout(this.clickTimer)
      const addStr = `'${row.codeName}'`
      this.msForm.ruleScript = this.msForm.ruleScript.slice(0, this.blurIndex) + addStr + this.msForm.ruleScript.slice(this.blurIndex)
    },
    // 问卷题目双击
    subjectDbRowClick(row) {
      const addStr = `「${row.name}:${row.code}」`
      this.msForm.ruleScript = this.msForm.ruleScript.slice(0, this.blurIndex) + addStr + this.msForm.ruleScript.slice(this.blurIndex)
    },
    testScript() {
      // 脚本替换处理
      if (!this.msForm.ruleScript) return this.$msSystem.message('结论脚本运行报错！', 'error')
      // 对脚本进行正则匹配得到包含「」的数组
      const formulaMatch = this.msForm.ruleScript.replace(/「.*?」/g, item => {
        let item1 = ''
        if (item) {
          item1 = item.replace('「', '').replace('」', '')
          if (item1.indexOf('「') !== -1) {
            item1 = '--'
          } else if (item1.indexOf(':') >= 0 && item1.split(':').length > 1 && item1.split(':')[1].trim() !== '') {
            item1 = 1
          } else {
            item1 = '--'
          }
        }
        return item1
      })
      // 此时得到的脚本为没有特殊符号的脚本，如果有则代表有不完全匹配的情况。
      if (formulaMatch.indexOf('「') != -1 || formulaMatch.indexOf('」') != -1 || formulaMatch.indexOf('--') != -1) return this.$msSystem.message('结论脚本运行报错！', 'error')
      try {
        this.$msBases.scriptStr({}, formulaMatch)
        this.$msSystem.message('结论脚本运行成功！', 'success')
      } catch (error) {
        this.$msSystem.message('结论脚本运行报错！', 'error')
      }
    },
    save() {
      if (!this.conclusionCode) {
        this.$msSystem.message('请选择结论条目', 'error')
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/que/addOrModifyQuestionnaireMeasure-1',
        { questionnaireId: this.questionnaireId, ruleCode: this.conclusionCode, ruleScript: this.msForm.ruleScript },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            const temp = this.conclusionList.find(item => item.codeNo === this.conclusionCode)
            if (temp) {
              this.conclusionRowClickConfirm(temp)
            }
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.scale-rule {
  &-main {
    position: relative;
    display: flex;
    height: 100%;
    &-left {
      width: 240px;
      height: 100%;
      background: transparent;
    }
    &-content {
      flex: 1;
      &-title {
        display: flex;
        align-items: center;
        padding: 0 12px;
        font-size: 12px;
        line-height: 28px;
        background: rgba(222, 230, 238, 1);
        .btn {
          display: flex;
          align-items: center;
          margin-left: 8px;
          font-size: 12px;
          cursor: pointer;
          .icon {
            display: inline-block;
            width: 17px;
            height: 17px;
            margin-right: 3px;
            background-repeat: no-repeat;
            background-position: center;
            background-size: contain;
            &.run {
              background-image: url('~@/assets/ico/ic_order.svg');
            }
            &.save {
              background-image: url('~@/assets/ico/ic_baocun.svg');
            }
          }
        }
      }
      .rule-script {
        width: 100% !important;
        height: calc(100% - 28px);
        padding: 12px;
        /deep/ .el-textarea__inner {
          height: 100%;
          overflow-y: auto !important;
        }
      }
    }
    &-right {
      width: 300px;
      height: 100%;
      background: transparent;
      background: lightblue;
    }
  }
}
</style>
