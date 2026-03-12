<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <!-- <el-form-item label-width="52px" label="企业名称">
          <unit-index ref="crptRef" :innerWidth="256" @eventCrptChange="eventCompanySelect"></unit-index>
        </el-form-item> -->
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef"></ms-date-range>
        </el-form-item>

        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search(1)" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="企业名称">
          <unit-index ref="companySelect" :innerWidth="256" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="体检套餐">
          <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="search(1)">检索</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeptSearchTermIndex',
  props: {
    bhkCode: { type: String, required: false, default: '' },
    deptSearchModule: { type: Number, required: true },
    deptSearchState: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        personNameLike: '',
        deptSearchState: 2,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        submitDateStart: '', //提交开始日期
        submitDateEnd: '', //提交结束日期
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        crptIdStr: '',
        bhkschIds: []
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
      currentPage: 1,
      oldcurrentPage: 1,
      ginsengInfo: {
        peType: 5, //体检类型
        crptId: '' //企业id
      }
    }
  },
  watch: {
    'msForm.crptIdStr'(newVal) {
      this.ginsengInfo.crptId = newVal
    },
    'msForm.deptSearchState'() {
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      this.commonDefaultDate(false)
    }
  },
  created() {},
  mounted() {
    this.defaultRegisterDate()
    this.search()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    //企业选择
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.crptIdStr = obj ? obj.rid : ''
    },
    // 登记日期赋值
    commonDefaultDate(flag) {
      if (flag) {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      } else {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(null, null)
      }
    },
    // 登记日期默认赋值
    defaultRegisterDate() {
      this.commonDefaultDate(false)
    },
    // 还原查询条件
    resetSearch() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = 2
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.search()
    },
    // 获取单科查询人员列表
    search(currentPage) {
      if (currentPage) {
        this.currentPage = currentPage
      }
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 没有正在编辑中，或者选中的是当前人，无需弹窗提醒
      if (!this.editing || this.checkRow === undefined || this.checkRow === null || this.checkRow.bhkCode === this.bhkCode) {
        this.$emit('setcurrentpage', false)
        return this.confirmSearch()
      }
      // 搜索弹窗确认切换
      this.searchMessageBox('当前人员未保存，切换将清除信息，是否确认切换？')
    },

    // 确认搜索
    confirmSearch() {
      // 显示
      this.$store.commit('ROUTER_LOADING', true)
      // 查询条件
      const data = {
        deptSearchModule: this.deptSearchModule,
        currentPage: this.currentPage
      }
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') {
        this.$emit('eventGetBhkCode', '')
        const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        data.crptId = crpt ? crpt.rid : undefined
        data.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
        data.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
        data.personNameLike = this.msForm.personNameLike ? this.msForm.personNameLike : undefined
        data.deptSearchState = this.msForm.deptSearchState
        // if (this.deptSearchModule === 9 || this.deptSearchModule === 15) {
        data.jdgdatStart = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateStart()
        data.jdgdatEnd = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateEnd()
        data.crptIdStr = this.msForm.crptIdStr ? this.msForm.crptIdStr : undefined
        data.bhkschIds = this.msForm.bhkschIds ? this.msForm.bhkschIds.join(',') : undefined

        if (this.msForm.workState) {
          data.workState = this.msForm.workState
        }
        data.deptSearchState = this.deptSearchState ? this.deptSearchState : undefined
        if (this.deptSearchState == 5) {
          this.checkFlag = true
        } else {
          this.checkFlag = false
        }
        // }
      } else {
        this.$emit('eventGetBhkCode', this.bhkCode)
        data.bhkCode = this.bhkCode
      }
      this.$emit('eventCheckShow', this.checkFlag)
      this.$msSystem.get(this.api + '/npe/getDeptSearchGwzjshList-1', data, true, true, this.deptSearchListSuccess, this.error)
    },
    // 获取单科查询人员列表成功
    deptSearchListSuccess(data) {
      if (data.type === '00') {
        // 7、主检 该人员未完成科室结果
        if (this.bhkCode && data.notCompleteResults) {
          // 出弹窗
          this.deptSearchListnotfinishMessageBox(data.notCompleteResults)
          return
        }
        // 获取单科查询人员列表成功00
        this.deptSearchListSuccess00(data.bhkList, data.deptSearchState, data.count)
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$emit('eventBhkCodeClear')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取单科查询人员列表成功00
    deptSearchListSuccess00(bhkList, deptSearchState, count) {
      // 如果体检编号为空
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') return this.$emit('eventSearch', bhkList, deptSearchState, count)
      // 查询不到数据，则提示，未查询到该人员
      if (bhkList.length === 0) {
        this.$msSystem.message('未查询到该人员', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // }
      this.$emit('eventSearch', bhkList, deptSearchState, count)
    },
    // 搜索弹窗确认切换
    searchMessageBox(message) {
      this.$msSystem
        .windowTop()
        .vm.$confirm(message, '信息提示', {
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
          this.termEditing = false
          this.oldcurrentPage = this.currentPage
          this.$emit('eventEditingMessage', this.termEditing)
          this.$emit('setcurrentpage', true, this.currentPage)
          this.confirmSearch()
        })
        .catch(() => {
          this.$emit('setcurrentpage', true, this.oldcurrentPage)
          this.$emit('eventBhkCodeClear', true)
        })
    },
    // 出弹窗
    deptSearchListnotfinishMessageBox(message) {
      this.$msSystem
        .windowTop()
        .vm.$confirm(message, '信息提示', {
          customClass: 'ms-message-box',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          showCancelButton: true,
          cancelButtonText: '关闭',
          showConfirmButton: false,
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {})
        .catch(() => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$emit('eventBhkCodeClear')
        })
    },
    error() {
      this.$msSystem.message('人员列表查询失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  right: 0 !important;
  //top: 74px !important;
  left: 0 !important;
  z-index: 1001 !important;
  padding: 10px 0 !important;
  text-align: center !important;
  background: #f2f7f9 !important;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4) !important;
  .ms-form {
    display: flex !important;
    justify-content: center !important;
    height: 100%;
    .ms-radio + .ms-radio {
      margin-left: 6px !important;
    }
  }
  .ms-button-text-icon-28 {
    margin-top: 0 !important;
    & > :first-child {
      margin-right: 2px !important;
      font-size: 13px !important;
    }
  }
}
</style>

<style lang="less"></style>
