<template>
  <!-- 历史问诊 -->
  <div class="history-record-index">
    <el-dialog custom-class="ms-dialog" title="历史记录" popper-class="history-record-index-dialog" :visible.sync="dialogVisible" @close="cancel" :fullscreen="true">
      <div class="history-record-box" ref="box" style="margin: 0 20px">
        <div class="history-record-box-tab" style="position: absolute; top: 40px; right: calc(50% - 80px);z-index: 9999">
          <el-radio-group v-model="tab" class="ms-radio-group-switch" v-if="showTab">
            <el-radio-button :label="0" :key="0" class="ms-radio-switch">历史问诊</el-radio-button>
            <el-radio-button :label="1" :key="1" class="ms-radio-switch">历史查询</el-radio-button>
          </el-radio-group>
        </div>
        <div class="history-record-box-content" ref="box" style="margin-top: 18px; border: 1px solid #c6cfde">
          <history-bhk-record-index ref="bhkRecord" :empId="empId" v-if="tab === 0"></history-bhk-record-index>
          <history-dept-record-index ref="deptRecord" :empId="empId" v-if="tab === 1"></history-dept-record-index>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import HistoryBhkRecordIndex from './../history_bhk_record/Index.vue'
import HistoryDeptRecordIndex from './../history_dept_record/Index.vue'
export default {
  name: 'HistoryRecordIndex',
  components: {
    HistoryBhkRecordIndex,
    HistoryDeptRecordIndex,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    empId: {
      type: String,
      default: '',
    },
    tabType: {
      type: Number,
      default: -1,
    },
    showTab: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      tab: this.tabType,
      contentList: ['历史问诊', '历史查询'],
    }
  },
  watch: {
    visible(newVal, old) {
      this.dialogVisible = newVal
    },
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  methods: {
    cancel() {
      this.dialogVisible = false
      this.$emit('update:visible', false)
      this.$emit('update:empId', null)
    },
    eventActive(index) {
      if (this.tab === index) {
        return
      }
      this.tab = index
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
