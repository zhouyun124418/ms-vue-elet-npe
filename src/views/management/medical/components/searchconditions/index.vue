<template>
  <div class="medical-searchconditions-index">
    <ms-scrollbar-y style="height:100%">
      <el-form class="medical-searchconditions-index-form ms-form" ref="msForm" :model="searchObj" label-position="right">
        <el-form-item label-width="52px" label="体检类型">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.peTypes" @change="selectChange" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in selectTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="用人单位">
          <export-company-index :innerWidth="252" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="52px" label="用工单位">
          <export-company-index :innerWidth="252" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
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
          <!-- <cascaderPlanIndex ref="planRef" v-model="searchObj.bhkschIdList" :ginsengInfo="ginsengInfo"></cascaderPlanIndex> -->
          <HealthPackageChooseIndex :innerWidth="252" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="52px" label="在岗状态" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 || searchObj.peTypes.indexOf(codeEnum.PE_RADIATION.key) > -1)">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="searchObj.workState" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in selectWorkState" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="52px" label="体检编号">
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeStart" placeholder="请输入内容" clearable @keyup.enter.native="gotoSearch"></el-input>
          <div class="middleline"></div>
          <el-input style="width:118px !important;" class="ms-input" v-model.trim="searchObj.bhkCodeEnd" placeholder="请输入内容" clearable @keyup.enter.native="gotoSearch"></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="登记日期">
          <ms-date-range ref="rcdDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期" type="datetime"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="体检日期">
          <ms-date-range ref="peDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="打印日期" v-if="searchObj.ifPrint == 'true'">
          <ms-date-range ref="printDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="52px" label="主检日期">
          <ms-date-range ref="dgnDateRef" :innerWidth="118" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>

        <el-form-item label-width="52px" label="年龄范围">
          <el-input style="width:118px !important;" class="ms-input" @input="$msValidate.positiveInteger($data['searchObj'], 'ageStart')" v-model.trim="searchObj.ageStart" placeholder="请输入内容" clearable></el-input>
          <div class="middleline"></div>
          <el-input style="width:118px !important;" class="ms-input" @input="$msValidate.positiveInteger($data['searchObj'], 'ageEnd')" v-model.trim="searchObj.ageEnd" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="备注">
          <el-input class="ms-input" style="width:252px !important;" v-model="searchObj.rmk" maxlength="50" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="52px" label="打印状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifPrint">
            <el-radio class="ms-radio" label="">全部</el-radio>
            <el-radio class="ms-radio" label="false">未打印</el-radio>
            <el-radio class="ms-radio" label="true">已打印</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="52px" label="导出状态">
          <el-radio-group class="ms-radio-group" v-model="searchObj.ifExport">
            <el-radio class="ms-radio" label="">全部</el-radio>
            <el-radio class="ms-radio" label="false">未导出</el-radio>
            <el-radio class="ms-radio" label="true">已导出</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="52px" label="是否复检">
          <el-checkbox-group v-model="searchObj.ifRecheck" style="margin-left:20px">
            <el-checkbox class="ms-checkbox" :label="true">是</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false" style="margin-left:23px !important">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label-width="52px" label="复检类型" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 || searchObj.peTypes.indexOf(codeEnum.PE_RADIATION.key) > -1)">
          <el-checkbox-group v-model="searchObj.rhkType" style="margin-left:20px">
            <el-checkbox class="ms-checkbox" :label="1">期间复查</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2" style="margin-left:23px !important">最终复查</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <!-- 从业招工体检查询条件  -->
        <el-form-item label-width="83px" label="从业/招工结论" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(codeEnum.PE_EMPLOYED.key) > -1 || searchObj.peTypes.indexOf(codeEnum.PE_HIRE.key) > -1)">
          <el-checkbox-group v-model="searchObj.jobMhkadvType" style="margin-left:20px">
            <el-checkbox class="ms-checkbox" :label="1">合格</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">不合格</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="3">复检</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label-width="83px" label="职业/放射结论" v-if="searchObj.peTypes && (searchObj.peTypes.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 || searchObj.peTypes.indexOf(codeEnum.PE_RADIATION.key) > -1)">
          <el-select style="width:220px !important" class="ms-select" popper-class="ms-select-popper" v-model="searchObj.workMhkadvType" placeholder="请选择" multiple collapse-tags clearable>
            <el-option v-for="item in conclusionList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="gotoSearch">检索</el-button>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import tools from '@/assets/js/tools.js'
