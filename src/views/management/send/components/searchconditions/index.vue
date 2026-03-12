<template>
  <div class="notice-searchconditions-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="notice-searchconditions-index-form ms-form" ref="msForm" :model="searchObj" label-position="right">
        <el-form-item label-width="52px" label="体检类型">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.peTypes" @change="selectChange" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in selectTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="企业名称">
          <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="52px" label="部门">
          <organ-index ref="organSelect" :innerWidth="252" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
        </el-form-item>
        <el-form-item label-width="52px" label="人员姓名">
          <el-input class="ms-input" style="width:252px !important;" v-model="searchObj.personName" maxlength="50" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="证件号码">
          <el-input class="ms-input" style="width:252px !important;" v-model="searchObj.idc" maxlength="50" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="体检套餐">
          <!-- <select-medical-plan-index ref="planRef" :innerWidth="252" v-model="searchObj.bhkschIdList" placeholder="请选择" :ginsengInfo="ginsengInfo"></select-medical-plan-index> -->
          <HealthPackageChooseIndex :innerWidth="252" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="52px" label="在岗状态" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(3) > -1 || searchObj.peTypes.indexOf(4) > -1)">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.workState" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in selectWorkState" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="发放模式" v-if="searchObj.ifGrant == '' || searchObj.ifGrant == 'true'">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.grantModes" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in grantModesList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="体检编号">
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="打印日期">
          <ms-date-range ref="printDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="发放日期" v-if="searchObj.ifGrant == '' || searchObj.ifGrant == 'true'">
          <ms-date-range ref="grantDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="发放状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifGrant">
            <!-- <el-radio class="ms-radio" label="">全部</el-radio> -->
            <el-radio class="ms-radio" label="false">未发放</el-radio>
            <el-radio class="ms-radio" label="true">已发放</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch()">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
export default {
  name: 'NoticeSearchconditionsIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      searchObj: {
        peTypes: [],
        // crptId: '',
        perCrptIds: '',
        orgName: '',
        personName: '',
        idc: '',
        bhkschIdList: [],
        workState: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        grantModes: [],
        ifGrant: 'false'
      },
      selectTypeList: [],
      ginsengInfo: {
        peType: '',
        crptId: '',
        workState: ''
      },
      grantModesList: [
        { key: '1', value: '邮寄' },
        { key: '2', value: '领取' }
      ],
      selectWorkState: [],
      crptIdList: []
    }
  },
  created() {},
  mounted() {
    tools.peTypeList(this, data => {
      this.selectTypeList = data
    })
  },
  watch: {
    'searchObj.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal
    }
  },
  computed: {},
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.searchObj.bhkschIdList = checkData.map(i => i.rid)
    },
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        const ridsStr = rids.join(',')
        this.searchObj.perCrptIds = ridsStr
        this.$refs['organSelect'].setCrptId(ridsStr)
        this.crptIdList = rids
      } else {
        this.searchObj.perCrptIds = ''
        this.$refs['organSelect'].setCrptId(null)
        this.crptIdList = []
      }
    },
    // 检索
    gotoSearch() {
      this.$emit('eventSearch')
    },
    // 选中的体检类型，判断在岗状态的下拉列表
    selectChange(val) {
      if (val.indexOf(3) > -1 && val.indexOf(4) > -1) {
        this.selectWorkState = tools.workStateList.filter(e => e.key == '1001' || e.key == '1002' || e.key == '1005')
      } else if (val.indexOf(3) > -1 && val.indexOf(4) == -1) {
        this.selectWorkState = tools.workStateList.filter(e => e.key == '1001' || e.key == '1002' || e.key == '1005' || e.key == '1009' || e.key == '1008')
      } else if (val.indexOf(3) == -1 && val.indexOf(4) > -1) {
        this.selectWorkState = tools.workStateList.filter(e => e.key == '1001' || e.key == '1002' || e.key == '1005' || e.key == '1010' || e.key == '1011')
      }
    },
    // 企业
    getOrganData() {
      this.searchObj.crptId = this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid ? this.$refs['batchUnitIndex'].getCrpt().rid : ''
      // 设置部门
      this.$refs['organSelect'].setCrptId(this.searchObj.crptId || null)
    },
    // 部门
    organChange() {
      this.searchObj.orgName = this.$refs.organSelect.getInput()
    },
    // 父组件调用
    getSearchData() {
      const { peTypes, perCrptIds, orgName, personName, idc, bhkschIdList, workState, bhkCodeStart, bhkCodeEnd, grantModes, ifGrant } = this.searchObj
      const searchData = {
        peTypes: peTypes && peTypes.length > 0 ? peTypes.join(',') : '',
        perCrptIds: perCrptIds ? perCrptIds : '',
        deptNameLike: orgName,
        personName,
        idc,
        bhkschIds: bhkschIdList.length > 0 ? bhkschIdList.join(',') : '',
        workStateCodes: workState.length > 0 ? workState.join(',') : '',
        bhkCodeStart,
        bhkCodeEnd,
        printDateStart: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateStart() ? this.$refs['printDateRef'].getDateStart() : '',
        printDateEnd: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateEnd() ? this.$refs['printDateRef'].getDateEnd() : '',
        receiveDateStart: this.$refs['grantDateRef'] && this.$refs['grantDateRef'].getDateStart() ? this.$refs['grantDateRef'].getDateStart() : '',
        receiveDateEnd: this.$refs['grantDateRef'] && this.$refs['grantDateRef'].getDateEnd() ? this.$refs['grantDateRef'].getDateEnd() : '',
        grantModes: grantModes && grantModes.length > 0 ? grantModes.join(',') : '',
        ifGrant
      }
      this.searchbox = {}
      for (const key in searchData) {
        if (searchData[key] !== '') {
          this.searchbox[key] = searchData[key]
        }
      }
      return this.searchbox
    }
  }
}
</script>
<style lang="less" scoped>
.notice-searchconditions-index {
  height: calc(100% - 170px) !important;
  // overflow-y: auto;
  &-form {
    padding: 10px 18px 0 !important;
    .ms-select {
      width: 252px !important;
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
    /deep/.el-select.ms-select.select-medical-plan-select {
      width: 252px !important;
    }
  }
}
</style>

<style lang="less"></style>
