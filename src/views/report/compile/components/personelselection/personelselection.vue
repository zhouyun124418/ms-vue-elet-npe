<template>
  <!-- 人员选择 -->
  <div class="report-compile-personselection">
    <div class="report-compile-personselection-query">
      <div class="title">
        <ms-subtitle title="查询条件" :innerHeight="34">
          <div class="report-compile-personselection-query-pernum">
            <div class="report-compile-personselection-query-pernum-box">
              初检人数：
              <span class="report-compile-personselection-query-pernum-remark">{{ totalData.bhkNum }}人</span>
            </div>
            <div class="report-compile-personselection-query-pernum-box">
              复检未完成：
              <span class="report-compile-personselection-query-pernum-remark">{{ totalData.noRhkNum }}人</span>
            </div>
            <div class="report-compile-personselection-query-pernum-box">
              复检已完成：
              <span class="report-compile-personselection-query-pernum-remark">{{ totalData.rhkNum }}人</span>
            </div>
          </div>
        </ms-subtitle>
      </div>
      <el-form class="ms-form queryform" ref="msForm" label-position="right" :model="queryForm" :rules="rules" :inline="true">
        <el-form-item label="企业名称" style="width:100%" label-width="60px" prop="crptIds">
          <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="807" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
        </el-form-item>
        <br />
        <el-form-item label="体检类型" label-width="60px">
          <el-radio style="margin-left:5px" v-for="item in peTypeList" :key="item.key" class="ms-radio" v-model="queryForm.peType" :label="item.key" @change="peTypeChange">{{ item.value }}</el-radio>
        </el-form-item>
        <!-- <el-form-item style="margin-left:20px" label="体检编号" label-width="60px">
          <el-input class="ms-input" v-model="queryForm.bhkCode" placeholder="请输入" style="width:160px !important" clearable></el-input>
        </el-form-item> -->
        <el-form-item style="margin-left:20px" label="在岗状态" label-width="60px">
          <el-checkbox-group v-model="queryForm.workStateCodes" style="margin-left:5px">
            <el-checkbox class="ms-checkbox" v-for="item in workStateList" :key="item.key" :label="item.key" :disabled="item.disable">{{ item.value }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <br />
        <el-form-item label="是否已编制总结报告" label-width="120px">
          <el-checkbox-group v-model="queryForm.joinSign">
            <el-checkbox class="ms-checkbox" label="1">是</el-checkbox>
            <el-checkbox class="ms-checkbox" label="0">否</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="部门" label-width="92px">
          <el-input class="ms-input" style="margin-left:5px" v-model="queryForm.deptNameLike" placeholder="请输入部门" clearable></el-input>
        </el-form-item>
        <el-form-item label="体检日期" label-width="79px">
          <ms-date-range style="margin-left:5px" ref="msDateRange" :innerWidth="140" placeholderStart="请选择日期" placeholderEnd="请选择日期" @eventDateChange="eventDateChange"></ms-date-range>
        </el-form-item>
        <el-form-item style="margin-left:10px">
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="fSearch">检索</el-button>
          <el-button class="ms-button ms-button-secondary-28" type="primary" @click="fClear">清空</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="report-compile-personselection-list">
      <report-compile-transfer ref="reportCompileTransfer" />
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import ReportCompileTransfer from '@/views/report/compile/components/personelselection/ReportCompileTransfer'
export default {
  name: 'ReportCompilePersonselection',
  props: {
    rid: {
      type: String,
      default: ''
    }
  },
  components: {
    ReportCompileTransfer
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      queryForm: {
        crptIds: '',
        peType: 3,
        joinSign: [],
        workStateCodes: [],
        deptId: '',
        deptNameLike: '',
        bhkPeDateStart: '',
        bhkPeDateEnd: '',
        bhkCode: ''
      },
      peTypeList: [], //体检类型
      rules: {
        crptIds: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业名称')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      totalData: {
        rhkNum: 0,
        bhkNum: 0,
        noRhkNum: 0
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    workStateList() {
      //获取在岗状态
      Tools.workStateList.forEach(item => {
        this.$set(item, 'disable', false)
        if (this.queryForm.peType === 3) {
          if (item.key <= 1009) {
            this.$set(item, 'disable', false)
          } else {
            this.$set(item, 'disable', true)
          }
        } else {
          if (item.key == 1009 || item.key == 1008) {
            this.$set(item, 'disable', true)
          }
        }
      })
      return Tools.workStateList
    }
  },
  created() {
    this.getPeTypeList()
    this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.allCrptListSuccess)
  },
  methods: {
    peTypeChange() {
      this.queryForm.workStateCodes = []
      this.fSearch()
    },
    // 获取体检类型
    getPeTypeList() {
      Tools.peTypeList(this, data => {
        this.peTypeList = data.filter(item => {
          return item.key === 3 || item.key === 4
        })
      })
    },
    //获取公司列表
    allCrptListSuccess(data) {
      if (data.type !== '00') return
      let crptList = data.crptList.map(e => {
        e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
        return e
      })
      this.$refs.companySelect.setLinearDataList(crptList)
    },
    // 公司选择
    eventCompanyConfirm() {
      let companyArr = this.$refs.companySelect.getCheckDataList()
      let ridArr = companyArr.map(item => {
        return item.rid
      })
      this.queryForm.crptIds = ridArr.length > 0 ? ridArr.join(',') : ''
    },
    // 体检日期选择
    eventDateChange() {
      this.queryForm.bhkPeDateStart = this.$refs.msDateRange.getDateStart() ? this.$refs.msDateRange.getDateStart() : ''
      this.queryForm.bhkPeDateEnd = this.$refs.msDateRange.getDateEnd() ? this.$refs.msDateRange.getDateEnd() : ''
    },
    //查询人员
    fSearch() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          const params = {
            ...this.queryForm,
            workStateCodes: this.queryForm.workStateCodes.length > 0 ? this.queryForm.workStateCodes.join(',') : '',
            rid: this.rid
          }
          params.joinSign = this.queryForm.joinSign.length === 1 ? this.queryForm.joinSign.join(',') : ''
          this.$msSystem.get(this.api + '/npe/getReportPersonList-1', params, true, true, this.getPersonList, this.onError)
        }
      })
    },
    getPersonList(result) {
      this.$store.commit('ROUTER_LOADING', false)
      if (result.type !== '00') return this.$msSystem.message(result.mess, 'error')
      // 初检人数、复检人数、复检已完成人数统计
      this.totalData.bhkNum = result.totalData?.bhkNum || 0
      this.totalData.noRhkNum = result.totalData?.noRhkNum || 0
      this.totalData.rhkNum = result.totalData?.rhkNum || 0

      result.workInfoList.forEach(item => {
        item.checked = false
      })

      if (this.$refs.reportCompileTransfer.rightDataList.length > 0) {
        let arr = this.$refs.reportCompileTransfer.rightDataList
        if (arr[0].peType != this.queryForm.peType) {
          this.$refs.reportCompileTransfer.rightDataList = []
        }
      }
      this.$refs.reportCompileTransfer.leftDataList = []
      this.rightDataList = this.$refs.reportCompileTransfer.rightDataList
      let rightData = this.rightDataList.map(item => item.rid)
      let arr = []
      result.workInfoList.forEach(item => {
        if (!rightData.includes(item.rid)) {
          arr.push(item)
        }
      })
      this.$refs.reportCompileTransfer.leftDataList = arr
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('获取人员列表失败!', 'error')
    },
    // 清空条件
    fClear() {
      this.queryForm = {
        crptIds: '',
        peType: 3,
        joinSign: [],
        workStateCodes: [],
        deptId: '',
        deptNameLike: '',
        bhkPeDateStart: '',
        bhkPeDateEnd: '',
        bhkCode: ''
      }
      this.$refs.msDateRange.setDate('', '')
      this.$refs.companySelect.setClear()
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate(['crptIds'])
      })
    },
    nextStep() {
      let selectPresonList = this.$refs.reportCompileTransfer.rightDataList
      if (selectPresonList.length === 0) {
        this.$msSystem.message('至少选择一位人员!', 'warning')
        return Promise.resolve(false)
      }
      let arr = selectPresonList.map(item => item.perCrptName)
      arr = [...new Set([...arr])]
      return new Promise((resolve, reject) => {
        this.$msSystem.get(
          this.api + '/npe/getOnlyReportVaildMess-1',
          {
            rid: this.$parent.rid ? this.$parent.rid : null,
            peType: this.queryForm.peType,
            accUnitNames: arr.join('@&@')
          },
          true,
          true,
          res => {
            resolve(res)
          }
        )
      })
        .then(res => {
          if (!res.vaildMess) {
            return this.getResult()
          } else {
            return this.confirmInfo(res.vaildMess, this.getResult)
          }
        })
        .catch(() => {})
    },

    async confirmInfo(mess, callback) {
      let str = '<div class="tip-mess" style="word-break: break-all;">' + mess + ' 是否继续</div>'
      let res = await this.$msSystem
        .windowTop()
        .vm.$confirm(str, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning', dangerouslyUseHTMLString: true })
        .catch(err => err)
      if (res == 'confirm') {
        return callback()
      } else {
        return Promise.resolve(false)
      }
    },

    getResult() {
      let selectPresonList = this.$refs.reportCompileTransfer.rightDataList
      return new Promise(resolve => {
        let params = {
          rid: this.$parent.rid,
          peType: this.queryForm.peType,
          workInfoIds: selectPresonList.map(item => item.rid).join(','),
          firstBhkId: selectPresonList[0].fkByBhkId.rid
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyReport-1',
          params,
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type === '00') {
              this.$parent.setRid(res.rid)
              resolve(true)
            } else {
              this.$msSystem.message(res.mess, 'error')
              resolve(false)
            }
          },
          () => {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message('人员保存失败!', 'error')
            resolve(false)
          }
        )
      })
    },
    backStep() {
      return new Promise(resolve => {
        this.$msSystem.get(
          this.api + '/npe/getReportEmpList-1',
          {
            reportId: this.$parent.rid
          },
          true,
          true,
          res => {
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            if (res.reportEmpList.length > 0) {
              res.reportEmpList.forEach(item => {
                item.perCrptName = item.crptName
                // item.deptName = item.orgName
                item.workStateName = item.wrksta
              })
            }
            this.$refs.reportCompileTransfer.rightDataList = JSON.parse(JSON.stringify(res.reportEmpList))
            this.queryForm.peType = this.$refs.reportCompileTransfer.rightDataList[0].peType
            this.$refs.reportCompileTransfer.rightPage = JSON.parse(
              JSON.stringify({
                total: res.reportEmpList.length,
                currentPage: 1
              })
            )
            resolve(true)
          }
        )
      })
    }
  }
}
</script>

<style lang="less" scoped>
.report-compile-personselection {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query {
    &-pernum {
      display: flex;
      align-items: center;
      font-size: 12px;
      color: #202937;
      &-box {
        margin-right: 12px;
        &:last-of-type {
          margin-right: 0;
        }
      }
      &-today {
        font-weight: bold;
      }
      &-remark {
        font-size: 12px;
        font-weight: bold;
        color: #22548c;
      }
    }
    .queryform {
      box-sizing: border-box;
      padding: 12px;
    }
  }
  &-list {
    flex: 1;
    height: 0;
  }
}
</style>
