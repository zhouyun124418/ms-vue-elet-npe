<template>
  <!-- 公卫问诊 -->
  <div class="public-unquiry-index" v-shortkey="sbkeys" @shortkey="sbkeys.length > 0 ? tj() : ''">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @tj="$msSystem.throttle(tj, 2000)" @chex="chex" @bc="$msSystem.throttle(bc, 2000)" @lsdr="lsdr" @dy="dy" @eventExit="eventExit" @lc="viewProcess" @wz="historyBar(0)" @ls="historyBar(1)"></action-index>
    <!-- 主体内容 -->
    <dept-search-index-12 ref="deptSearchIndex" @eventTableCurrent="deptSearchTableCurrent" @getDataListLength="getDataListLength" :deptSpecFunc="deptSpecFunc" :deptSearchModule="12" :editing="editing">
      <template slot="rightSlot">
        <InquiryIndex ref="inquiryIndex" @setBtnIsDisabled="setBtnIsDisabled" @setBtnDisabled="setBtnDisabled" @getediting="getediting" @cx="cx" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></InquiryIndex>
      </template>
    </dept-search-index-12>
    <!-- 查看流程弹框 -->
    <process-index :ref="processPublicInquiry"></process-index>
    <history-index :ref="historyPublicInquiry" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></history-index>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import InquiryIndex from './components/index.vue'
import ProcessIndex from '@/views/dept_exam/components/process/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import sbkey from '@/mixins/sbkey.js'

export default {
  name: 'PublicInquiryIndex',
  mixins: [sbkey],
  components: {
    InquiryIndex,
    ProcessIndex,
    HistoryIndex
  },
  data() {
    return {
      menuCode: '23f38de4df9d7dbf',
      api: this.$store.state.api,
      deptSpecFunc: CodeEnum.PUBLIC_INQUIRY.key,
      processPublicInquiry: 'processPublicInquiry' + this.$msSystem.uuid(),
      historyPublicInquiry: 'historyPublicInquiry' + this.$msSystem.uuid(),
      layoutActionList: [{ name: 'cx' }, { name: 'tj' }, { name: 'chex' }, { name: 'bc' }, { name: 'lsdr', disabled: true, istwinkle: true }, { name: 'lc' }, { name: 'wz' }, { name: 'ls' }],
      editing: false,
      bhkId: '',
      deptId: '',
      empId: '',
      isShowTabOne: true,
      isShowTabTwo: true
    }
  },

  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
  },
  updated() {},
  computed: {},
  watch: {},
  methods: {
    // 查询
    cx() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    // 提交
    tj() {
      this.$refs.inquiryIndex.submitOrSave(2)
    },
    // 撤销
    chex() {
      this.$refs.inquiryIndex.chex()
    },
    //保存
    bc() {
      this.$refs.inquiryIndex.submitOrSave(1)
    },
    // 历史导入
    lsdr() {
      this.$refs.inquiryIndex.lsdr()
    },
    //查看体检流程
    viewProcess() {
      if (!this.bhkId) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processPublicInquiry] && this.$refs[this.processPublicInquiry].setOpenProcessShow({ bhkId: this.bhkId, deptId: this.deptId })
      })
    },
    historyBar(data) {
      if (!this.empId) return
      this.$refs[this.historyPublicInquiry] && this.$refs[this.historyPublicInquiry].setShow(data, this.empId)
    },
    // 打印
    dy() {},
    // 退出
    eventExit() {
      if (this.editing) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', {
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
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    getDataListLength(length) {
      this.$refs.inquiryIndex.getDataListLength(length)
    },
    // 页面是否修改过
    getediting(bool) {
      this.editing = bool
    },
    // 设置按钮是否禁用
    setBtnIsDisabled(cx, tj, chex, bc, lsdr, lc, wz, ls) {
      this.layoutActionList = [
        { name: 'cx', disabled: cx },
        { name: 'tj', disabled: tj },
        { name: 'chex', disabled: chex },
        { name: 'bc', disabled: bc },
        { name: 'lsdr', disabled: lsdr },
        { name: 'lc', disabled: lc },
        { name: 'wz', disabled: wz },
        { name: 'ls', disabled: ls }
        // { name: 'dy', disabled: dy },
      ]
    },
    setBtnDisabled(index, obj) {
      this.$set(this.layoutActionList, index, obj)
    },
    // 表格选中项事件
    deptSearchTableCurrent(row) {
      if (row) {
        this.bhkId = row.rid
        this.deptId = row.deptId
        this.empId = row.fkByEmpId.rid
      } else {
        this.bhkId = ''
        this.deptId = ''
        this.empId = ''
      }
      this.$refs.inquiryIndex.deptSearchTableCurrent(row)
    },
    // tab切换
    eventActive(index) {
      this.tabIndex = index
    },
    // 性别
    sexChange() {
      this.msForm.sex = this.$refs.sexRef?.getSimpleCode()?.codeNo
    },
    // 民族
    userNationChange() {
      this.msForm.userNation = this.$refs.userNationRef?.getSimpleCode()?.codeNo
    }
  }
}
</script>
<style lang="less" scoped>
.public-unquiry-index {
  height: 100% !important;
  /deep/.dept-search-index-right {
    height: 100% !important;
    background: var(--pageBackGroundColor) !important;
    border-left: 1px solid #c6cfde !important;
  }
}
</style>
