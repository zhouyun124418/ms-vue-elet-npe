<template>
  <div class="search-parameters-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="search-parameters-index-form ms-form" ref="msForm" :model="searchObj" label-width="66px" label-position="right">
        <el-form-item label="卡号">
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label="收据号">
          <el-input class="ms-input" v-model.trim="searchObj.receiptNo" :maxlength="50" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label="体检日期">
          <ms-date-range ref="peDateRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="登记日期">
          <ms-date-range ref="rcdDateRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="收费日期">
          <ms-date-range ref="chgDateRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="体检编号">
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label="体检姓名">
          <el-input class="ms-input" v-model="searchObj.personNameLike" :maxlength="50" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label="用人单位">
          <unit-index ref="perCrptRef" :innerWidth="240" placeholder="请选择" @eventCrptChange="eventCrptChange"></unit-index>
        </el-form-item>
        <el-form-item label="体检套餐">
          <cascaderPlanIndex ref="planRef" v-model="searchObj.bhkschIdList" innerWidth="240px" :ginsengInfo="ginsengInfo"></cascaderPlanIndex>
        </el-form-item>
        <el-form-item label="收费状态">
          <el-checkbox-group v-model="searchObj.billStateList">
            <el-checkbox class="ms-checkbox" :label="0">已收费</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">已作废</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
export default {
  name: 'SearchParametersIndex1',
  components: {},
  props: [],
  data() {
    return {
      api: this.$store.state.api,
      searchObj: {
        cardNoStart: '',
        cardNoEnd: '',
        receiptNo: '',
        peDateStart: '',
        peDateEnd: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        chgDateStart: '',
        chgDateEnd: '',
        bhkCodeStart: '',
        bhkCodeEnd: '',
        personNameLike: '',
        perCrptId: '',
        bhkschIdList: [],
        billStateList: []
      },
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '' //企业id
      }
    }
  },
  computed: {},
  watch: {},
  created() {},
  mounted() {},
  methods: {
    // 单位选择回调
    eventCrptChange() {
      const crpt = this.$refs.perCrptRef.getCrpt()
      const crptId = crpt?.rid || null
      this.searchObj.perCrptId = this.ginsengInfo.crptId = crptId
    },
    // 检索事件
    gotoSearch() {
      this.$emit('eventSearch')
    },
    // 父组件调用
    getSearchData() {
      const { cardNoStart, cardNoEnd, receiptNo, bhkCodeStart, bhkCodeEnd, personNameLike, perCrptId, bhkschIdList, billStateList } = this.searchObj
      const searchData = {
        cardNoStart,
        cardNoEnd,
        receiptNo,
        peDateStart: this.$refs.peDateRef?.getDateStart(),
        peDateEnd: this.$refs.peDateRef?.getDateEnd(),
        rcdDateStart: this.$refs.rcdDateRef?.getDateStart(),
        rcdDateEnd: this.$refs.rcdDateRef?.getDateEnd(),
        chgDateStart: this.$refs.chgDateRef?.getDateStart(),
        chgDateEnd: this.$refs.chgDateRef?.getDateEnd(),
        bhkCodeStart,
        bhkCodeEnd,
        personNameLike,
        perCrptId,
        bhkschIdList,
        billStateList
      }

      const searchbox = {}
      for (const key in searchData) {
        if (searchData[key] !== '' && searchData[key] !== null && searchData[key] !== undefined) {
          searchbox[key] = searchData[key]
        }
      }
      return searchbox
    }
  }
}
</script>

<style lang="less" scoped>
.search-parameters-index {
  flex: 1;
  height: 0;
  &-form {
    padding: 10px 18px !important;
    .ms-select {
      width: 240px !important;
    }
    .ms-input {
      width: 240px !important;
    }
    .ms-checkbox:first-child {
      margin-left: var(--checkboxMarginLeft) !important;
    }
    /deep/.el-radio-group.ms-radio-group {
      margin-left: 20px;
    }
    .ms-button.ms-button-text-icon-28 {
      width: 252px;
      margin-top: 16px;
      margin-left: 20px;
    }
    .middleline {
      display: inline-block !important;
      width: 8px !important;
      height: 1px !important;
      margin: 0 4px 3px !important;
      background: #202937 !important;
    }
    /deep/.ms-select.ms-select.select-medical-plan-select {
      width: 252px !important;
    }
  }
}
</style>

<style lang="less"></style>
