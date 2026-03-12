<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item label-width="52px" label="用人单位">
          <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width: 256px !important" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search(1)" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="主检日期" v-if="deptSearchState == '4'">
          <ms-date-range ref="inspectionDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检套餐">
          <!-- <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIds" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
          <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="52px" label="体检编号">
          <div class="chunk-tjbh">
            <el-input style="width:118px !important;" class="ms-input" v-model.trim="msForm.bhkCodeStart" placeholder="请输入内容" clearable></el-input>
            <div class="middleline"></div>
            <el-input style="width:118px !important;" class="ms-input" v-model.trim="msForm.bhkCodeEnd" placeholder="请输入内容" clearable></el-input>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important" icon="iconfont icon_op-Search-F" @click="search(1)">检索</el-button>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'DeptSearchTermIndex',
  props: {
    bhkCode: { type: String, required: false, default: '' },
    deptSearchModule: { type: Number, required: true },
    deptSearchState: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false },
    tabIndex: { type: [String, Number], required: false, default: 0 }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        personNameLike: '',
        deptSearchState: 1,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        submitDateStart: '', //提交开始日期
        submitDateEnd: '', //提交结束日期
        // crptId: '', //企业id
        perCrptIds: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        bhkschIds: [],
        bhkCodeStart: '', //体检编号开始
        bhkCodeEnd: '' //体检编号结束
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
      currentPage: 1,
      oldcurrentPage: 1,
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      peDataDays: '',
      rcdDateDays: '',
      crptIdList: []
    }
  },
  watch: {
    'msForm.peType'(newVal) {
      this.ginsengInfo.peType = newVal
    },
    // 'msForm.crptId'(newVal) {
    //   this.ginsengInfo.crptId = newVal
    // },
    'msForm.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal
    },
    'msForm.deptSearchState'() {
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      this.commonDefaultDate()
    }
  },
  created() {},
  mounted() {
    // 获取职业主检、审核、默认体检日期、登记日期
    Tools.dealDefaultWealfDate(this, async res => {
      this.peDataDays = res?.peDataDays
      this.rcdDateDays = res?.rcdDateDays
      await this.$nextTick()
      this.defaultRegisterDate()
      this.search(1)
    })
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
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIds = checkData.map(i => i.rid)
    },
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid).join(',')
        this.msForm.perCrptIds = rids
        this.crptIdList = list.map(e => e.rid)
      } else {
        this.msForm.perCrptIds = ''
        this.crptIdList = []
      }
    },
    // 登记日期、体检日期赋值
    commonDefaultDate() {
      if (this.peDataDays !== null && this.peDataDays !== '' && this.peDataDays !== undefined) {
        this.$refs['peDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', this.peDataDays, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      } else {
        this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(null, null)
      }
      if (this.rcdDateDays !== null && this.rcdDateDays !== '' && this.rcdDateDays !== undefined) {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', this.rcdDateDays, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      } else {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(null, null)
      }
    },
    // 登记日期默认赋值
    defaultRegisterDate() {
      // if (~~this.deptSearchState === 4) {
      this.commonDefaultDate()
      // } else {
      //   this.commonDefaultDate(false)
      // }
    },
    // 还原查询条件
    resetSearch() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      // this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = 1
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.search()
    },
    // 获取单科查询人员列表
    search(currentPage) {
      //判断哪个Tab
      if (this.tabIndex == 1) {
        this.$emit('getMyList', '')
        return false
      }
      if (currentPage) {
        this.currentPage = currentPage
      }
      // 如果正在加载，则return
      // if (this.routerLoading) return
      // 没有正在编辑中，或者选中的是当前人，无需弹窗提醒
      if (!this.editing || this.checkRow === undefined || this.checkRow === null || this.checkRow.bhkCode === this.bhkCode) {
        this.oldcurrentPage = this.currentPage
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
        // const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        // data.crptId = crpt ? crpt.rid : undefined
        data.perCrptIds = this.msForm.perCrptIds
        data.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
        data.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
        data.personNameLike = this.msForm.personNameLike ? this.msForm.personNameLike : undefined
        data.deptSearchState = this.msForm.deptSearchState
        data.bhkschIds = this.msForm.bhkschIds.length > 0 ? this.msForm.bhkschIds.join(',') : ''

        // if (this.deptSearchModule === 7 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 10) {
        // 解锁当前登录人员锁定
        this.unLockAll()
        if (this.deptSearchState == 4) {
          data.jdgdatStart = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateStart()
          data.jdgdatEnd = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateEnd()
        }
        if (this.msForm.workState) {
          data.workState = this.msForm.workState
        }
        data.deptSearchState = this.deptSearchState ? this.deptSearchState : undefined
        if (this.deptSearchState == 1 || this.deptSearchState == 4) {
          this.checkFlag = true
        } else {
          this.checkFlag = false
        }
        // }
        data.bhkCodeStart = this.msForm.bhkCodeStart
        data.bhkCodeEnd = this.msForm.bhkCodeEnd
      } else {
        this.$emit('eventGetBhkCode', this.bhkCode)
        data.bhkCode = this.bhkCode
      }
      this.$emit('eventCheckShow', this.checkFlag)
      data.ifLock = false
      this.$msSystem.get(this.api + '/npe/getDeptSearchFlzjList-1', data, true, true, this.deptSearchListSuccess, this.error)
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
      this.$emit('eventSearch', bhkList, deptSearchState)
    },
    // 重新查询人员列表或者关闭页面，解锁当前用户所有锁定的人员
    unLockAll() {
      this.$msSystem.post(this.api + '/npe/dgnUnLockAll-1', {}, true, true, data => {
        if (data.type !== '00') this.$msSystem.message(data.mess, 'error')
      })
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
.chunk-tjbh {
  display: flex;
  align-items: center;
  .middleline {
    display: inline-block !important;
    width: 8px !important;
    height: 1px !important;
    margin: 0 4px 3px !important;
    background: #202937 !important;
  }
}
</style>

<style lang="less"></style>
