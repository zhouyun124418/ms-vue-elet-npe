<template>
  <!-- 收费编辑 -->
  <div class="layout-date-index">
    <el-dialog custom-class="ms-dialog" title="检查日期修改" width="600px" :visible.sync="dateVisible" :close-on-click-modal="false" @closed="cancel" top="5vh" v-el-drag>
      <div class="layout-date-index-box">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
          <div>
            <el-form-item label="编制人员" label-width="74px" prop="documentUserUid">
              <el-select ref="selectRefOne" class="ms-select" popper-class="ms-select-popper" v-model="msForm.documentUserUid" @change="examDoctorChange" placeholder="请选择" clearable>
                <el-option v-for="item in examDoctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="编制日期" label-width="74px" prop="documentDate">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.documentDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noBigDate(msForm, 'exveDate')"></el-date-picker>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="审核人员" label-width="74px" prop="exveUserUid">
              <el-select ref="selectRefOne" class="ms-select" popper-class="ms-select-popper" v-model="msForm.exveUserUid" @change="exveDoctorChange" placeholder="请选择" clearable>
                <el-option v-for="item in examDoctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="审核日期" label-width="74px" prop="exveDate">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.exveDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noBigDate(msForm, 'issueDate')"></el-date-picker>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="签发人员" label-width="74px" prop="issueUserUid">
              <el-select ref="selectRefOne" class="ms-select" popper-class="ms-select-popper" v-model="msForm.issueUserUid" @change="issueDoctorChange" placeholder="请选择" clearable>
                <el-option v-for="item in examDoctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="签发日期" label-width="74px" prop="issueDate">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.issueDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDateNoOverToday(msForm, 'regDate', true)"></el-date-picker>
            </el-form-item>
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
export default {
  name: 'updateIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      dateVisible: false,
      examDoctorList: [],
      msForm: {
        bhkId: '',
        documentUserUid: '',
        documentUser: '',
        exveUserUid: '',
        exveUser: '',
        issueUserUid: '',
        issueUser: '',
        documentDate: '',
        exveDate: '',
        issueDate: ''
      },
      rules: {
        documentUserUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyDocumentUser(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ],
        exveUserUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyExveUser(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ],
        issueUserUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyIssueUser(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ],
        exveDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyExveDate(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ],
        issueDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyIssueDate(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ],
        documentDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.verifyDocumentDate(rule, value, callback)
            },
            trigger: ['blur', 'change']
          }
        ]
      }
    }
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    // 编制人员校验
    verifyDocumentUser(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && (value === this.msForm.exveUserUid || value === this.msForm.issueUserUid)) return callback(new Error('编制人员不能是同一人'))
      callback()
    },
    // 审核人员校验
    verifyExveUser(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && (value === this.msForm.documentUserUid || value === this.msForm.issueUserUid)) return callback(new Error('审核人员不能是同一人'))
      callback()
    },
    // 签发人员校验
    verifyIssueUser(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && (value === this.msForm.documentUserUid || value === this.msForm.exveUserUid)) return callback(new Error('签发人员不能是同一人'))
      callback()
    },
    // 编制日期
    verifyDocumentDate(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && (value > this.msForm.exveDate || value > this.msForm.issueDate)) return callback(new Error('编制日期要小于等于审核日期、签发日期'))
      callback()
    },
    // 审核日期
    verifyExveDate(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && value > this.msForm.issueDate) return callback(new Error('审核日期要小于等于签发日期'))
      if (value && value < this.msForm.documentDate) return callback(new Error('审核日期要大于等于编制日期'))
      callback()
    },
    // 签发日期
    verifyIssueDate(rule, value, callback) {
      if (!value) return callback(new Error('请选择'))
      if (value && (value < this.msForm.documentDate || value < this.msForm.exveDate)) return callback(new Error('签发日期要大于等于编制日期、审核日期'))
      callback()
    },

    // 获取总结报告权限人员
    getReportNames() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: '4f1c1c06a8d26876,e2a6e8e68bf5ec0a,d61a6e89a27a2dd5,236c5ca36ab3461a,1632eb21e28c9252' }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.examDoctorList = res.userInfoList || []
      })
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(rid) {
      this.getReportNames()
      this.msForm.bhkId = rid
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getReport-1', { rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.msForm = res.report || {}
      })
      this.dateVisible = true
    },
    cancel() {
      this.msForm.flwcntConcList = []
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    // 编制人员
    examDoctorChange(val) {
      const res = this.examDoctorList.find(e => e.uid === val)
      this.msForm.documentUser = res?.userName
    },
    // 审核人员
    exveDoctorChange(val) {
      const res = this.examDoctorList.find(e => e.uid === val)
      this.msForm.exveUser = res?.userName
    },
    // 签发人员
    issueDoctorChange(val) {
      const res = this.examDoctorList.find(e => e.uid === val)
      this.msForm.issueUser = res?.userName
    },
    dateConfirm() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        const { rid, documentDate, documentUserUid, documentUser, exveDate, exveUserUid, exveUser, issueDate, issueUserUid, issueUser } = this.msForm
        const params = { rid, documentDate, documentUserUid, documentUser, exveDate, exveUserUid, exveUser, issueDate, issueUserUid, issueUser }
        this.$msSystem.postJson(this.api + '/npe/modifyReportDate-1', params, true, true, res => {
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
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: 20px 0 12px;
  }
}
</style>

<style lang="less"></style>
