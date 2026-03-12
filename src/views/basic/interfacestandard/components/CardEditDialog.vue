<template>
  <div class="card-edit">
    <el-dialog v-el-drag custom-class="ms-dialog" top="5vh" title="修改" :visible.sync="dialogVisible" width="620px" @open="openDialogVisible" @close="clsoeDialogVisible">
      <el-form class="ms-form" ref="msForm" label-width="120px" label-position="right" :rules="rules" :model="msForm" :inline="true">
        <div style="margin-top:8px;">
          <el-form-item label="业务描述" prop="busDesc">
            <el-input class="ms-input" style="width:410px!important;" maxlength="50" v-model="msForm.busDesc" placeholder="" clearable></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="处理类" prop="name">
            <el-input class="ms-input" style="width:410px!important;" v-model="msForm.dealClass" placeholder="" clearable disabled></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="每天" prop="startHour">
            <el-select class="ms-select" style="width:70px!important;" popper-class="ms-select-popper" v-model="msForm.startHour" placeholder="请选择" clearable>
              <el-option v-for="item in timeArray" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-select>
            -
            <el-select class="ms-select" style="width:70px!important;" popper-class="ms-select-popper" v-model="msForm.endHour" placeholder="请选择" clearable>
              <el-option v-for="item in timeArray" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="每" prop="timeType" class="time-box">
            <el-select class="ms-select" @change="timeTypeChange" style="width:70px!important;" popper-class="ms-select-popper" v-model="msForm.timeType" placeholder="请选择" clearable>
              <el-option label="秒" :value="1"></el-option>
              <el-option label="分钟" :value="2"></el-option>
              <el-option label="小时" :value="3"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="" prop="timeNum">
            <el-input class="ms-input" style="width:70px!important;" @input="$msValidate.number($data['msForm'], 'timeNum', -1, 0)" v-model="msForm.timeNum" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="creatM">生成</el-button>
        </div>
        <div>
          <el-form-item label="定时规则表达式" prop="cron">
            <el-input class="ms-input" style="width:410px!important;" maxlength="20" v-model="msForm.cron" placeholder="" clearable></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="最后执行时间" prop="name">
            <el-input class="ms-input" style="width:410px!important;" v-model="msForm.lastTime" placeholder="" clearable disabled></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label="是否启用" prop="name">
            <el-switch v-model="msForm.ifEnable" active-color="#744EEC" />
          </el-form-item>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  components: {},
  data() {
    const timeCheck = (rule, value, callback) => {
      if ((value === '' && this.msForm.endHour === '') || (value !== '' && this.msForm.endHour !== '')) {
        callback()
      }
      if ((value === '' && this.msForm.endHour !== '') || (value !== '' && this.msForm.endHour === '')) {
        callback(new Error('时间段必须全部填写或都不填写'))
      }
    }
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      timeArray: [
        {
          label: '00:00',
          value: 0
        },
        {
          label: '01:00',
          value: 1
        },
        {
          label: '02:00',
          value: 2
        },
        {
          label: '03:00',
          value: 3
        },
        {
          label: '04:00',
          value: 4
        },
        {
          label: '05:00',
          value: 5
        },
        {
          label: '06:00',
          value: 6
        },
        {
          label: '07:00',
          value: 7
        },
        {
          label: '08:00',
          value: 8
        },
        {
          label: '09:00',
          value: 9
        },
        {
          label: '10:00',
          value: 10
        },
        {
          label: '11:00',
          value: 11
        },
        {
          label: '12:00',
          value: 12
        },
        {
          label: '13:00',
          value: 13
        },
        {
          label: '14:00',
          value: 14
        },
        {
          label: '15:00',
          value: 15
        },
        {
          label: '16:00',
          value: 16
        },
        {
          label: '17:00',
          value: 17
        },
        {
          label: '18:00',
          value: 18
        },
        {
          label: '19:00',
          value: 19
        },
        {
          label: '20:00',
          value: 20
        },
        {
          label: '21:00',
          value: 21
        },
        {
          label: '22:00',
          value: 22
        },
        {
          label: '23:00',
          value: 23
        }
      ],
      msForm: {
        busType: '',
        busDesc: '',
        cron: '',
        ifEnable: '',
        dealClass: '',
        dockpfUid: '',
        lastTime: '',
        startHour: '',
        endHour: '',
        timeType: '',
        timeNum: ''
      },
      rules: {
        busDesc: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入业务描述')
            },
            trigger: ['change', 'blur']
          }
        ],
        cron: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入定时规则表达式')
            },
            trigger: ['change', 'blur']
          }
        ],
        startHour: [
          {
            validator: timeCheck,
            trigger: ['change', 'blur']
          }
        ],
        timeType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择时间类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        timeNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入执行频率')
            },
            trigger: ['change', 'blur']
          },
          {
            validator: (rule, value, callback) => {
              if ((this.msForm.timeType === 1 || this.msForm.timeType === 2) && (value < 0 || value > 59)) {
                return callback(new Error('秒、分钟必须在0-59之间'))
              }
              if (this.msForm.timeType === 3 && (value < 0 || value > 23)) {
                return callback(new Error('小时数必须在0-23之间'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      dockPlatformList: []
    }
  },
  mounted() {},
  methods: {
    timeTypeChange() {
      this.msForm.timeNum = ''
    },
    creatM() {
      if (this.msForm.timeType == '' || this.msForm.timeNum == '') {
        this.$refs.msForm.validateField(['timeType', 'timeNum'])
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/generateCronExpression-1',
        {
          startHour: this.msForm.startHour,
          endHour: this.msForm.endHour,
          timeType: this.msForm.timeType,
          timeNum: this.msForm.timeNum
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.msForm.cron = data.cron
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.Error
      )
    },
    submit() {
      this.$refs.msForm.validate(val => {
        if (this.msForm.busDesc == '' || this.msForm.cron == '') {
          return
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/modifyDockpfBustype-1', { ...this.msForm }, true, true, data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.dialogVisible = false
            this.$emit('getDockpfList', 2)
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        })
      })
    },
    setShow(item) {
      this.dialogVisible = true
      Object.assign(this.msForm, { ...item })
    },
    openDialogVisible() {
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    clsoeDialogVisible() {
      this.msForm = {
        busType: '',
        busDesc: '',
        cron: '',
        ifEnable: '',
        dealClass: '',
        dockpfUid: '',
        lastTime: '',
        startHour: '',
        endHour: '',
        timeType: '',
        timeNum: ''
      }
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.dialog-footer {
  text-align: center;
}
/deep/ .time-box {
  .el-form-item__label {
    width: 20px !important;
  }
  &.is-required .el-form-item__label::before {
    display: none !important;
  }
}
</style>
