<template>
  <div class="notice-searchconditions-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="notice-searchconditions-index-form ms-form" ref="msForm" :model="searchObj" :rules="rules" label-position="right">
        <el-form-item label-width="65px" label="体检类型" prop="selectpeType">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.selectpeType" placeholder="请选择">
            <el-option v-for="item in selectTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="65px" label="通知单类型">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.noticeType" placeholder="请选择" multiple collapse-tags>
            <el-option v-for="item in noticeTypeList" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label-width="65px" label="企业名称">
          <unit-index ref="batchUnitIndex" :innerWidth="252" placeholder="请选择"></unit-index>
        </el-form-item> -->
        <el-form-item label-width="65px" label="用人单位">
          <export-company-index :innerWidth="252" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="65px" label="用工单位">
          <export-company-index :innerWidth="252" ref="companySelect2" @eventConfirm="eventCompanySelect2" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="65px" label="证件号码">
          <el-input class="ms-input" style="width:252px !important;" v-model="searchObj.idc" maxlength="50" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="65px" label="体检编号">
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="65px" label="登记日期">
          <ms-date-range ref="rcdDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="65px" label="体检日期">
          <ms-date-range ref="peDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="65px" label="打印日期" v-if="searchObj.ifPrint == 'true'">
          <ms-date-range ref="printDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="65px" label="打印状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifPrint">
            <el-radio class="ms-radio" label="">全部</el-radio>
            <el-radio class="ms-radio" label="false">未打印</el-radio>
            <el-radio class="ms-radio" label="true">已打印</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="65px" label="导出状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifExport">
            <el-radio class="ms-radio" label="">全部</el-radio>
            <el-radio class="ms-radio" label="false">未导出</el-radio>
            <el-radio class="ms-radio" label="true">已导出</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import UnitIndex from '../../../../../components/system/unit/Index'
export default {
  name: 'NoticeSearchconditionsIndex',
  props: ['selectTypeList'],
  components: { UnitIndex },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      searchObj: {
        selectpeType: '',
        noticeType: [],
        // crptId: '',
        perCrptIds: '',
        workCrptIds: '',
        bhkCodeStart: '',
        bhkCodeEnd: '',
        ifPrint: 'false',
        ifExport: '',
        idc: ''
      },
      rules: {
        selectpeType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检类型')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      sourceNoticeTypeList: [
        { value: 1, label: '复检通知单' },
        { value: 2, label: '禁忌证通知单' },
        { value: 3, label: '疑似职业病通知单' },
        { value: 4, label: '不宜从事通知单' },
        { value: 5, label: '暂时脱离通知单' },
        { value: 6, label: '不合格通知单' },
        { value: 7, label: '不予评价通知单' },
        { value: 8, label: '放射不予评价通知单' }
      ],
      noticeTypeList: []
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    selectTypeList: {
      handler(list) {
        const arr = []
        list.forEach(it => {
          if (it.key == CodeEnum.PE_PROFESSIONAL.key) {
            this.searchObj.selectpeType = CodeEnum.PE_PROFESSIONAL.key
            arr.push(
              ...[
                { value: 1, label: '复检通知单' },
                { value: 2, label: '禁忌证通知单' },
                { value: 3, label: '疑似职业病通知单' },
                { value: 7, label: '不予评价通知单' }
              ]
            )
          }
          if (it.key == CodeEnum.PE_RADIATION.key) {
            arr.push(
              ...[
                { value: 1, label: '复检通知单' },
                { value: 4, label: '不宜从事通知单' },
                { value: 5, label: '暂时脱离通知单' },
                { value: 8, label: '放射不予评价通知单' }
              ]
            )
          }

          if (it.key == CodeEnum.PE_EMPLOYED.key || it.key == CodeEnum.PE_HIRE.key) {
            arr.push(
              ...[
                { value: 1, label: '复检通知单' },
                { value: 6, label: '不合格通知单' }
              ]
            )
          }
          if (it.key == CodeEnum.PE_WELFARE.key) {
            arr.push(...[{ value: 1, label: '复检通知单' }])
          }
        })
        const map = new Map()
        this.noticeTypeList = arr.filter(it => {
          if (!map.has(it.value)) {
            map.set(it.value, 1)
            return it
          }
        })
      },
      deep: true
    }
  },
  created() {},
  mounted() {
    this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
  },
  methods: {
    gotoSearch() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$emit('eventSearch')
        }
      })
    },
    // 父组件调用
    getSearchData() {
      const { selectpeType, noticeType, bhkCodeStart, bhkCodeEnd, ifPrint, ifExport, idc, perCrptIds, workCrptIds } = this.searchObj
      const searchData = {
        idc,
        peTypes: selectpeType || CodeEnum.PE_PROFESSIONAL.key,
        bhkdhxTypes: noticeType.length > 0 ? noticeType.join(',') : '',
        // crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        perCrptIds,
        workCrptIds,
        bhkCodeStart,
        bhkCodeEnd,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart() ? this.$refs['rcdDateRef'].getDateStart() : '',
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd() ? this.$refs['rcdDateRef'].getDateEnd() : '',
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart() ? this.$refs['peDateRef'].getDateStart() : '',
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd() ? this.$refs['peDateRef'].getDateEnd() : '',
        printDateStart: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateStart() ? this.$refs['printDateRef'].getDateStart() : '',
        printDateEnd: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateEnd() ? this.$refs['printDateRef'].getDateEnd() : '',
        ifPrint,
        ifExport
      }
      const searchbox = {}
      for (const key in searchData) {
        if (searchData[key] !== '') {
          searchbox[key] = searchData[key]
        }
      }
      return searchbox
    },
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.searchObj.perCrptIds = ridsStr
      } else {
        this.searchObj.perCrptIds = ''
      }
    },
    //用工选择
    eventCompanySelect2() {
      const list = this.$refs.companySelect2.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.searchObj.workCrptIds = ridsStr
      } else {
        this.searchObj.workCrptIds = ''
      }
    }
  }
}
</script>
<style lang="less" scoped>
.notice-searchconditions-index {
  flex: 1;
  height: 0;
  &-form {
    padding: 10px 18px !important;
    /deep/.el-radio-group.ms-radio-group {
      margin-left: 20px;
    }
    .ms-button.ms-button-text-icon-28 {
      width: 252px;
      margin-top: 16px;
      margin-left: 20px;
    }
    /deep/.ms-select {
      width: 252px !important;
    }
    .middleline {
      display: inline-block !important;
      width: 8px !important;
      height: 1px !important;
      margin: 14px 4px 3px !important;
      background: #202937 !important;
    }
    /deep/.ms-date-range {
      .el-date-editor.ms-date-picker.el-input.el-input--prefix.el-input--suffix.el-date-editor--date {
        width: 119px !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
