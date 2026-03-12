<template>
  <div class="medical-searchconditions-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="medical-searchconditions-index-form ms-form" ref="msForm" :model="searchObj" label-position="right">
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
          <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="52px" label="在岗状态" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 || searchObj.peTypes.indexOf(codeEnum.PE_RADIATION.key) > -1)">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.workState" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in selectWorkState" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="体检编号">
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="发布状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifPublish">
            <el-radio class="ms-radio" label="">全部</el-radio>
            <el-radio class="ms-radio" label="false">未发布</el-radio>
            <el-radio class="ms-radio" label="true">已发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="52px" label="是否复检">
          <el-checkbox-group v-model="searchObj.ifRecheck" style="margin-left:20px">
            <el-checkbox class="ms-checkbox" :label="true">是</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false" style="margin-left:23px !important">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label-width="52px" label="发布渠道">
          <el-checkbox-group v-model="searchObj.channelTypes" style="margin-left:20px">
            <el-checkbox class="ms-checkbox" :label="1">小程序</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">企业信息管理系统</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import tools from '@/assets/js/tools.js'
// import UnitIndex from '@/components/system/unit/Index'
export default {
  name: 'MedicalSearchconditionsIndex',
  // components: { UnitIndex },
  props: ['selectTypeList'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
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
        ifPublish: 'false',
        ifRecheck: [true, false],
        channelTypes: []
      },
      ginsengInfo: {
        peType: '',
        crptId: '',
        workState: ''
      },
      selectWorkState: [],
      selectArr: [],
      crptIdList: []
    }
  },
  computed: {},
  created() {},
  watch: {
    'searchObj.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal
    }
  },
  mounted() {
    // this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
  },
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
    // 选中的体检类型，判断在岗状态的下拉列表
    selectChange(val) {
      this.selectArr = val
      this.selectWorkState = tools.filterWrkstaList(val)
      const newWorkState = []
      // 过滤在岗状态
      if (this.selectWorkState.length && this.searchObj.workState.length) {
        this.searchObj.workState.forEach(e => {
          const index = this.selectWorkState.findIndex(e1 => e1.key === e)
          if (index !== -1) {
            newWorkState.push(e)
          }
        })
        this.searchObj.workState = newWorkState
      }
    },
    getOrganData() {
      this.searchObj.crptId = this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid ? this.$refs['batchUnitIndex'].getCrpt().rid : ''
      if (this.searchObj.crptId) {
        this.$refs['organSelect'].setCrptId(this.searchObj.crptId)
      }
    },
    organChange() {
      this.searchObj.orgName = this.$refs.organSelect.getInput()
    },
    // 检索事件
    gotoSearch() {
      this.$emit('eventSearch', this.selectArr)
    },
    // 父组件调用
    getSearchData() {
      const { peTypes, perCrptIds, orgName, personName, idc, bhkschIdList, workState, bhkCodeStart, bhkCodeEnd, ifPublish, ifRecheck, channelTypes } = this.searchObj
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
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart() ? this.$refs['rcdDateRef'].getDateStart() : '',
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd() ? this.$refs['rcdDateRef'].getDateEnd() : '',
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart() ? this.$refs['peDateRef'].getDateStart() : '',
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd() ? this.$refs['peDateRef'].getDateEnd() : '',
        ifPublish,
        ifRecheck: ifRecheck.length > 1 ? '' : ifRecheck[0],
        channelTypes: channelTypes.length ? channelTypes.join(',') : ''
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
.medical-searchconditions-index {
  flex: 1;
  height: 0;
  &-form {
    padding: 10px 18px !important;
    .ms-select {
      width: 252px !important;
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
