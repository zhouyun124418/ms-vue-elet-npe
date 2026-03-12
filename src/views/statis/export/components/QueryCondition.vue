<template>
  <div class="condition-box">
    <ms-scrollbar-y style="height:100%">
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" label-width="70px" label-position="right" style="padding:8px 0">
        <!-- 组织机构 -->
        <div>
          <el-form-item label="组织机构" prop="insUnitUid">
            <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
              <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
            </el-select>
          </el-form-item>
          <!-- 体检科室 -->
          <el-form-item label-width="70px" label="体检科室" prop="deptId">
            <el-select style="width:256px!important;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptIdList" placeholder="请选择" filterable clearable multiple>
              <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
            </el-select>
          </el-form-item>
        </div>
        <div>
          <!-- 企业名称 -->
          <el-form-item label="用人单位" prop="crptId">
            <!-- <unit-index :innerWidth="256" ref="unitindex" @eventCrptChange="eventCrptChange" placeholder="请选择" clearable></unit-index> -->
            <enterprise-index :innerWidth="256" ref="enterpriseRef" @eventConfirm="eventCrptChange" placeholder="请选择" clearable></enterprise-index>
          </el-form-item>
          <!-- 体检类型 -->
          <el-form-item label="体检类型" prop="peTypes">
            <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable @change="peTypeHandChange">
              <el-option v-for="item in peTypeArr" :key="item.key" :label="item.value" :value="item.key">
                <span style="float: left">{{ item.value }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <!-- 在岗状态 -->
          <el-form-item label-width="70px" label="在岗状态" v-if="getZgstate">
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple placeholder="请选择" clearable style="width:200px!important;" collapse-tags>
              <el-option v-for="item in workStateList" :key="item.key" :label="item.value" :value="item.key"></el-option>
            </el-select>
          </el-form-item>
        </div>
        <!-- 体检编号 -->
        <div>
          <el-form-item label-width="70px" label="体检编号">
            <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable></el-input>
            <div class="ms-date-range-line"></div>
            <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable></el-input>
          </el-form-item>
          <el-form-item label="体检套餐" prop="bhkschIdList">
            <!-- <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.bhkschIdList"></el-input> -->
            <cascaderPlanIndex ref="planRef" v-model="msForm.bhkschIdList" :ginsengInfo="ginsengInfo"></cascaderPlanIndex>
          </el-form-item>
        </div>
        <!-- 复检登记 -->
        <div>
          <el-form-item label-width="70px" label="体检状态">
            <el-select class="ms-select" style="width:256px!important;" multiple popper-class="ms-select-popper" v-model="msForm.comStatusList" placeholder="请选择" clearable>
              <el-option label="未开始" :value="1"></el-option>
              <el-option label="未完成" :value="2"></el-option>
              <el-option label="已完成" :value="3"></el-option>
            </el-select>
          </el-form-item>
          <!-- 用工单位 -->
          <el-form-item label="用工单位" prop="crptId" v-if="msForm.peTypeList.includes(codeEnum.PE_PROFESSIONAL.key) || msForm.peTypeList.includes(codeEnum.PE_RADIATION.key)">
            <enterprise-index :innerWidth="256" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" clearable></enterprise-index>
          </el-form-item>
          <el-form-item label-width="70px" label="复检登记">
            <el-checkbox-group v-model="msForm.ifRhk">
              <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="140px" label="体检结果是否包含阳性">
            <el-checkbox-group v-model="msForm.ifQualified">
              <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">是</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div>
        <!-- 结算状态 -->
        <div>
          <el-form-item label-width="70px" label="结算状态">
            <el-checkbox-group v-model="msForm.settStatsList">
              <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="0">未结算</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="2">已结算</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="1">部分结算</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div>
        <!-- 主检状态 -->
        <!-- <div>
          <el-form-item label-width="70px" label="主检状态">
            <el-checkbox-group v-model="msForm.ifDgn">
              <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="true">已主检</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="false">未主检</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div> -->
        <custom-filter-index ref="customFilterIndex"></custom-filter-index>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CustomFilterIndex from './CustomFilterIndex.vue'
import Tools from '@/assets/js/tools.js'
export default {
  name: '',
  components: { CustomFilterIndex },
  props: ['unitList', 'deptList', 'peTypeArr'],
  data() {
    return {
      codeEnum: CodeEnum,
      msForm: {
        insUnitUid: '',
        crptId: '',
        deptIdList: [],
        peTypeList: [],
        workCrptIds: [],
        perCrptIds: [],
        bhkCodeStart: '',
        bhkCodeEnd: '',
        bhkschIdList: [],
        ifRhk: [],
        settStatsList: [],
        ifDgn: [],
        queryBhkitmList: [],
        bhkschIdListArr: [],
        ifQualified: [],
        comStatusList: [],
        workStateCodeList: []
      },
      ginsengInfo: {
        peType: null, //体检类型
        crptId: '', //企业id
        ifShowDisable: true
      },
      workStateList: []
    }
  },
  computed: {
    getZgstate() {
      return _.some([3, 4], item => _.includes(this.msForm.peTypeList, item))
    }
  },
  watch: {
    'msForm.peTypeList'(newVal) {
      this.ginsengInfo.peType = newVal.join(',')
      this.setGinsengInfo()
      this.peTypeChange()
    },
    // 'msForm.crptId'(newVal) {
    //   this.ginsengInfo.crptId = newVal
    //   this.setGinsengInfo()
    // },
    'msForm.perCrptIds'(newVal) {
      this.ginsengInfo.crptId = newVal.length > 0 ? newVal.join(',') : ''
      this.setGinsengInfo()
    },
    'msForm.queryBhkitmList'(newVal) {
      this.$nextTick(() => {
        this.$refs.customFilterIndex.setDataList(newVal)
      })
    },
    'msForm.bhkschIdListArr'(newVal) {
      this.$nextTick(() => {
        this.$refs.planRef.packageRids = newVal
      })
    }
  },
  methods: {
    peTypeChange() {
      if (!this.msForm.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !this.msForm.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        this.msForm.workCrptIds = []
        this.$nextTick(() => {
          this.$refs.workCrptIdRef && this.$refs.workCrptIdRef.setClear()
        })
      }
      this.workStateList = Tools.filterWrkstaListbj(this.msForm.peTypeList)
      this.msForm.workStateCodeList = _.filter(this.msForm.workStateCodeList, m => _.findIndex(this.workStateListEE, ['key', m]) > -1)
    },
    peTypeHandChange() {
      this.peTypeChange()
      this.$emit('clearProject')
    },
    //用工改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIds = list.map(it => it.rid)
    },
    initCrptId() {
      // this.$refs.unitindex && this.$refs.unitindex.setEchoCrptId(this.msForm.crptId || null)
      this.$refs.enterpriseRef && this.$refs.enterpriseRef.setEchoCheckDataCodeList(this.msForm.perCrptIds || null)
    },
    initWorkCrptId() {
      // this.$refs.unitindex && this.$refs.unitindex.setEchoCrptId(this.msForm.crptId || null)
      this.$refs.workCrptIdRef && this.$refs.workCrptIdRef.setEchoCheckDataCodeList(this.msForm.workCrptIds || null)
    },
    //企业改变
    eventCrptChange() {
      // const crpt = this.$refs.unitindex.getCrpt()
      // this.msForm.crptId = crpt?.rid || ''
      const list = this.$refs.enterpriseRef.getCheckDataList() || []
      this.msForm.perCrptIds = list.map(it => it.rid)
      this.$emit('clearProject')
    },
    setGinsengInfo() {
      this.$emit('setGinsengInfo', {
        peTypeListStr: this.msForm.peTypeList.length > 0 ? this.msForm.peTypeList.join(',') : '',
        crptId: this.ginsengInfo.crptId
      })
    },
    setSetting() {
      this.$refs.customFilterIndex.msForm.dataList = this.msForm?.queryBhkitmList || []
    },
    setInitForm() {
      this.msForm = this.$options.data().msForm
    },
    getQueryForm() {
      return {
        ...this.msForm,
        queryBhkitmList: this.$refs.customFilterIndex.getFilterData(),
        bhkschIdListArr: this.$refs.planRef.packageRids
      }
    }
  }
}
</script>

<style lang="less" scoped>
.condition-box {
  // display: flex;
  // flex-direction: column;
  width: 100%;
  height: 100%;
}
</style>
