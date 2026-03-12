<template>
  <div class="report-compile-personselection">
    <div class="report-compile-personselection-query">
      <div class="title">
        <ms-subtitle title="查询条件" :innerHeight="34"></ms-subtitle>
      </div>
      <el-form class="ms-form queryform" ref="msForm" label-position="right" :model="queryForm" :rules="rules" :inline="true">
        <el-form-item label="企业名称" style="width:100%" label-width="70px" prop="crptIds">
          <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="807" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
        </el-form-item>
        <br />
        <el-form-item label="套餐名称" style="width:100%" label-width="70px">
          <el-input class="ms-input" style="width:807px !important;" v-model="queryForm.progName" placeholder="请输入名称" clearable></el-input>
        </el-form-item>
        <br />
        <el-form-item label="部门" label-width="70px">
          <el-input class="ms-input" style="width:180px !important;" v-model="queryForm.deptNameLike" placeholder="请输入部门" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-left:14px" label="体检日期" label-width="70px">
          <ms-date-range style="margin-left:5px" ref="msDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期" @eventDateChange="eventDateChange"></ms-date-range>
        </el-form-item>
        <el-form-item style="margin-left:44px">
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
import ReportCompileTransfer from '@/views/groupReport/organization/child/components/ReportCompileTransfer.vue'
export default {
  name: 'PersonSelectIndex',
  components: { ReportCompileTransfer },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      queryForm: {
        crptIds: '',
        deptId: '',
        progName: '',
        deptNameLike: '',
        bhkPeDateStart: '',
        bhkPeDateEnd: ''
      },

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
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {
    this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.allCrptListSuccess)
  },
  mounted() {},
  methods: {
    //获取公司列表
    allCrptListSuccess(data) {
      if (data.type !== '00') return
      const crptList = data.crptList.map(e => {
        e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
        return e
      })
      this.$refs.companySelect.setLinearDataList(crptList)
    },
    // 公司选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      const ridArr = companyArr.map(item => {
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
            ...this.queryForm
          }
          this.$msSystem.get(this.api + '/npe/getGroupReportPersonList-1', params, true, true, this.getPersonList, this.onError)
        }
      })
    },
    getPersonList(result) {
      this.$store.commit('ROUTER_LOADING', false)
      if (result.type !== '00') return this.$msSystem.message(result.mess, 'error')
      result.groupReportEmpList.forEach(item => {
        item.checked = false
      })

      // if (this.$refs.reportCompileTransfer.rightDataList.length > 0) {
      //   const arr = this.$refs.reportCompileTransfer.rightDataList
      //   if (arr[0].peType != this.queryForm.peType) {
      //     this.$refs.reportCompileTransfer.rightDataList = []
      //   }
      // }
      this.$refs.reportCompileTransfer.leftDataList = []
      this.rightDataList = this.$refs.reportCompileTransfer.rightDataList
      const rightData = this.rightDataList.map(item => item.fkByBhkId.rid)
      const arr = []
      result.groupReportEmpList.forEach(item => {
        if (!rightData.includes(item.fkByBhkId.rid)) {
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
        deptId: '',
        progName: '',
        deptNameLike: '',
        bhkPeDateStart: '',
        bhkPeDateEnd: ''
      }
      this.$refs.msDateRange.setDate('', '')
      this.$refs.companySelect.setClear()
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate(['crptIds'])
      })
    },
    nextStep() {
      const selectPresonList = this.$refs.reportCompileTransfer.rightDataList
      if (selectPresonList.length === 0) {
        this.$msSystem.message('至少选择一位人员!', 'warning')
        return Promise.resolve(false)
      }
      let arr = selectPresonList.map(item => item.perCrptName)
      arr = [...new Set([...arr])]
      return new Promise((resolve, reject) => {
        this.$msSystem.get(
          this.api + '/npe/getOnlyGroupReportVaildMess-1',
          {
            rid: this.$parent.rid ? this.$parent.rid : null,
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
      const str = '<div class="tip-mess" style="word-break: break-all;">' + mess + ' 是否继续</div>'
      const res = await this.$msSystem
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
      const selectPresonList = this.$refs.reportCompileTransfer.rightDataList

      const anaModules = this.$parent.reportAnalysisList.filter(e => e.checked).map(e => e.rid)
      return new Promise(resolve => {
        const params = {
          rid: this.$parent.rid,
          workInfoIds: selectPresonList.map(item => item.fkByBhkId.rid).join(','),
          firstBhkId: selectPresonList[0].fkByBhkId.rid,
          anaModules: anaModules
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyGroupReport-1',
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
      this.$msSystem.get(
        this.api + '/npe/getGroupReportEmpList-1',
        {
          reportRid: this.$parent.rid
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$refs.reportCompileTransfer.rightDataList = JSON.parse(JSON.stringify(res.groupReportEmpList))
          this.$refs.reportCompileTransfer.rightPage = JSON.parse(
            JSON.stringify({
              total: res.groupReportEmpList.length,
              currentPage: 1
            })
          )

          const companyArr = [...new Set(res.groupReportEmpList.map(it => it.perCrptName))].join('、')
          this.$refs.companySelect.setMatchText(companyArr)
          this.eventCompanyConfirm()
          this.$refs.msForm.clearValidate()
          this.$emit('setAnaModule', [...res.anaModule])
        }
      )
    }
  },
  beforeDestroy() {}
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
<style lang="less"></style>
