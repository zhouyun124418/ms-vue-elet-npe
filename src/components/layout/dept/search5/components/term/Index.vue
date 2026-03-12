<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item label-width="52px" label="企业名称">
          <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="检查日期" v-if="msForm.deptSearchState == 1 || isReview">
          <ms-date-range ref="examDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="检查医生" v-if="msForm.deptSearchState == 1 && !isReview">
          <el-select style="width:256px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.collDoctorUid" placeholder="请选择" filterable clearable>
            <el-option v-for="item in doctorList" :key="item.uid" :label="item.name" :value="item.uid"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search(1)" clearable></el-input>
        </el-form-item>

        <el-form-item label-width="52px" label="体检套餐">
          <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="52px" :label="deptSearchModuleLabelList[0]">
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="1">{{ deptSearchModuleLabelList[1] }}</el-radio>
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="2">{{ deptSearchModuleLabelList[2] }}</el-radio>
        </el-form-item>
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="search(1)">检索</el-button>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import dealDate from '@/components/layout/dept/mixin/dealDate.js'
export default {
  name: 'DeptSearchTermIndex',
  mixins: [dealDate],
  props: {
    bhkCode: { type: String, required: false, default: '' },
    deptSearchModule: { type: Number, required: true },
    deptSearchType: { type: Number, required: false },
    deptSearchState: { type: String, required: false },
    deptId: { type: String, required: false },
    collType: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false },
    crpdrt: { type: Number, required: false },
    isReview: { type: Boolean, required: false, default: false }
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
        // crptId: '', //企业id
        perCrptIds: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        examTimeStart: '', //检查开始时间
        examTimeEnd: '', //检查结束时间
        collDoctorUid: '',
        bhkschIds: []
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
      currentPage: 1,
      oldcurrentPage: 1,
      doctorList: [],
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      },
      crptIdList: []
    }
  },
  watch: {
    // 'msForm.peType'(newVal) {
    //   this.ginsengInfo.peType = newVal
    // },
    // 'msForm.crptId'(newVal) {
    //   this.ginsengInfo.crptId = newVal
    // },
    // 'msForm.perCrptIds'(newVal) {
    //   this.ginsengInfo.crptId = newVal
    // },
    'msForm.deptSearchState'(val) {
      if (val == 1 && !this.isReview) {
        this.$nextTick(() => {
          this.$refs['examDateRef'] && this.$refs['examDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        })
      }
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      this.commonDefaultDate(false)
    },
    deptId() {
      this.msForm.deptSearchState = '2'
    },
    crpdrt() {
      this.personCreditClear()
    }
  },
  created() {
    this.getDoctorList()
  },
  async mounted() {
    this.defaultRegisterDate()
    await this.dealDefaultDate()
    this.search()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    deptSearchModuleLabelList() {
      if (this.deptSearchType !== 1) {
        return ['录入状态', '已检查', '待检查']
      }
      if (this.deptSearchType === 1) {
        return ['复核状态', '已复核', '待复核']
      }
      return []
    }
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIds = checkData.map(i => i.rid)
    },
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
    async getDoctorList() {
      const value = await this.$msJsStore.getJsStore(CodeEnum.USER_DEPT_CACHE.key)
      if (value) {
        this.$msSystem.get(this.api + '/npe/getDeptDoctors-1', { uid: value }, true, true, async data => {
          this.doctorList = data.data
        })
      }
    },
    // 登记日期赋值
    commonDefaultDate(flag) {
      // if (flag) {
      //   this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      // } else {
      //   this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(null, null)
      // }
    },
    // 登记日期默认赋值
    defaultRegisterDate() {
      this.commonDefaultDate(false)
    },
    // 还原查询条件
    async resetSearch() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      // this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      await this.dealDefaultDate()
      this.getDoctorList()
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = 2
      this.msForm.collDoctorUid = ''
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.search()
    },
    async resetSearch1() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      // this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      await this.dealDefaultDate()
      this.getDoctorList()
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = 2
      this.msForm.collDoctorUid = ''
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.$nextTick(() => {
        setTimeout(() => {
          this.search()
        }, 200)
      })
    },
    // 获取单科查询人员列表
    search(currentPage) {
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
      // 3、图文录入 5、单科录入
      if ((this.deptId === undefined || this.deptId === null || this.deptId === '') && this.deptSearchType !== 1) return
      // 单科复核 图文复核 电测听复核
      if ((this.deptId === undefined || this.deptId === null || this.deptId === '') && this.deptSearchType === 1) return
      // 显示
      this.$store.commit('ROUTER_LOADING', true)
      // 查询条件
      const data = {
        deptSearchModule: this.deptSearchModule,
        deptId: this.deptId,
        collType: this.collType,
        currentPage: this.currentPage
      }
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') {
        // const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        // data.crptId = crpt ? crpt.rid : undefined
        data.perCrptIds = this.msForm.perCrptIds
        data.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
        data.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
        data.personNameLike = this.msForm.personNameLike ? this.msForm.personNameLike : undefined
        data.bhkschIds = this.msForm.bhkschIds.length > 0 ? this.msForm.bhkschIds.join(',') : ''

        //是否是已完成的，增加检查日期
        if (this.msForm.deptSearchState == '1' || this.isReview) {
          data.examTimeStart = this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateStart()
          data.examTimeEnd = this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateEnd()
        }
        if (this.msForm.deptSearchState == '1' && !this.isReview) {
          data.collDoctorUid = this.msForm.collDoctorUid ? this.msForm.collDoctorUid : ''
        }
        if (this.deptSearchType === 1) {
          // 单科复核、图文复核、电测听复核
          data.deptSearchState = 1
          data.ifComplete = this.msForm.deptSearchState == '1' ? true : false
        } else {
          data.deptSearchState = this.msForm.deptSearchState && this.deptSearchModule != 16 ? this.msForm.deptSearchState : undefined
        }
      } else {
        data.bhkCode = this.bhkCode
        if (this.deptSearchType === 1) {
          // 单科复核、图文复核、电测听复核
          data.ifComplete = this.msForm.deptSearchState == '1' ? true : false
        }
      }
      this.$emit('eventCheckShow', this.checkFlag)
      if (this.isReview) {
        //单科复核
        this.$msSystem.get(this.api + '/npe/getDeptSearchDkfhList-1', data, true, true, this.deptSearchListSuccess, this.error)
      } else {
        //单科检查
        this.$msSystem.get(this.api + '/npe/getDeptSearchDkjcList-1', data, true, true, this.deptSearchListSuccess, this.error)
      }
    },
    // 获取单科查询人员列表成功
    deptSearchListSuccess(data) {
      if (data.type === '00') {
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
      // 待复核，2、电测听 3、图文录入 5、单科录入 该人员未完成科室检查，请在完成后复核
      // 是复核且是查待复核
      if (~~this.msForm.deptSearchState === 2 && this.deptSearchType === 1 && !bhkList[0].ifExve) {
        this.$msSystem.message('该人员未完成科室检查，请在完成后复核', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // 3、图文录入 5、单科录入
      if (!bhkList[0].ifCollection) {
        // 该人员未采样，科室缺项/延期未检
        if (bhkList[0].ifReceipt) {
          if (bhkList[0].ifMissItem && bhkList[0].ifDelay) {
            this.$msSystem.message('该人员未采样，科室缺项/延期未检', 'error')
          } else if (bhkList[0].ifMissItem) {
            this.$msSystem.message('该人员未采样，科室缺项未检', 'error')
          } else {
            this.$msSystem.message('该人员未采样，科室延期未检', 'error')
          }
        }
        // 该人员未进行采样
        else {
          if (this.deptSearchType !== 1) {
            this.$msSystem.message('该人员未进行采样', 'error')
          } else {
            this.$emit('eventSearch', bhkList, deptSearchState)
          }
        }
        this.$emit('eventBhkCodeClear')
        return
      }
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
</style>

<style lang="less"></style>
