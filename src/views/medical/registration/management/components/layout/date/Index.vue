<template>
  <!-- 收费编辑 -->
  <div class="layout-date-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="检查日期修改" width="960px" :visible.sync="dateVisible" :close-on-click-modal="false" @open="openDialogCharge" @closed="cancel" top="5vh" v-el-drag>
      <div class="layout-date-index-box">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
          <el-form-item label-width="70px" label="体检日期" style="padding-top:10px;">
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.peDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm'], 'rcdDate', true)" @change="peDateChange"></el-date-picker>
          </el-form-item>
          <el-form-item label-width="70px" label="登记日期" style="padding-top:10px;">
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.rcdDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noBigDateNoOverToday($data['msForm'], 'peDate')"></el-date-picker>
          </el-form-item>
          <div class="layout-date-index-box-table">
            <el-table class="ms-table" ref="msTable" width="100%" height="100%" row-key="rid" :data="msForm.flwcntConcList" border stripe highlight-current-row>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" label="体检科室" header-align="center" align="left"></el-table-column>
              <el-table-column prop="peName" label="检查医生" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item style="width: 100% !important; padding: 3px 0" :prop="`flwcntConcList.${scope.$index}.examDoctorUid`" :rules="rules.examDoctor">
                    <el-select :ref="`selectRef${scope.$index}`" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.examDoctorUid" placeholder="请选择" clearable style="width: 100% !important" @change="val => examDoctorChange(val, scope.$index, scope.row.examDoctorList)">
                      <el-option v-for="item in scope.row.examDoctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="peDate" label="检查日期" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item label="" style="width: 100% !important; padding: 3px 0" :prop="`flwcntConcList.${scope.$index}.examTime`" :rules="rules.examTime">
                    <el-date-picker class="ms-date-picker" style="width: 100% !important" popper-class="ms-date-picker-popper" v-model="scope.row.examTime" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDateNoOverToday($data, 'regDate', true)"></el-date-picker>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="auditName" label="审核医生" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item style="width: 100% !important; padding: 3px 0" :prop="`flwcntConcList.${scope.$index}.exveDoctorUid`" :rules="scope.row.ifReview ? rules.examDoctor : [{ required: false }]">
                    <el-select :ref="`selectRefOne${scope.$index}`" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.exveDoctorUid" placeholder="请选择" clearable style="width: 100% !important" @change="val => exveDoctorChange(val, scope.$index, scope.row.exveDoctorList)">
                      <el-option v-for="item in scope.row.exveDoctorList" :key="item.uid" :label="item.userName" :value="item.uid" :style="{ color: item.ifEnable ? '' : 'red!important' }"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="auditDate" label="审核日期" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item label="" style="width: 100% !important; padding: 3px 0" :prop="`flwcntConcList.${scope.$index}.exveTime`" :rules="scope.row.ifReview ? rules.examTime : [{ required: false }]">
                    <el-date-picker style="width: 100% !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.exveTime" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDateNoOverToday(msForm.flwcntConcList[scope.$index], 'examTime', true)"></el-date-picker>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dateVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="dateConfirm()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// import Tool from './js/tool'
export default {
  name: 'LayoutDateIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      dateVisible: false,
      bhkId: '',
      itemList: [],
      peDate: '',
      rcdDate: '',
      msForm: {
        flwcntConcList: [],
        peDate: '',
        bhkId: '',
        rcdDate: ''
      },
      rules: {
        examDoctor: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ],
        examTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      regDate: ''
    }
  },
  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, this.$refs.msTable.bodyWrapper)
        })
      },
      deep: true
    }
  },
  computed: {},
  created() {},
  mounted() {},
  methods: {
    peDateChange() {
      this.regDate = new Date(this.msForm.peDate)
    },
    openDialogCharge() {
      this.$nextTick(() => {
        this.$refs.msTable.bodyWrapper.addEventListener('scroll', this.scrollAction, true)
      })
    },
    scrollAction() {
      this.msForm.flwcntConcList.forEach((item, index) => {
        this.$nextTick(() => {
          this.$refs['selectRef' + index] && this.$refs['selectRef' + index].blur()
          this.$refs['selectRefOne' + index] && this.$refs['selectRefOne' + index].blur()
        })
      })
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkchgList) {
      this.regDate = new Date(this.$parent.selectRow.rcdDate)
      this.bhkId = bhkchgList[0]
      this.msForm.bhkId = bhkchgList[0]
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getFlwcntConcAndDgnList-1',
        {
          bhkId: this.bhkId
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.msForm.flwcntConcList = res.flwcntConcList
          this.msForm.peDate = !res?.peDate ? '' : res.peDate.split(' ')[0]
          this.peDate = !res?.peDate ? '' : new Date(res.peDate)
          this.msForm.rcdDate = !res?.rcdDate ? '' : res.rcdDate.split(' ')[0]
        }
      )
      this.dateVisible = true
    },
    cancel() {
      this.msForm.flwcntConcList = []
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
        this.$refs.msTable.bodyWrapper.removeEventListener('scroll', this.scrollAction, true)
      })
    },
    examDoctorChange(val, index, list) {
      const obj = list.find(it => it.uid == val)
      this.msForm.flwcntConcList[index].examDoctor = obj ? obj.userName : ''
    },
    exveDoctorChange(val, index, list) {
      const obj = list.find(it => it.uid == val)
      this.msForm.flwcntConcList[index].exveDoctor = obj ? obj.userName : ''
    },
    dateConfirm() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        this.$msSystem.postJson(this.api + '/npe/updateFlwcntConcAndDgnList-1', this.msForm, true, true, res => {
          if (res.type != '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dateVisible = false
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.layout-date-index-box {
  width: 100%;
  height: 100%;
  .ms-form {
    width: 100%;
    height: 100%;
  }
  &-table {
    height: calc(100% - 47px);
  }
}
</style>

<style lang="less"></style>
