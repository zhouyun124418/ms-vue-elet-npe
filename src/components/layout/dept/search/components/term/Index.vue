<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <!-- 公卫问诊、主检没有企业 -->
        <el-form-item v-if="deptSearchModule !== 12 && deptSearchModule !== 14" label-width="52px" label="企业名称">
          <unit-index ref="crptRef" :innerWidth="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期" v-if="deptSearchModule !== 1000 && deptSearchModule !== 999">
          <ms-date-range ref="rcdDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期" v-if="deptSearchModule === 999">
          <ms-date-range ref="djDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="合成日期" v-if="deptSearchModule === 1000">
          <ms-date-range ref="hcDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="提交日期" v-if="deptSearchModule === 1000 || deptSearchModule === 999">
          <ms-date-range ref="submitDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期" v-if="deptSearchModule !== 999 && deptSearchModule !== 1000">
          <ms-date-range ref="peDateRef"></ms-date-range>
        </el-form-item>

        <el-form-item label-width="52px" label="人员姓名" v-if="deptSearchModule !== 1000">
          <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search" clearable></el-input>
        </el-form-item>
        <template v-if="deptSearchModule === 999">
          <el-form-item label-width="52px" label="体检类型">
            <select-medical-type-index ref="peTypeRef" v-model="msForm.peType"></select-medical-type-index>
          </el-form-item>
        </template>
        <el-form-item label-width="52px" label="审核状态" v-if="deptSearchModule === 999 || deptSearchModule === 1000">
          <el-checkbox-group v-model="msForm.drtctgs">
            <el-checkbox class="ms-checkbox" label="0">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" label="1">审核通过</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2">审核退回</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item v-if="(deptSearchModule > 0 && deptSearchModule < 7) || this.deptSearchModule === 12" label-width="52px" :label="deptSearchModuleLabelList[0]">
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="1">{{ deptSearchModuleLabelList[1] }}</el-radio>
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="2">{{ deptSearchModuleLabelList[2] }}</el-radio>
        </el-form-item>
        <el-form-item label-width="52px" label="在岗状态" v-if="deptSearchModule === 7">
          <wrksta-index ref="wrkstaRef" :innerWidth="256" @eventWrkstaChange="eventWrkstaChange" key="wrksta"></wrksta-index>
        </el-form-item>
        <el-form-item label-width="52px" label="主检日期" v-if="((deptSearchModule === 7 || deptSearchModule === 13 || deptSearchModule === 14) && deptSearchState == '4') || deptSearchModule === 9">
          <ms-date-range ref="inspectionDateRef"></ms-date-range>
        </el-form-item>
        <!-- <el-form-item v-if="deptSearchModule === 7" label-width="52px" label="体检结果">
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="1">全部合格</el-radio>
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="2">带不合格</el-radio>
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="3">复检</el-radio>
          <el-radio class="ms-radio" v-model="msForm.deptSearchState" :label="4">已主检</el-radio>
        </el-form-item> -->
      </div>
    </el-form>
    <div>
      <el-button class="ms-button ms-button-text-icon-28" style="width: 308px !important;" icon="iconfont icon_op-Search-F" @click="search">检索</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeptSearchTermIndex',
  props: {
    bhkCode: { type: String, required: false, default: '' },
    chgdhxcod: { type: String, required: false, default: '' },
    deptSearchModule: { type: Number, required: true },
    deptSearchType: { type: Number, required: false },
    deptSearchState: { type: String, required: false },
    deptSpecFunc: { type: String, required: false },
    deptId: { type: String, required: false },
    collType: { type: String, required: false },
    editing: { type: Boolean, required: false, default: false },
    checkRow: { type: Object, required: false, default: undefined },
    deptSearchIndexLeftSearchHeight: { type: Number, required: false },
    crpdrt: { type: Number, required: false },
    departmentList: { type: Array, required: false, default: () => [] },
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        personNameLike: '',
        deptSearchState: this.deptSearchModule === 7 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 10 ? 1 : 2,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        submitDateStart: '', //提交开始日期
        submitDateEnd: '', //提交结束日期
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '', //登记结束时间
        makeDateEnd: '', //通知单合成结束日期
        makeDateStart: '', //通知单合成开始日期
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
    }
  },
  watch: {
    'msForm.deptSearchState'() {
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      if (~~this.deptSearchState === 4 || ~~this.deptSearchState === 10 || ((~~this.deptSearchState === 4 || ~~this.deptSearchState === 7) && (~~this.deptSearchModule === 9 || ~~this.deptSearchModule === 7 || ~~this.deptSearchModule === 13 || ~~this.deptSearchModule === 14 || ~~this.deptSearchModule === 15))) {
        this.commonDefaultDate(true)
      } else {
        this.commonDefaultDate(false)
      }
    },
    deptId() {
      this.msForm.deptSearchState = '2'
    },
    crpdrt() {
      this.personCreditClear()
    },
  },
  created() {},
  mounted() {
    this.defaultRegisterDate()
    if (this.deptSearchModule !== 16) {
      this.search()
    }
    if (this.deptSearchModule === 999 || this.deptSearchModule === 1000) {
      this.$refs['submitDateRef'] && this.$refs['submitDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    deptSearchModuleLabelList() {
      if (this.deptSearchModule === 1 || this.deptSearchModule === 12) {
        return ['问诊状态', '已问诊', '未问诊']
      }
      if (this.deptSearchModule === 2 && this.deptSearchType !== 1) {
        return ['完成状态', '已完成', '未完成']
      }
      if ((this.deptSearchModule === 3 || this.deptSearchModule === 5) && this.deptSearchType !== 1) {
        return ['录入状态', '已检查', '待检查']
      }
      if (this.deptSearchModule === 4) {
        return ['采集状态', '已采集', '未采集']
      }
      if (this.deptSearchModule === 6) {
        return ['收表状态', '已收表', '未收表']
      }
      if ((this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && this.deptSearchType === 1) {
        return ['复核状态', '已复核', '待复核']
      }
      return []
    },
  },
  methods: {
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
      if (~~this.deptSearchState === 4 || ~~this.deptSearchState === 10 || ((~~this.deptSearchState === 4 || ~~this.deptSearchState === 7) && (~~this.deptSearchModule === 9 || ~~this.deptSearchModule === 7 || ~~this.deptSearchModule === 13 || ~~this.deptSearchModule === 14 || ~~this.deptSearchModule === 15))) {
        this.commonDefaultDate(true)
      } else {
        this.commonDefaultDate(false)
      }
    },
    // 还原查询条件
    resetSearch() {
      this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)
      this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(undefined, undefined)
      this.msForm.personNameLike = ''
      this.msForm.deptSearchState = this.deptSearchModule === 7 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 10 ? 1 : 2
      // 登记日期
      this.defaultRegisterDate()
      // 获取单科查询人员列表
      this.search()
    },
    // 获取单科查询人员列表
    search() {
      if (this.deptSearchModule === 999) {
        return this.personCreditSearch()
      }
      if (this.deptSearchModule === 1000) {
        return this.noticeCreditSearch()
      }
      if (this.deptSearchModule === 16 && this.departmentList.length === 0) {
        return this.$msSystem.message('请先选择科室!', 'warning')
      }
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 没有正在编辑中，或者选中的是当前人，无需弹窗提醒
      if (!this.editing || this.checkRow === undefined || this.checkRow === null || this.checkRow.bhkCode === this.bhkCode) return this.confirmSearch()
      // 搜索弹窗确认切换
      this.searchMessageBox('当前人员未保存，切换将清除信息，是否确认切换？')
    },

    // 人员减免查询
    personCreditSearch() {
      let data = {}
      if (this.bhkCode) {
        data = {
          bhkCode: this.bhkCode,
          crpdrt: this.crpdrt,
        }
        this.msForm.peType = null
        this.msForm.crptId = ''
        this.msForm.personNameLike = ''
        this.$refs['djDateRef'].setDate(null, null)
        this.$refs['submitDateRef'].setDate(null, null)
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs.peTypeRef.setPeType(null)
      } else {
        const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        data = {
          ...this.msForm,
          crptId: crpt ? crpt.rid : undefined,
          crpdrt: this.crpdrt,
          drtctgs: this.msForm.drtctgs.length > 0 ? this.msForm.drtctgs.join(',') : '',
          rcdDateStart: this.$refs['djDateRef'] && this.$refs['djDateRef'].getDateStart(),
          rcdDateEnd: this.$refs['djDateRef'] && this.$refs['djDateRef'].getDateEnd(),
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd(),
        }
      }
      for (let key in data) {
        if (data[key] === '') {
          delete data[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.get(this.api + '/npe/getChgdrtList-1', data, true, true, this.searchCreditSuccess, this.error)
    },
    searchCreditSuccess(data) {
      if (data.type === '00') {
        this.personList = data.chgdrtList || []
        if (this.bhkCode !== '' && this.personList.length === 0) {
          //根据输入框查询是否有这个体检编号的人
          this.fSearchCode()
          return
        }
        this.$emit('getCreditPersonList', this.personList)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    //查询体检编号
    fSearchCode() {
      this.$msSystem.get(
        this.api + '/npe/getPersonnelReliefList-1',
        {
          bhkCode: this.bhkCode,
          settMethod: this.crpdrt === 0 ? 2 : 1,
          currentPage: 1,
        },
        true,
        true,
        res => {
          this.$parent.bhkCode = ''
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'warning')
          }
          //如果查询到这个人以后，选中这个人获取这个人的信息
          if (res.personnelReliefCount > 0) {
            this.$msSystem.get(
              this.api + '/npe/getReliefDetail-1',
              {
                ifInReview: false,
                crpdrt: this.crpdrt,
                bhkId: res.personnelReliefList[0].rid,
              },
              true,
              true,
              result => {
                if (result.type !== '00') {
                  return this.$msSystem.message(result.mess, 'error')
                }
                this.$emit('getInfo', res.personnelReliefList[0], result.reliefDetail)
              }
            )
          } else {
            this.$msSystem.message('未查询到人员信息', 'warning')
          }
        }
      )
    },

    //减免付费方式改变
    personCreditClear() {
      this.bhkCode = ''
      this.msForm.personNameLike = ''
      this.$refs.crptRef.setEchoCrptId('')
      this.msForm.peType = null
      this.$refs.peTypeRef.setPeType(null)
      this.$refs['djDateRef'].setDate(null, null)
      this.$refs['submitDateRef'].setDate(null, null)
      this.personCreditSearch()
    },
    //通知单查询
    noticeCreditSearch() {
      let data = {}
      if (this.chgdhxcod) {
        data = {
          chgdhxcod: this.chgdhxcod,
          crpdrt: 2,
        }
        this.msForm.crptId = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs['hcDateRef'].setDate(null, null)
        this.$refs['submitDateRef'].setDate(null, null)
      } else {
        const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        data = {
          ...this.msForm,
          crptId: crpt ? crpt.rid : undefined,
          chgdhxcod: this.chgdhxcod,
          drtctgs: this.msForm.drtctgs.length > 0 ? this.msForm.drtctgs.join(',') : '',
          makeDateStart: this.$refs['hcDateRef'] && this.$refs['hcDateRef'].getDateStart(),
          makeDateEnd: this.$refs['hcDateRef'] && this.$refs['hcDateRef'].getDateEnd(),
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd(),
          crpdrt: 2,
        }
      }
      for (let key in data) {
        if (data[key] == '') {
          delete data[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.get(this.api + '/npe/getChgdrtList-1', data, true, true, this.searchNoticeSuccess, this.error)
    },
    searchNoticeSuccess(data) {
      if (data.type === '00') {
        this.noticeList = data.chgdrtList || []
        if (this.chgdhxcod !== '' && this.noticeList.length === 0) {
          //根据输入框查询是否有这个体检编号的人
          this.fSearchNoticeCode()
          return
          // return this.$msSystem.message('未查询到通知单信息', 'warning')
        }
        this.$emit('getCreditNoticeList', this.noticeList)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    fSearchNoticeCode() {
      this.$msSystem.get(
        this.api + '/npe/getChgdhxReliefList-1',
        {
          currentPage: 1,
          chgdhxcod: this.chgdhxcod,
        },
        true,
        true,
        result => {
          this.$parent.chgdhxcod = ''
          if (result.type !== '00') {
            return this.$msSystem.message(result.mess, 'error')
          }
          if (result.ifSett) {
            return this.$msSystem.message('该通知单已经收费', 'warning')
          }
          if (result.chgdhxReliefCount > 0) {
            this.$msSystem.get(
              this.api + '/npe/getReliefDetail-1',
              {
                ifInReview: false,
                crpdrt: 2,
                chgdhxId: result.chgdhxReliefList[0].rid,
              },
              true,
              true,
              res => {
                if (res.type !== '00') {
                  return this.$msSystem.message(res.mess, 'error')
                }
                this.$emit('getInfo', result.chgdhxReliefList[0], res.reliefDetail)
              }
            )
          } else {
            this.$msSystem.message('未查询到通知单信息', 'warning')
          }
        }
      )
    },

    // 确认搜索
    confirmSearch() {
      // 单科查询人员模式 1-7
      if (this.deptSearchModule < 1 || (this.deptSearchModule > 10 && this.deptSearchModule < 12)) return
      // 1、职业/放射问诊 2、电测听
      if ((this.deptSearchModule === 1 || this.deptSearchModule === 2 || this.deptSearchModule === 12) && (this.deptSpecFunc === undefined || this.deptSpecFunc === null || this.deptSpecFunc === '') && this.deptSearchType !== 1) return
      // 3、图文录入 5、单科录入
      if ((this.deptSearchModule === 3 || this.deptSearchModule === 5) && (this.deptId === undefined || this.deptId === null || this.deptId === '') && this.deptSearchType !== 1) return
      // 4、采集
      if (this.deptSearchModule === 4 && (this.collType === undefined || this.collType === null || this.collType === '')) return
      // 单科复核 图文复核 电测听复核
      if ((this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && (this.deptId === undefined || this.deptId === null || this.deptId === '') && this.deptSearchType === 1) return
      // 显示
      this.$store.commit('ROUTER_LOADING', true)
      // 查询条件
      const data = {
        deptSearchModule: this.deptSearchModule,
        deptSpecFunc: this.deptSpecFunc,
        deptId: this.deptId,
        collType: this.collType,
      }
      if (this.deptSearchModule === 16) {
        data.deptIdListStr = this.departmentList.length > 0 ? this.departmentList.map(it => it.deptId).join(',') : null
        data.ifExve = this.deptSearchState == 1 ? true : false
      }
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') {
        const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
        data.crptId = crpt ? crpt.rid : undefined
        data.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
        data.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
        data.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
        data.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
        data.personNameLike = this.msForm.personNameLike ? this.msForm.personNameLike : undefined
        if (this.deptSearchType === 1 && (this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5)) {
          // 单科复核、图文复核、电测听复核
          data.deptSearchState = 1
          data.ifComplete = this.msForm.deptSearchState == '1' ? true : false
        } else {
          data.deptSearchState = this.msForm.deptSearchState && this.deptSearchModule != 16 ? this.msForm.deptSearchState : undefined
        }
        if (this.deptSearchModule === 7 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 10) {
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
        }
        if (this.deptSearchModule === 9 || this.deptSearchModule === 15) {
          data.jdgdatStart = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateStart()
          data.jdgdatEnd = this.$refs['inspectionDateRef'] && this.$refs['inspectionDateRef'].getDateEnd()
          if (this.msForm.workState) {
            data.workState = this.msForm.workState
          }
          data.deptSearchState = this.deptSearchState ? this.deptSearchState : undefined
          if (this.deptSearchState == 5) {
            this.checkFlag = true
          } else {
            this.checkFlag = false
          }
        }
      } else {
        data.bhkCode = this.bhkCode
        if (this.deptSearchType === 1 && (this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5)) {
          // 单科复核、图文复核、电测听复核
          data.ifComplete = this.msForm.deptSearchState == '1' ? true : false
        }
      }
      this.$emit('eventCheckShow', this.checkFlag)
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', data, true, true, this.deptSearchListSuccess, this.error)
    },
    // 获取单科查询人员列表成功
    deptSearchListSuccess(data) {
      if (data.type === '00') {
        // 7、主检 该人员未完成科室结果
        if (this.bhkCode && (this.deptSearchModule === 7 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 10 || this.deptSearchModule === 9 || this.deptSearchModule === 15) && data.notCompleteResults) {
          // 出弹窗
          this.deptSearchListnotfinishMessageBox(data.notCompleteResults)
          return
        }
        // 获取单科查询人员列表成功00
        this.deptSearchListSuccess00(data.bhkList, data.deptSearchState)
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$emit('eventBhkCodeClear')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取单科查询人员列表成功00
    deptSearchListSuccess00(bhkList, deptSearchState) {
      // 如果体检编号为空
      if (this.bhkCode === undefined || this.bhkCode === null || this.bhkCode === '') return this.$emit('eventSearch', bhkList)
      // 查询不到数据，则提示，未查询到该人员
      if (bhkList.length === 0) {
        this.$msSystem.message('未查询到该人员', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // 待复核，2、电测听 3、图文录入 5、单科录入 该人员未完成科室检查，请在完成后复核
      // 是复核且是查待复核
      if (~~this.msForm.deptSearchState === 2 && this.deptSearchType === 1 && (this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && !bhkList[0].ifExve) {
        this.$msSystem.message('该人员未完成科室检查，请在完成后复核', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // 4、采集 该人员已收表，无需采样
      if (this.deptSearchModule === 4 && bhkList[0].ifReceipt && !bhkList[0].ifCollection) {
        this.$msSystem.message('该人员已收表，无需采样', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // 1、职业/放射问诊 2、电测听 4、采集 该人员未缴费，请完成缴费后录入 12、公卫问诊
      if ((this.deptSearchModule === 1 || this.deptSearchModule === 2 || this.deptSearchModule === 4 || this.deptSearchModule === 12) && !bhkList[0].ifAllSett) {
        this.$msSystem.message('该人员未缴费，请完成缴费后录入', 'error')
        this.$emit('eventBhkCodeClear')
        return
      }
      // 3、图文录入 5、单科录入
      if ((this.deptSearchModule === 3 || this.deptSearchModule === 5) && !bhkList[0].ifCollection) {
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
          this.$msSystem.message('该人员未进行采样', 'error')
        }
        this.$emit('eventBhkCodeClear')
        return
      }
      // 1、职业/放射问诊 2、电测听 3、图文录入 5、单科录入 该人员已完成xxx科室检查，确定后选择该人员
      // if ((this.deptSearchModule === 1 || this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && bhkList[0].ifExve) {
      //   // 如果当前状态是1，则不需要弹窗提示
      //   if (this.msForm.deptSearchState === 1) {
      //     return this.$emit('eventSearch', bhkList)
      //   }
      //   // 出弹窗
      //   this.deptSearchListSuccess00MessageBox(bhkList, `该人员已完成${bhkList[0].deptName}科室检查，确定后选择该人员`)
      //   return
      // }
      // 6、收表 该人员已完成收表，确定后选择该人员
      if (this.deptSearchModule === 6 && bhkList[0].ifReceipt) {
        // 如果当前状态是1，则不需要弹窗提示
        if (this.msForm.deptSearchState === 1) {
          return this.$emit('eventSearch', bhkList)
        }
        // 出弹窗
        this.deptSearchListSuccess00MessageBox(bhkList, `该人员已完成收表，确定后选择该人员`)
        return
      }
      // 6、收表 该人员预付费项目未完成缴费，确定后选择该人员
      if (this.deptSearchModule === 6 && !bhkList[0].ifAllSett) {
        // 出弹窗
        this.deptSearchListSuccess00MessageBox(bhkList, `该人员预付费项目未完成缴费，确定后选择该人员`)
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
          type: 'warning',
        })
        .then(() => {
          this.termEditing = false
          this.$emit('eventEditingMessage', this.termEditing)
          this.confirmSearch()
        })
        .catch(() => {
          this.$emit('eventBhkCodeClear', true)
        })
    },
    // 出弹窗
    deptSearchListSuccess00MessageBox(bhkList, message) {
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
          type: 'warning',
        })
        .then(() => {
          this.$emit('eventSearch', bhkList)
        })
        .catch(() => {
          this.$emit('eventBhkCodeClear')
        })
    },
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
          type: 'warning',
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
    },
    // 在岗状态回调
    eventWrkstaChange() {
      let wrksta = this.$refs.wrkstaRef.getWrksta()
      this.msForm.workState = wrksta ? wrksta.wrkstaCode : ''
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  //top: 74px !important;
  left: 0 !important;
  right: 0 !important;
  padding: 10px 0 !important;
  text-align: center !important;
  background: #f2f7f9 !important;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4) !important;
  z-index: 1001 !important;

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
      font-size: 13px !important;
      margin-right: 2px !important;
    }
  }
}
</style>

<style lang="less"></style>
