<template>
  <div>
    <el-dialog custom-class="ms-dialog" title="批量计划" width="624px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body :destroy-on-close="true">
      <div style="padding: 10px;">
        <el-form class="ms-form" ref="msForm" :model="msForm" :rules="rules" label-position="left" @submit.native.prevent>
          <div style="padding:13px 13px 5px">
            <el-form-item label-width="70px" label="随访次数">
              <el-radio class="ms-radio" v-model="sfKind" :label="1">单次随访</el-radio>
              <el-radio class="ms-radio" v-model="sfKind" :label="2">多次随访</el-radio>
            </el-form-item>
            <el-form-item label-width="60px" label="共计次数" style="margin-left: 20px;" v-if="sfKind == 2" prop="sfTimes">
              <el-input class="ms-input" style="width: 40px !important; " v-model="msForm.sfTimes" placeholder="" @input="$msValidate.number(msForm, 'sfTimes', 9, 0, 1, undefined)" @change="timesChange"></el-input>
            </el-form-item>
            <el-form-item label-width="52px" label="随访频率" style="margin-left: 12px;" v-if="sfKind == 2">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.frequency" placeholder="请选择" style="width: 100% !important;" @change="frequencyChange">
                <el-option :key="1" label="每周一次" :value="1"></el-option>
                <el-option :key="2" label="每半月一次" :value="2"></el-option>
                <el-option :key="3" label="每月一次" :value="3"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div style="padding:0 13px 5px">
            <el-form-item label-width="70px" label="随访人员" prop="interviewUserUid">
              <el-select class="ms-select" style="width:100%!important;" popper-class="ms-select-popper" v-model="msForm.interviewUserUid" placeholder="请选择" clearable @change="personChange()" filterable>
                <el-option v-for="item in personList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="70px" label="计划日期" style="margin-left: 20px;" prop="planDate" v-if="sfKind == 1">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.planDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable @change="dateChange(index)"></el-date-picker>
            </el-form-item>
          </div>
          <div style="padding:0 13px 5px">
            <el-form-item label-width="70px" label="随访重点" prop="sicknesCodeList">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.sicknesCodeList" placeholder="请选择" style="width: 501px !important;" multiple>
                <el-option v-for="item in sicknessList" :key="item.sicknesCode" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div style="padding:0 13px 5px" v-if="sfKind == 2">
            <el-form-item label-width="70px" :label="'第' + (index + 1) + '次日期'" v-for="(item, index) in msForm.dateList" :key="index" style="margin-right: 40px;" :prop="'dateList.' + index + '.date'" :rules="rules.date">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="item.date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable @change="dateChange(index)"></el-date-picker>
            </el-form-item>
          </div>
        </el-form>
        <!-- <el-select class="ms-select" popper-class="ms-select-popper" v-model="reInspectionValue" placeholder="请选择" style="width: 100% !important;">
        <el-option v-for="item in ruleList" :key="item.value" :label="item.name" :value="item.value"></el-option>
      </el-select> -->
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
      </span>
    </el-dialog>
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="close"></batch-progress-popup-index>
  </div>
</template>

