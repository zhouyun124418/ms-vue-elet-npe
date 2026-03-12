<template>
  <div class="search-parameters-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="search-parameters-index-form ms-form" ref="msForm" :model="searchObj" label-width="66px" label-position="right">
        <el-form-item label="卡号">
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:112px !important;" class="ms-input" v-model.trim="searchObj.cardNoEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label="票据号">
          <el-input class="ms-input" v-model.trim="searchObj.searchNo" :maxlength="50" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label="发卡日期">
          <ms-date-range ref="chgTimeRef" :innerWidth="112" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="date"></ms-date-range>
        </el-form-item>
        <el-form-item label="缴费抬头">
          <el-input class="ms-input" v-model.trim="searchObj.payUnitLike" :maxlength="50" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label="发卡人">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.chgPerUidList" placeholder="请选择" filterable multiple collapse-tags clearable>
            <el-option v-for="item in issueUserList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
export default {
  name: 'SearchParametersIndex2',
  components: {},
  props: [],
  data() {
    return {
      api: this.$store.state.api,
      searchObj: {
        cardNoStart: '',
        cardNoEnd: '',
        searchNo: '',
        chgTimeStart: '',
        chgTimeEnd: '',
        payUnitLike: '',
        chgPerUidList: []
      },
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
      const { cardNoStart, cardNoEnd, searchNo, payUnitLike, chgPerUidList } = this.searchObj
      const searchData = {
        cardNoStart,
        cardNoEnd,
        searchNo,
        chgTimeStart: this.$refs.chgTimeRef?.getDateStart(),
        chgTimeEnd: this.$refs.chgTimeRef?.getDateEnd(),
        payUnitLike,
        chgPerUidList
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
