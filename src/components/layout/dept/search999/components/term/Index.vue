<template>
  <!-- 单科查询-条件 -->
  <div class="dept-search-term-index" @click.stop="" :style="'top:' + deptSearchIndexLeftSearchHeight + 'px'">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 308px; text-align: left !important;">
        <el-form-item label-width="52px" label="企业名称">
          <unit-index ref="crptRef" :innerWidth="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期" v-if="deptSearchModule === 999">
          <ms-date-range ref="djDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="提交日期">
          <ms-date-range ref="submitDateRef"></ms-date-range>
        </el-form-item>

        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="" @keyup.enter.native="search(1)" clearable></el-input>
        </el-form-item>
        <template>
          <el-form-item label-width="52px" label="体检类型">
            <select-medical-type-index ref="peTypeRef" v-model="msForm.peType"></select-medical-type-index>
          </el-form-item>
        </template>
        <el-form-item label-width="52px" label="审核状态">
          <el-checkbox-group v-model="msForm.drtctgs">
            <el-checkbox class="ms-checkbox" label="0">待审核</el-checkbox>
            <el-checkbox class="ms-checkbox" label="1">审核通过</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2">审核退回</el-checkbox>
          </el-checkbox-group>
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
    deptSearchIndexLeftSearchHeight: { type: Number, required: false },
    crpdrt: { type: Number, required: false }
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
        makeDateEnd: '', //通知单合成结束日期
        makeDateStart: '' //通知单合成开始日期
      },
      rules: {},
      checkFlag: false,
      termEditing: true,
      currentPage: 1
    }
  },
  watch: {
    'msForm.deptSearchState'() {
      this.defaultRegisterDate()
    },
    // 主检判断
    deptSearchState() {
      this.commonDefaultDate(false)
    },
    crpdrt() {
      this.personCreditClear()
    }
  },
  created() {},
  mounted() {
    this.defaultRegisterDate()
    this.$refs['submitDateRef'] && this.$refs['submitDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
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
      this.personCreditSearch()
    },

    // 人员减免查询
    personCreditSearch() {
      let data = {}
      if (this.bhkCode) {
        data = {
          bhkCode: this.bhkCode,
          crpdrt: this.crpdrt,
          currentPage: this.currentPage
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
          currentPage: this.currentPage,
          crptId: crpt ? crpt.rid : undefined,
          crpdrt: this.crpdrt,
          drtctgs: this.msForm.drtctgs?.length > 0 ? this.msForm.drtctgs.join(',') : '',
          rcdDateStart: this.$refs['djDateRef'] && this.$refs['djDateRef'].getDateStart(),
          rcdDateEnd: this.$refs['djDateRef'] && this.$refs['djDateRef'].getDateEnd(),
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd()
        }
      }
      for (const key in data) {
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
        if (this.bhkCode !== '' && this.personList?.length === 0) {
          //根据输入框查询是否有这个体检编号的人
          this.fSearchCode()
          return
        }

        this.$emit('setcurrentpage', false, this.currentPage, this.personList[0])
        this.$emit('getCreditPersonList', this.personList, data.count)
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
          currentPage: 1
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
                ifDhk: false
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
