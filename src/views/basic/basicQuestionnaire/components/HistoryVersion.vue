<template>
  <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag-dialog top="5vh" @close="modelClose">
    <div class="history-version-index">
      <!-- 左侧问卷列表 -->
      <div class="history-version-index-item history-version-index-item1">
        <el-table ref="msTable" class="ms-table" style="width: 100%" height="100%" row-key="rid" :data="questionnaireList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :cell-style="selectedHighlight" highlight-current-row>
          <template slot="empty">
            <empty-index style="min-height: 300px !important" :type="2"></empty-index>
          </template>
          <el-table-column label="历史版本" header-align="left" align="left">
            <template slot-scope="scope">
              <div style="display: flex; align-items: center">
                <span>v{{ scope.row.verNum }}</span>
                <span style="margin-left: 6px">{{ $msSystem.formatDate(scope.row.modifyTime, 'YYYY-MM-DD HH:mm') }}</span>
                <ms-sign style="margin-left: 6px" v-if="scope.row.ifCurrentUse" innerBgColor="#2683EB">当前使用</ms-sign>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- 问卷版本信息 -->
      <div class="history-version-index-item history-version-index-info">
        <ms-scrollbar-y style="width: 100%; height: 100%">
          <div class="history-version-index-item history-version-index-info-wrap">
            <div class="history-version-index-item-cont">
              <div class="title">问卷名称：</div>
              <div class="content">
                {{ questionnaireRow.questionnaireName }}
              </div>
            </div>
            <div class="history-version-index-item-cont">
              <div class="title">问卷类型：</div>
              <div class="content">
                <ms-select-simple ref="questionnaireTypeRef" :defaultCodeNo="questionnaireRow.questionnaireType" :codeTypeCode="codeEnum.CODE_QUESTIONNAIRE_TYPE.key" :disabled="true" innerWidth="100%"></ms-select-simple>
              </div>
            </div>
            <div class="history-version-index-item-cont">
              <div class="title">更新人：</div>
              <div class="content">
                {{ questionnaireRow.modifyUserName }}
              </div>
            </div>
            <div class="history-version-index-item-cont">
              <div class="title">更新时间：</div>
              <div class="content">
                {{ questionnaireRow.modifyTime }}
              </div>
            </div>
            <div class="history-version-index-item-cont">
              <div class="title">问卷备注：</div>
              <div class="content">
                <el-input style="width: 100% !important; resize: none !important" class="ms-textarea" type="textarea" maxlength="500" :autosize="{ minRows: 3, maxRows: 20 }" v-model="questionnaireRow.remarks" placeholder="请输入备注" clearable :disabled="true"></el-input>
              </div>
            </div>
            <div class="history-version-index-item-cont" style="justify-content: flex-end">
              <el-button class="ms-button ms-button-primary-28" type="primary" v-if="!questionnaireRow.ifCurrentUse && questionnaireRow.status == 0" @click="questionnaireVersionDel()">删除</el-button>
              <el-button class="ms-button ms-button-primary-28" type="primary" v-if="!questionnaireRow.ifCurrentUse && questionnaireRow.status == 1" @click="questionnaireVersionCurrentUse()">使用</el-button>
            </div>
          </div>
        </ms-scrollbar-y>
      </div>
      <!-- 问卷预览 -->
      <div class="history-version-index-item history-version-index-item3">
        <div class="history-version-index-item-title">问卷预览</div>
        <div class="history-version-index-item-content">
          <questionnaire-index ref="questionnaireRef"></questionnaire-index>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import QuestionnaireIndex from './Questionnaire'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'HistoryVersionIndex',
  components: { QuestionnaireIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      codeEnum: CodeEnum,
      dialogVisible: false,
      questionnaireId: '',
      questionnaireList: [],
      questionnaireRow: {},
      getIndex: 0
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    setShow(questionnaireId) {
      this.dialogVisible = true
      this.questionnaireId = questionnaireId || ''
      // 获取问卷版本列表
      this.getQuestionnaireVersionList()
    },
    // 单击切换版本
    rowClick(row) {
      this.questionnaireRow = row
      this.getIndex = row.rid
      // 设置问卷类型
      this.$nextTick(() => {
        this.$refs.questionnaireTypeRef && this.$refs.questionnaireTypeRef.setEchoCodeNo(this.questionnaireRow.questionnaireType || null)
      })
      if (!this.questionnaireRow?.rid) return
      // 获取问卷版本详情
      this.getQuestionnaireVersionInfo()
    },
    // 获取问卷版本列表
    getQuestionnaireVersionList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/getTdQuestionnaireVersion-1',
        { rid: this.questionnaireId },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.questionnaireList = data.versionList || []
          if (!this.questionnaireList.length) return
          let idx = 0
          idx = this.questionnaireList.findIndex(e => e.ifCurrentUse)
          idx !== -1 ? this.rowClick(this.questionnaireList[idx]) : this.rowClick(this.questionnaireList[0])
        },
        this.error
      )
    },
    // 获取版本问卷预览
    getQuestionnaireVersionInfo() {
      if (!this.questionnaireRow.rid) return
      // 获取问卷详情预览
      this.$nextTick(() => {
        this.$refs.questionnaireRef && this.$refs.questionnaireRef.getPrivewQuestionnaireInfo(this.questionnaireRow.rid)
      })
    },
    // 使用当前版本
    questionnaireVersionCurrentUse() {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/que/useQuestionnaireVersion-1',
        { rid: this.questionnaireRow.rid },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.message(data.mess, 'success')
          // 关闭弹框
          this.dialogVisible = false
          //刷新最外层列表
          this.$emit('refresh')
          // this.getQuestionnaireVersionList()
        },
        this.error
      )
    },
    // 删除版本
    questionnaireVersionDel() {
      if (this.routerLoading) return
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否删除当前版本问卷？', '信息提示', {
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
          this.$msSystem.get(
            this.api + '/que/deleteTdQuestionnaire-1',
            { rid: this.questionnaireRow.rid },
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.$msSystem.message(data.mess, 'success')
              // 关闭弹框
              this.dialogVisible = false
              //刷新最外层列表
              this.$emit('refresh')
              //刷新列表
              // this.getQuestionnaireVersionList()
            },
            this.error
          )
        })
        .catch(err => err)
    },
    // 关闭
    modelClose() {
      this.questionnaireList = []
      this.questionnaireId = ''
      this.questionnaireRow = {}
      this.getIndex = 0
      this.$refs.questionnaireRef && this.$refs.questionnaireRef.setClear()
      this.dialogVisible = false
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex == row.rid) {
        return { backgroundColor: '#ffd479 !important' }
      }
    },
    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.history-version-index {
  display: flex;
  width: 100%;
  height: 100%;
  &-item {
    border-right: 1px solid #cfd7e3;
    &-cont {
      display: flex;
      margin-bottom: 15px;
      font-size: 12px;
      line-height: 20px;
      .title {
        flex-shrink: 0;
        margin-right: 5px;
        color: #606266;
      }
      .content {
        flex: 1;
        width: 0;
        white-space: pre-line;
      }
    }
    &:last-of-type {
      border: none;
    }
    &-title {
      position: relative !important;
      z-index: 1 !important;
      width: 100%;
      height: 40px;
      line-height: 40px;
      text-align: center;
      user-select: none !important;
      border-bottom: 1px solid #cfd7e3;
    }
    &-content {
      height: calc(100% - 40px);
    }
  }
  &-item1 {
    width: 250px;
  }
  &-info {
    width: 350px;
    min-width: 300px;
    &-wrap {
      box-sizing: border-box;
      padding: 24px;
    }
  }
  &-item3 {
    flex: 1;
    min-width: 350px;
  }
  .ms-sign {
    line-height: 16px !important;
  }
}
</style>
