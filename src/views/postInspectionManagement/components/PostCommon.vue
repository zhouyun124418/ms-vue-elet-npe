<template>
  <div class="proposal-index">
    <el-dialog custom-class="ms-dialog" :title="`选择${title}首次随访内容常用语`" width="530px" :visible.sync="proposalVisible" :close-on-click-modal="false" v-el-drag>
      <div class="common-words-main">
        <el-input class="ms-input ms-input-append-button" @keyup.enter.native="searchWordsByKey" style="width: 449px!important;margin: 11px 12px" v-model.trim="keyword" placeholder="关键词检索" clearable>
          <el-button slot="append" icon="el-icon-search" @click="searchWordsByKey"></el-button>
        </el-input>
        <el-table :ref="multipleTable" class="ms-table" style="width: 100%;" height="200px" row-key="rid" :data="wordsShowList" border stripe @selection-change="commonWordsChange" @row-dblclick="dbClickConfirm">
          <template slot="empty">
            <empty-index v-if="wordsShowList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
          </template>
          <el-table-column type="selection" width="55"></el-table-column>
          <el-table-column :prop="keyName" :label="title" header-align="center" :resizable="false" align="left"></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="proposalVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="comfirmWords">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PostCommonIndex',
  props: {
    title: {
      type: String,
      default: ''
    },
    keyName: {
      type: String,
      default: 'interviewText'
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      multipleTable: `multipleTable${this.$msSystem.uuid()}`,
      proposalVisible: false,
      type: 0,
      keyword: '',
      wordsShowList: [],
      wordsList: [],
      multipleSelection: []
    }
  },
  watch: {
    // 监听建议弹框
    keyword(newValue) {
      if (!newValue) {
        this.wordsShowList = this.wordsList
      }
    }
  },
  mounted() {},
  methods: {
    // 常用建议语句搜索
    searchWordsByKey() {
      if (!this.wordsList.length) return
      // 搜索
      this.searchPublicAdvice(this)
    },
    // 常用建议语句选择
    comfirmWords() {
      // 获取选择的建议语句
      const multipleSelection = this.multipleSelection
      this.getAdviceStatement(multipleSelection)
    },
    // 双击
    dbClickConfirm(row, column, event) {
      if (!row) return
      // 获取选择的建议语句
      const arr = []
      arr.push(row)
      this.getAdviceStatement(arr)
    },
    // 常用语表选择事件
    commonWordsChange(val) {
      this.multipleSelection = val
    },
    // 获取选择的建议语句
    getAdviceStatement(multipleSelection) {
      if (!multipleSelection.length) return
      this.$refs[this.multipleTable].clearSelection()
      this.proposalVisible = false
      this.$emit('comfirmWords', multipleSelection)
    },
    // 常用公卫主检建议结论语句搜索
    searchPublicAdvice() {
      const wordsShowList = []
      this.wordsList.forEach(word => {
        if (word[this.keyName].indexOf(this.keyword) !== -1) {
          wordsShowList.push(word)
        }
      })
      this.wordsShowList = wordsShowList
    },
    // 父组件设置，打开弹框
    setShowDialog(ifFirstInterview) {
      this.wordsShowList = []
      this.wordsList = []
      this.proposalVisible = true
      this.$nextTick(() => {
        this.$refs[this.multipleTable] && this.$refs[this.multipleTable].clearSelection()
        this.getPostCommonWordsList(ifFirstInterview)
      })
    },
    // 获取常用语模板
    getPostCommonWordsList(ifFirstInterview) {
      const interviewType = ifFirstInterview ? 1 : 2
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getInterviewConfigList-1', { interviewText: '', interviewType }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.wordsShowList = res.tjInterviewConfigList || []
        this.wordsList = res.tjInterviewConfigList || []
      })
    }
  },
  beforeDestroy() {
    // 清空数组
    this.wordsShowList && this.wordsShowList.splice(0, this.wordsShowList.length)
    this.wordsList && this.wordsList.splice(0, this.wordsList.length)
    this.multipleSelection && this.multipleSelection.splice(0, this.multipleSelection.length)
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
