<template>
  <div>
    <el-dialog custom-class="ms-dialog" title="批量随访" width="624px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body :destroy-on-close="true">
      <div style="padding: 10px;">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
          <div>
            <el-form-item label-width="80px" label="随访日期" prop="interviewDate">
              <el-date-picker ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.interviewDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
            </el-form-item>
            <el-form-item label-width="120px" label="随访方式" prop="interviewType">
              <el-select class="ms-select" style="width:200px!important;" popper-class="ms-select-popper" v-model="msForm.interviewType" placeholder="请选择" clearable @change="templateChange">
                <el-option :key="1" label="短信" :value="1"></el-option>
                <el-option :key="2" label="电话" :value="2"></el-option>
                <el-option :key="3" label="上门" :value="3"></el-option>
                <el-option :key="4" label="其他" :value="4"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="随访人员" prop="interviewUserUid">
              <el-select class="ms-select" style="width:100%!important;" popper-class="ms-select-popper" v-model="msForm.interviewUserUid" placeholder="请选择" clearable @change="personChange()" filterable>
                <el-option v-for="item in personList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="随访重点" prop="sicknesCodeList">
              <el-select class="ms-select" style="width:480px !important;" popper-class="ms-select-popper" v-model="msForm.sicknesCodeList" placeholder="请选择" multiple clearable>
                <el-option v-for="item in sicknessList" :key="item.sicknesCode" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div v-if="msForm.interviewType == 1">
            <el-form-item label-width="80px" label="短信模板" prop="smsTemplateId">
              <el-select class="ms-select" style="width:480px !important;" popper-class="ms-select-popper" v-model="msForm.smsTemplateId" placeholder="请选择" clearable @change="templateChange">
                <el-option v-for="item in smsTemplateList" :key="item.rid" :label="item.tempName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="随访内容" prop="interviewContent">
              <el-input class="ms-textarea" style="width:480px !important;" type="textarea" v-model="msForm.interviewContent" placeholder="请输入" :autosize="{ minRows: 4, maxRows: 200 }"></el-input>
            </el-form-item>
          </div>
        </el-form>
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
        interviewDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        interviewUserUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访人员')
            },
            trigger: ['change', 'blur']
          }
        ],
        interviewType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择随访类型')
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
        interviewContent: [
          {
            validator: this.validateContent,
            trigger: ['change', 'blur']
          }
        ]
        // smsTemplateId: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请选择短信模版')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ]
      },
      sfKind: 1,
      msForm: {
        interviewDate: '',
        interviewType: '',
        interviewUser: '',
        interviewUserUid: '',
        sicknesCodeList: [],
        interviewContent: '',
        interviewEmpId: '',
        smsTemplateId: ''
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
      },
      smsTemplateList: []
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
  created() {
    this.getSmsTemplate()
  },
  mounted() {},
  methods: {
    templateChange() {
      this.$refs.msForm.clearValidate('interviewContent')
    },
    //获取检后通知模板
    getSmsTemplate() {
      this.$msSystem.get(
        this.api + '/npe/getTbSmsTemplateList-1',
        {},
        true,
        true,
        res => {
          if (res.type == '00') {
            const item = res.tbSmsTemplateList.find(itm => itm.tempName == '检后随访' && itm.tempType == 5)
            if (item) {
              this.smsTemplateList = item.childList
            }
          }
        },
        () => {}
      )
    },
    resetData() {
      this.msForm = {
        interviewDate: '',
        interviewType: '',
        interviewUser: '',
        interviewUserUid: '',
        sicknesCodeList: [],
        interviewContent: '',
        interviewEmpId: '',
        smsTemplateId: ''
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
      this.sicknessList = sicknessList
      this.msForm.interviewDate = this.$msSystem.formatDate(new Date(), 'YYYY-MM-DD')
      this.msForm.interviewUserUid = this.users.uid
      this.msForm.interviewUser = this.users.userName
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
      const data = { ...this.msForm }
      data.interviewEmpId = this.selectPersons[this.batchSubmitDialog.finishSize].rid
      this.$msSystem.postJson(
        this.api + '/npe/interviewEmpPlanAccess-1',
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
    },
    validateContent: function(rule, value, callback) {
      if (!this.msForm.interviewContent && (this.msForm.interviewType != 1 || (this.msForm.interviewType == 1 && this.msForm.smsTemplateId == ''))) {
        return callback(new Error('请输入随访内容'))
      }
      return callback()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
