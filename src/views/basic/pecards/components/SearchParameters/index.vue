<template>
  <div class="search-parameters-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="search-parameters-index-form ms-form" ref="msForm" :model="searchObj" label-width="66px" label-position="right">
        <el-form-item label="卡号段">
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoStart" placeholder="请输入内容" clearable @keyup.enter.native="gotoSearch"></el-input>
          <div class="middleline"></div>
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoEnd" placeholder="请输入内容" clearable @keyup.enter.native="gotoSearch"></el-input>
        </el-form-item>
        <el-form-item label="卡类型">
          <el-checkbox-group v-model="searchObj.cardTypeList">
            <el-checkbox class="ms-checkbox" v-for="item in cardTypeOptions" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="体检卡状态">
          <el-checkbox-group v-model="searchObj.cardStateList">
            <el-checkbox class="ms-checkbox" v-for="item in cardStateOptions" :key="item.value" :label="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="卡面金额">
          <el-input class="ms-input" @input="$msValidate.positiveInteger($data['searchObj'], 'cardAmount')" v-model.trim="searchObj.cardAmount" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label="制卡日期">
          <ms-date-range ref="productTimeRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="发卡日期">
          <ms-date-range ref="issueTimeRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="发卡人">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.issueUserUidList" placeholder="请选择" filterable multiple collapse-tags clearable>
            <el-option v-for="item in issueUserList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="发卡企业">
          <enterprise-index ref="crptRef" :innerWidth="240" :ifCanSelectAll="true" :ifStrictly="true" placeholder="请选择" clearable></enterprise-index>
        </el-form-item>
        <el-form-item label="有效日期">
          <ms-date-range ref="validDateRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date" :limitDateNow="false"></ms-date-range>
        </el-form-item>
        <el-form-item label="打印状态">
          <el-checkbox-group v-model="searchObj.printList">
            <el-checkbox class="ms-checkbox" :label="true">已打印</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">未打印</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="余额情况">
          <el-checkbox-group v-model="searchObj.remainAmountList">
            <el-checkbox class="ms-checkbox" :label="true">有余额</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">无余额</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'SearchParametersIndex',
  components: {},
  props: [],
  data() {
    return {
      api: this.$store.state.api,
      searchObj: {
        cardNoStart: '',
        cardNoEnd: '',
        cardTypeList: [],
        cardStateList: [1, 2],
        cardAmount: '',
        productTimeStart: '',
        productTimeEnd: '',
        issueTimeStart: '',
        issueTimeEnd: '',
        issueUserUidList: [],
        crptIdList: [],
        validDateStart: '',
        validDateEnd: '',
        printList: [],
        ifPrint: '',
        remainAmountList: [],
        ifHasRemainAmount: ''
      },
      cardTypeOptions: CodeEnum.PECARD_TYPE_LIST,
      cardStateOptions: CodeEnum.PECARD_STATE_LIST,
      issueUserList: []
    }
  },
  computed: {},
  watch: {},
  created() {
    this.getIssueUserList()
  },
  mounted() {},
  methods: {
    // 获取发卡人列表
    getIssueUserList() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: 'c11579947329cb18' }, true, true, res => {
        this.issueUserList = res.userInfoList
      })
    },
    // 检索事件
    gotoSearch() {
      this.$emit('eventSearch')
    },
    // 父组件调用
    getSearchData() {
      const { cardNoStart, cardNoEnd, cardTypeList, cardStateList, cardAmount, issueUserUidList, printList, remainAmountList } = this.searchObj
      let searchData = {}
      if ((cardNoStart && !cardNoEnd) || (!cardNoStart && cardNoEnd)) {
        searchData = { cardNoStart, cardNoEnd }
      } else {
        searchData = {
          cardNoStart,
          cardNoEnd,
          cardType: cardTypeList?.length === 1 ? cardTypeList[0] : null,
          cardStateList,
          cardAmount,
          productTimeStart: this.$refs.productTimeRef?.getDateStart(),
          productTimeEnd: this.$refs.productTimeRef?.getDateEnd(),
          issueTimeStart: this.$refs.issueTimeRef?.getDateStart(),
          issueTimeEnd: this.$refs.issueTimeRef?.getDateEnd(),
          issueUserUidList,
          crptIdList: (this.$refs.crptRef?.getCheckDataList() || []).map(e => e.rid),
          validDateStart: this.$refs.validDateRef?.getDateStart(),
          validDateEnd: this.$refs.validDateRef?.getDateEnd(),
          ifPrint: printList?.length === 1 ? printList[0] : null,
          ifHasRemainAmount: remainAmountList?.length === 1 ? remainAmountList[0] : null
        }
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