<script>
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
export default {
  name: 'BatchPlanIndex',
  components: {
    BatchProgressPopupIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      dialogVisible: false,
      rules: {
        date: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        sicknesCodeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访重点')
            },
            trigger: ['change', 'blur']
          }
        ],
        // interviewUserUid: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请填选择随访人员')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ],
        sfTimes: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写随访次数')
            },
            trigger: ['change', 'blur']
          }
        ],
        planDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填选择随访日期')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      sfKind: 1,
      msForm: {
        sicknesCodeList: [],
        interviewUserUid: '',
        interviewUser: '',
        dateList: [],
        frequency: 1,
        sfTimes: 1,
        planDate: ''
      },
      selectPersons: [],
      sicknessList: [],
      personList: [],
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      }
    }
  },
  watch: {
    sfKind(v) {
      if (v == 2) {
        this.msForm.dateList = [{ date: '' }]
        this.msForm.sfTimes = 1
      }
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    frequencyChange() {
      this.dateChange(0)
    },
    resetData() {
      this.msForm = {
        sicknesCodeList: [],
        interviewUserUid: '',
        interviewUser: '',
        dateList: [],
        frequency: 1,
        sfTimes: 1,
        planDate: ''
      }
      this.batchSubmitDialog = {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      }
    },
    dateChange(index) {
      if (index == 0 && this.msForm.dateList[0].date) {
        const date = this.msForm.dateList[0].date
        const frequency = this.msForm.frequency == 1 ? -7 : this.msForm.frequency == 2 ? -15 : -30
        this.msForm.dateList.forEach((item, i) => {
          if (i > 0) {
            if (frequency == -30) {
              this.$set(this.msForm.dateList[i], 'date', this.$msSystem.formatDate(date, 'YYYY-MM-DD', -1 * i, 'months'))
            } else {
              this.$set(this.msForm.dateList[i], 'date', this.$msSystem.formatDate(date, 'YYYY-MM-DD', frequency * i, 'days'))
            }

            // this.msForm.dateList[i] = this.$msSystem.formatDate(date, 'YYYY-MM-DD', frequency, 'days')
          }
        })
      }
    },
    timesChange(val) {
      if (val) {
        this.msForm.dateList = []
        for (let i = 0; i < Number(val); i++) {
          this.msForm.dateList.push({ date: '' })
        }
      }
    },
    personChange() {
      if (!this.msForm.interviewUserUid) return false
      const result = this.personList.find(el => el.uid === this.msForm.interviewUserUid)
      this.msForm.interviewUser = result.userName
    },

    closeDialog() {
      this.resetData()
      this.dialogVisible = false
    },
    setShow(sicknessList) {
      this.sfKind = 1
      this.sicknessList = sicknessList
      this.dialogVisible = true
    },

    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          // this.dialogVisible = false
          this.batchSubmitDialog.visible = true
          this.batchSubmitDialog.dataSize = this.selectPersons.length
          this.batchSubmitDialog.finishSize = 0
          this.batchSubmitDialog.successSize = 0
          this.batchSubmitDialog.failList = []
          if (this.batchSubmitDialog.dataSize > 0) {
            this.submitOne()
          }
        }
      })
      // this.closeDialog()
    },
    submitOne() {
      let data
      if (this.sfKind == 2) {
        const planDateList = this.msForm.dateList.map(item => item.date)
        data = {
          sicknesCodeList: this.msForm.sicknesCodeList,
          interviewUserUid: this.msForm.interviewUserUid,
          interviewUser: this.msForm.interviewUser,
          planDateList: planDateList,
          interviewEmpIdList: [this.selectPersons[this.batchSubmitDialog.finishSize].rid]
        }
      } else {
        data = {
          sicknesCodeList: this.msForm.sicknesCodeList,
          interviewUserUid: this.msForm.interviewUserUid,
          interviewUser: this.msForm.interviewUser,
          planDateList: [this.msForm.planDate],
          interviewEmpIdList: [this.selectPersons[this.batchSubmitDialog.finishSize].rid]
        }
      }

      this.$msSystem.postJson(
        this.api + '/npe/batchAddTdTjInterviewPlan-1',
        data,
        true,
        true,
        res => {
          if (res.type == '00') {
            this.batchSubmitDialog.successSize++
          } else {
            this.batchSubmitDialog.failList.push({
              bhkCode: this.selectPersons[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.selectPersons[this.batchSubmitDialog.finishSize].personName,
              failureReason: res.mess
            })
          }
          this.batchSubmitDialog.finishSize++
          if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
            this.submitOne()
          }
        },
        () => {}
      )
    },
    close() {
      this.dialogVisible = false
      this.$emit('close')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
