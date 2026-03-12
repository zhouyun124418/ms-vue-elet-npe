<template>
  <div>
    <el-dialog custom-class="ms-dialog" title="手动分配" width="626px" :append-to-body="false" :modal-append-to-body="false" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag>
      <div class="ms-form">
        <p>将这批人员转移到以下医生的待主检人员中：</p>
        <el-form style="padding: 16px 0;" ref="msFormRef" :inline="true" :rules="rules" :model="msForm" label-width="110px">
          <el-form-item label="主检医生：" prop="examDoctorUid">
            <ms-select-business ref="selectAllocationTypeRef" dataKeyField="examDoctorUid" dataLabelField="examDoctor" :innerWidth="350" clearable @eventChange="eventPetypeChange()" placeholder="请选择"></ms-select-business>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmFn">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ManualAllocationDia',
  props: {
    doctorList: {
      required: true,
      type: Array,
      default: () => []
    }
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        examDoctor: '',
        examDoctorUid: ''
      },
      rules: {
        examDoctorUid: [{ required: true, message: '主检医生不得为空', trigger: ['change', 'blur'] }]
      },
      dialogVisible: false,
      bhkList: []
    }
  },
  // 方法集合
  methods: {
    // 选择主检医生回调
    eventPetypeChange() {
      const obj = (this.$refs.selectAllocationTypeRef && this.$refs.selectAllocationTypeRef.getData()) || ''
      this.msForm.examDoctor = obj ? obj.examDoctor : ''
      this.msForm.examDoctorUid = obj ? obj.examDoctorUid : ''
    },
    dialogOpen(bhkArr) {
      this.dialogVisible = true
      this.bhkList = bhkArr || []
      this.$nextTick(() => {
        this.$refs.selectAllocationTypeRef && this.$refs.selectAllocationTypeRef.setDataList(this.doctorList)
      })
    },
    closeDialog() {
      this.dialogVisible = false
      this.$refs['msFormRef'] && this.$refs['msFormRef'].resetFields()
    },

    confirmFn() {
      this.$refs['msFormRef'].validate(valid => {
        if (valid) {
          const data = {
            ...this.msForm,
            bhkList: this.bhkList || []
          }
          this.$msSystem.postJson(this.api + '/npe/lockDgnHandPerson-1', data, true, true, res => {
            if (res.type !== '00') {
              this.$msSystem.message(res.mess, 'error')
              return
            }
            this.$msSystem.message('手动配置成功', 'success')
            this.$emit('eventConfirm', 1, true)
            this.closeDialog()
          })
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 16px 16px 0;
}
.tip—text {
  font-family: 'PingFang SC', 'PingFang SC-Regular';
  font-size: 14px;
  font-weight: regular;
  line-height: 14px;
  color: #202937;
  text-align: left;
}
</style>