import UnitIndex from '../../../../../components/system/unit/Index'
import HealthPackageChooseIndex from '@/components/system/healthPackageChoose/Index'
export default {
  name: 'MedicalSearchconditionsIndex',
  components: { UnitIndex, HealthPackageChooseIndex },
  props: ['selectTypeList'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      searchObj: {
        peTypes: [],
        // crptId: '',
        perCrptIds: '', //用人单位
        orgName: '',
        personName: '',
        idc: '',
        bhkschIdList: [],
        workState: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        ifPrint: 'false',
        ifExport: '',
        ifRecheck: [true, false],
        rhkType: [],
        ifQualified: null,
        jobMhkadvType: [],
        ageStart: '',
        ageEnd: '',
        // workCrptId: '',
        workCrptIds: '', //用工单位
        workMhkadvType: [],
        rmk: ''
      },
      ginsengInfo: {
        peType: '',
        crptId: '',
        workState: ''
      },
      selectWorkState: [],
      selectArr: [],
      conclusionList: [],
      crptIdList: []
    }
  },
  computed: {},
  created() {},
  watch: {
    'searchObj.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal
    },
    'searchObj.peTypes': {
      handler(list) {
        if (list.length == 0) {
          this.conclusionList = []
        } else {
          let arr = []
          if (list.indexOf(this.codeEnum.PE_PROFESSIONAL.key) !== -1) {
            arr = [...arr, ...tools.basiceConclusionList.filter(e => !e.ifRadiate)]
          }
          if (list.indexOf(this.codeEnum.PE_RADIATION.key) !== -1) {
            arr = [...arr, ...tools.basiceConclusionList.filter(e => e.ifRadiate)]
          }
          this.conclusionList = [...arr]
        }
      },
      deep: true
    }
  },
  mounted() {
    this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(new Date(Date.now()).setHours(0, 0, 0), 'YYYY-MM-DD HH:mm'), this.$msSystem.formatDate(new Date(Date.now()).setHours(23, 59, 59), 'YYYY-MM-DD HH:mm'))
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.searchObj.bhkschIdList = checkData.map(i => i.rid)
    },
    //用人单位改变
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList() || []
      this.searchObj.perCrptIds = list.map(it => it.rid).join(',')
      this.mergeCompany()
    },
    //用工单位改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.searchObj.workCrptIds = list.map(it => it.rid).join(',')
      this.mergeCompany()
    },
    mergeCompany() {
      let perCrptIdList = []
      let workCrptIdList = []
      if (this.searchObj.perCrptIds) {
        perCrptIdList = this.searchObj.perCrptIds.split(',')
      }
      if (this.searchObj.workCrptIds) {
        workCrptIdList = this.searchObj.workCrptIds.split(',')
      }
      this.crptIdList = perCrptIdList.concat(workCrptIdList)
    },
    // 选中的体检类型，判断在岗状态的下拉列表
    selectChange(val) {
      this.selectArr = val
      this.selectWorkState = tools.filterWrkstaListbj(val)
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
    organChange() {
      this.searchObj.orgName = this.$refs.organSelect.getInput()
    },
    // 检索事件
    gotoSearch() {
      this.$emit('eventSearch', this.selectArr)
    },
    // 父组件调用
    getSearchData() {
      const { peTypes, workCrptIds, perCrptIds, orgName, personName, idc, bhkschIdList, workState, bhkCodeStart, bhkCodeEnd, ifPrint, ifExport, ifRecheck, rhkType, ageStart, ageEnd, jobMhkadvType, workMhkadvType, rmk } = this.searchObj
      const searchData = {
        peTypes: peTypes && peTypes.length > 0 ? peTypes.join(',') : '',
        perCrptIds,
        deptNameLike: orgName,
        personName,
        idc,
        workCrptIds,
        bhkschIds: bhkschIdList.length > 0 ? bhkschIdList.join(',') : '',
        workStateCodes: _.some([3, 4], item => _.includes(peTypes, item)) ? (workState.length > 0 ? workState.join(',') : '') : '',
        bhkCodeStart,
        bhkCodeEnd,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart() ? this.$refs['rcdDateRef'].getDateStart() : '',
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd() ? this.$refs['rcdDateRef'].getDateEnd() : '',
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart() ? this.$refs['peDateRef'].getDateStart() : '',
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd() ? this.$refs['peDateRef'].getDateEnd() : '',
        printDateStart: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateStart() ? this.$refs['printDateRef'].getDateStart() : '',
        printDateEnd: this.$refs['printDateRef'] && this.$refs['printDateRef'].getDateEnd() ? this.$refs['printDateRef'].getDateEnd() : '',
        dgnDateStart: this.$refs['dgnDateRef'] && this.$refs['dgnDateRef'].getDateStart() ? this.$refs['dgnDateRef'].getDateStart() : '',
        dgnDateEnd: this.$refs['dgnDateRef'] && this.$refs['dgnDateRef'].getDateEnd() ? this.$refs['dgnDateRef'].getDateEnd() : '',
        ifPrint,
        ifExport,
        ifRecheck: ifRecheck.length > 1 ? '' : ifRecheck[0],
        rhkType: peTypes.indexOf(this.codeEnum.PE_PROFESSIONAL.key) > -1 || peTypes.indexOf(this.codeEnum.PE_RADIATION.key) > -1 ? rhkType.join(',') : '',
        ageStart,
        ageEnd,
        jobMhkadvType: peTypes.indexOf(this.codeEnum.PE_EMPLOYED.key) > -1 || peTypes.indexOf(this.codeEnum.PE_HIRE.key) > -1 ? jobMhkadvType.join(',') : '',
        workMhkadvType: peTypes.indexOf(this.codeEnum.PE_PROFESSIONAL.key) > -1 || peTypes.indexOf(this.codeEnum.PE_RADIATION.key) > -1 ? workMhkadvType.join(',') : '',
        rmk
      }

      // 增加从业招工体检是否合格参数(jobMhkadvType -> 1 合格, 2 不合格,12同时和未选择不传字段)
      // if (peTypes.indexOf(this.codeEnum.PE_EMPLOYED.key) > -1 || peTypes.indexOf(this.codeEnum.PE_HIRE.key) > -1) {
      //   if (this.searchObj.jobMhkadvType.length == 1 && this.searchObj.jobMhkadvType[0] == 1) {
      //     searchData.ifQualified = true
      //   } else if (this.searchObj.jobMhkadvType.length == 1 && this.searchObj.jobMhkadvType[0] == 2) {
      //     searchData.ifQualified = false
      //   }
      // }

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
