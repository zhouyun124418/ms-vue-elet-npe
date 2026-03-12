<template>
  <div class="dept-search-term-index" @click.stop="">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 310px; text-align: left !important;">
        <template v-if="deptSearchModule === 1">
          <el-form-item label-width="52px" label="人员姓名" prop="personNameLike">
            <el-input style="width: 256px !important" class="ms-input" v-model="msForm.personNameLike" placeholder="" maxlength="50" clearable @keyup.enter.native="getChargesPerson"></el-input>
          </el-form-item>
          <el-form-item label-width="52px" label="体检类型" prop="peType">
            <select-medical-type-index ref="peTypeRef" v-model="msForm.peType"></select-medical-type-index>
          </el-form-item>
        </template>
        <el-form-item label-width="52px" :label="deptSearchModule === 1 ? '登记日期' : '合成日期'">
          <select-medical-date-index v-model="rcdDateArr"></select-medical-date-index>
        </el-form-item>
        <el-form-item label-width="52px" label="提交时间">
          <ms-date-range ref="submitDateRef"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="企业名称" prop="crptId">
          <unit-index ref="crptRef" @eventCrptChange="eventCrptChange" :inner-width="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="52px" label="付费方式" v-if="deptSearchModule === 1">
          <el-radio-group class="ms-radio-group" v-model="msForm.crpdrt" @change="clear">
            <el-radio class="ms-radio" :label="0">预付费</el-radio>
            <el-radio class="ms-radio" :label="1">后付费</el-radio>
          </el-radio-group>
        </el-form-item>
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
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        crpdrt: 0,
        drtctgs: ['0'], //审核状态
        peType: null,
        crptId: '',
        personNameLike: '',
      },
      rcdDateArr: {
        dateStart: '',
        dateEnd: '',
      },
      rules: {},
    }
  },
  watch: {},
  created() {},
  mounted() {
    this.$refs['submitDateRef'] && this.$refs['submitDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.search()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
  },
  methods: {
    // 检索查询
    search() {
      if (this.deptSearchModule === 1) {
        this.getChargesPerson()
      } else {
        this.getChargesNotice()
      }
    },
    // 清空
    clear() {
      if (this.deptSearchModule === 1) {
        this.checkedInfo = {}
        this.personList = []
        this.bhkCode = ''
        this.msForm.crptId = ''
        this.msForm.peType = null
        this.msForm.personNameLike = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs.peTypeRef.setPeType(null)
        this.rcdDateArr.dateStart = ''
        this.rcdDateArr.dateEnd = ''
        this.msForm.rcdDateStart = ''
        this.msForm.rcdDateEnd = ''
        this.getChargesPerson()
      } else {
        this.checkedInfo = {}
        this.noticeList = []
        this.chgdhxcod = ''
        this.msForm.crptId = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.rcdDateArr.dateStart = ''
        this.rcdDateArr.dateEnd = ''
        this.getChargesNotice()
      }
    },
    // 审核人员列表查询
    getChargesPerson() {
      let data = {}
      if (this.bhkCode) {
        data = {
          bhkCode: this.bhkCode,
          crpdrt: this.msForm.crpdrt,
        }
        this.msForm.peType = null
        this.msForm.crptId = ''
        this.msForm.personNameLike = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs.peTypeRef.setPeType(null)
        this.rcdDateArr.dateStart = ''
        this.rcdDateArr.dateEnd = ''
        this.$refs['submitDateRef'].setDate(null, null)
      } else {
        data = {
          ...this.msForm,
          drtctgs: this.msForm.drtctgs.length > 0 ? this.msForm.drtctgs.join(',') : '',
          bhkCode: this.bhkCode,
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd(),
          rcdDateStart: this.rcdDateArr.dateStart,
          rcdDateEnd: this.rcdDateArr.dateEnd,
        }
      }
      for (let key in data) {
        if (data[key] === '') {
          delete data[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.selectRow = {}
      this.$msSystem.get(this.api + '/npe/getChgdrtList-1', data, true, true, this.personSearchSuccess, this.error)
    },
    personSearchSuccess(data) {
      if (data.type === '00') {
        let personList = data.chgdrtList || []
        this.$emit('getPersonList', personList)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 列表查询
    getChargesNotice() {
      let data = {}
      if (this.chgdhxcod) {
        data = {
          crpdrt: 2,
          chgdhxcod: this.chgdhxcod,
        }
        this.msForm.crptId = ''
        this.rcdDateArr.dateStart = ''
        this.rcdDateArr.dateEnd = ''
        this.$refs.crptRef.setEchoCrptId('')
        this.$refs['submitDateRef'].setDate(null, null)
      } else {
        data = {
          ...this.msForm,
          chgdhxcod: this.chgdhxcod,
          drtctgs: this.msForm.drtctgs.length > 0 ? this.msForm.drtctgs.join(',') : '',
          makeDateStart: this.rcdDateArr.dateStart,
          makeDateEnd: this.rcdDateArr.dateEnd,
          submitDateStart: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateStart(),
          submitDateEnd: this.$refs['submitDateRef'] && this.$refs['submitDateRef'].getDateEnd(),
          crpdrt: 2,
        }
      }

      for (let key in data) {
        if (data[key] === '') {
          delete data[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.selectRow = {}
      this.$msSystem.get(this.api + '/npe/getChgdrtList-1', data, true, true, this.noticeSearchSuccess, this.error)
    },
    noticeSearchSuccess(data) {
      if (data.type === '00') {
        let noticeList = data.chgdrtList || []
        this.$emit('getNoticeList', noticeList)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 企业选择改变
    eventCrptChange() {
      let crpt = this.$refs.crptRef.getCrpt()
      this.msForm.crptId = crpt ? crpt.rid : ''
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.dept-search-term-index {
  position: absolute !important;
  top: 78px !important;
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
