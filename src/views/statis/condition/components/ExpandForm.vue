<template>
  <div>
    <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" label-width="70px" label-position="right" style="padding:8px 0">
      <el-form-item label="部门" v-if="!queryList.includes('部门')">
        <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
      </el-form-item>
      <!-- 体检类型 -->
      <el-form-item label="体检类型" prop="peTypes" v-if="!queryList.includes('体检类型')">
        <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable @change="selectChange">
          <el-option v-for="item in peTypeArr" :key="item.key" :label="item.value" :value="item.key">
            <span style="float: left">{{ item.value }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <!-- 预约日期 -->
      <el-form-item label-width="70px" label="预约日期" v-if="!queryList.includes('预约日期')">
        <ms-date-range @eventDateChange="eventappoPeDateStart" ref="appoPeDateStart" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
      </el-form-item>
      <!-- 登记日期 -->
      <el-form-item label-width="70px" label="登记日期" v-if="!queryList.includes('登记日期')">
        <ms-date-range @eventDateChange="eventRegisterChange" ref="registerDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
      </el-form-item>
      <!-- 体检日期 -->
      <el-form-item label-width="70px" label="体检日期" v-if="!queryList.includes('体检日期')">
        <ms-date-range @eventDateChange="eventPhysicalChange" ref="physicalDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
      </el-form-item>
      <!-- 主检日期 -->
      <el-form-item label-width="70px" label="主检日期" v-if="!queryList.includes('主检日期')">
        <ms-date-range @eventDateChange="eventJdgdatChange" ref="jdgdatDateRange" :innerWidth="120" placeholderStart="请选择开始时间" placeholderEnd="请选择结束时间" clearable></ms-date-range>
      </el-form-item>
      <!-- 体检科室 -->
      <el-form-item label-width="70px" label="体检科室" prop="deptId" v-if="!queryList.includes('体检科室')">
        <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" filterable clearable multiple>
          <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
        </el-select>
      </el-form-item>
      <!-- 主检医生 -->
      <el-form-item label-width="70px" label="主检医生" v-if="!queryList.includes('主检医生')">
        <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.examDoctorUidList" placeholder="请选择" filterable clearable multiple>
          <el-option v-for="item in userInfoList1" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
        </el-select>
      </el-form-item>
      <!-- 人员姓名 -->
      <el-form-item label="人员姓名" prop="crptId" v-if="!queryList.includes('人员姓名')">
        <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.personNameLike"></el-input>
      </el-form-item>
      <!-- 证件号码 -->
      <el-form-item label="证件号码" prop="" v-if="!queryList.includes('证件号码')">
        <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.idc" @keyup.enter.native="eventSearch"></el-input>
      </el-form-item>
      <!-- 体检套餐 -->
      <el-form-item label="体检套餐" prop="bhkschNames" v-if="!queryList.includes('体检套餐')">
        <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.bhkschNames"></el-input>
      </el-form-item>
      <!-- 体检项目 -->
      <el-form-item label="体检项目" v-if="!queryList.includes('体检项目')">
        <el-tooltip class="item" :content="content" placement="top-start" :disabled="content == ''">
          <RefusalIndex ref="refusalIndex" :innerWidth="256" @eventConfirm="eventRefusalConfirm" placeholder="请输入"></RefusalIndex>
        </el-tooltip>
        <!-- <ms-complex-tjxm :ref="complexRef" @eventConfirmCustom="eventConfirmCustom" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" :innerWidth="256" :needConfirmCustom="true" :clearable="false"></ms-complex-tjxm> -->
      </el-form-item>
      <el-form-item label="接触危害因素" label-width="80px" v-if="!queryList.includes('接触危害因素')">
        <el-input class="ms-input" placeholder="请输入" style="width:246px!important;" clearable v-model="msForm.expoHazards"></el-input>
      </el-form-item>
      <!-- 登记人员 -->
      <el-form-item label-width="70px" label="登记人员" prop="rcdUserUid" v-if="!queryList.includes('登记人员')">
        <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.rcdUserUid" placeholder="请选择" filterable clearable>
          <el-option v-for="item in userInfoList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="人员标签" v-if="!queryList.includes('人员标签')">
        <tag-index ref="registerTagIndex" :innerWidth="256" @eventConfirm="eventTagConfirm" placeholder="请输入"></tag-index>
      </el-form-item>
      <el-form-item label-width="70px" label="在岗状态" v-if="getZgstate && !queryList.includes('在岗状态')">
        <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple placeholder="请选择" clearable style="width:256px!important;">
          <el-option v-for="item in itemList" :key="item.key" :label="item.value" :value="item.key"></el-option>
        </el-select>
      </el-form-item>
      <!-- 性别 -->
      <div>
        <el-form-item label-width="70px" label="性别" v-if="!queryList.includes('性别')">
          <el-checkbox-group v-model="msForm.sexList">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" label="10010001">男</el-checkbox>
            <el-checkbox class="ms-checkbox" label="10010002">女</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <!-- 复检登记 -->
      <el-form-item label-width="70px" label="复检登记" v-if="!queryList.includes('复检登记')">
        <el-checkbox-group v-model="msForm.ifRhkList">
          <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
          <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <!-- 收费方式 -->
      <div>
        <el-form-item label-width="70px" label="收费方式" v-if="!queryList.includes('收费方式')">
          <el-checkbox-group v-model="msForm.settMethodList">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="2">预付费</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="1">后付费</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <!-- 结算状态 -->
      <div>
        <el-form-item label-width="70px" label="结算状态" v-if="!queryList.includes('结算状态')">
          <el-checkbox-group v-model="msForm.settStatsList">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="0">未结算</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">已结算</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="1">部分结算</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>

      <!-- 体检状态 -->
      <div>
        <el-form-item label-width="70px" label="体检状态" v-if="!queryList.includes('体检状态')">
          <el-checkbox-group v-model="msForm.bhkTypeList">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">未体检</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">科室未完成</el-checkbox>
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="3">待主检</el-checkbox>
            <br />
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="4">待审核</el-checkbox>
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="5">未打印</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="6">已打印</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <!-- 复检类型 -->
      <div>
        <el-form-item label-width="70px" label="复检类型" v-if="!queryList.includes('复检类型')">
          <el-checkbox-group v-model="msForm.rhkTypeList">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">期间复查</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">最终复查</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="70px" label="发布状态" v-if="!queryList.includes('发布状态')">
          <el-checkbox-group v-model="msForm.ifPublish">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">已发布</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">未发布</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="140px" label="体检结果是否包含阳性" v-if="!queryList.includes('体检结果是否包含阳性')">
          <el-checkbox-group v-model="msForm.ifQualified">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="105px" label="流转单是否打印" v-if="!queryList.includes('流转单是否打印')">
          <el-checkbox-group v-model="msForm.ifPrintOrder">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="70px" label="是否延期" v-if="!queryList.includes('是否延期')">
          <el-checkbox-group v-model="msForm.ifDelayBhk">
            <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: '',
  components: {},
  props: {
    queryList: {
      type: Array,
      default: () => {
        return []
      }
    },
    peTypeArr: {
      type: Array,
      default: () => {
        return []
      }
    },
    peTypeList: {
      type: Array,
      default: () => {
        return []
      }
    },
    userInfoList1: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      content: '',
      msForm: {
        peTypeList: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        jdgdatStart: '',
        jdgdatEnd: '',
        deptIdList: [],
        personNameLike: '',
        idc: '',
        bhkschNames: '',
        rcdUserUid: '',
        ifRhkList: [],
        settMethodList: [],
        settStatsList: [],
        bhkTypeList: [],
        rhkTypeList: [],
        ifQualified: [],
        workStateCodeList: [],
        sexList: [],
        appoPeDateStart: '',
        appoPeDateEnd: '',
        expoHazards: '',
        ifPublish: [],
        examDoctorUidList: [],
        labelList: [],
        bhkitmIdList: [],
        orgName: '',
        ifPrintOrder: [],
        ifDelayBhk: []
      }
    }
  },
  computed: {
    getZgstate() {
      return _.some([3, 4], item => _.includes(this.msForm.peTypeList, item)) || _.some([3, 4], item => _.includes(this.peTypeList, item))
    }
  },
  watch: {
    peTypeList(list) {
      if (_.some([3, 4], item => _.includes(list, item))) {
        this.itemList = Tools.filterWrkstaListbj(list)
        this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.itemList, ['key', m]) > -1)
      } else {
        this.msForm.workStateCodeList = []
      }
    }
  },
  methods: {
    reset() {
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
      this.$refs.registerDateRange && this.$refs.registerDateRange.setDate('', '')
      this.$refs.appoPeDateStart && this.$refs.appoPeDateStart.setDate('', '')
      this.$refs.physicalDateRange && this.$refs.physicalDateRange.setDate('', '')
      this.$refs.jdgdatDateRange && this.$refs.jdgdatDateRange.setDate('', '')
      this.$refs.refusalIndex && this.$refs.refusalIndex.setClear()
    },
    eventSearch() {
      this.$parent.eventSearch()
    },
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
    },
    selectChange() {
      if (_.some([3, 4], item => _.includes(this.msForm.peTypeList, item))) {
        this.changePeType()
        this.$emit('resetWorkState', this.msForm.peTypeList)
      } else {
        this.msForm.workStateCodeList = []
        this.$emit('resetWorkState', this.msForm.peTypeList)
      }
    },
    changePeType() {
      this.itemList = Tools.filterWrkstaListbj(this.msForm.peTypeList)
      this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.itemList, ['key', m]) > -1)
    },
    // 登记日期选择
    eventRegisterChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateRange.getDateEnd()
    },
    // 预约日期选择
    eventappoPeDateStart() {
      this.msForm.appoPeDateStart = this.$refs.appoPeDateStart.getDateStart()
      this.msForm.appoPeDateEnd = this.$refs.appoPeDateStart.getDateEnd()
    },
    // 体检日期选择
    eventPhysicalChange() {
      this.msForm.peDateStart = this.$refs.physicalDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.physicalDateRange.getDateEnd()
    },
    // 主检日期选择
    eventJdgdatChange() {
      this.msForm.jdgdatStart = this.$refs.jdgdatDateRange.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.jdgdatDateRange.getDateEnd()
    },
    eventRefusalConfirm() {
      this.msForm.bhkitmIdList = this.$refs.refusalIndex.getCheckDataList().map(it => it.rid)
      this.content = _.map(this.$refs.refusalIndex.getCheckDataList(), 'bhkitmName').join('、')
    },
    // 人员标签选择
    eventTagConfirm() {
      const labelList = this.$refs.registerTagIndex && this.$refs.registerTagIndex.getCheckDataList()
      this.msForm.labelList = labelList.map(e => e.labelCode)
    }
  }
}
</script>

<style lang="less" scoped></style>
