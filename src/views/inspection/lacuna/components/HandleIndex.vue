<template>
  <div class="handle-index">
    <el-dialog custom-class="ms-dialog" title="缺项处理" width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="dialogVisibleClose" @open="dialogVisibleOpen" v-el-drag top="5vh">
      <div class="handle-index-box">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding-top:8px">
          <div style="height:40px">
            <el-form-item label-width="62px" label="批量处理">
              <el-radio style="margin-left:3px" class="ms-radio" v-model="msForm.operateType" label="1">缺项</el-radio>
              <el-radio class="ms-radio" v-model="msForm.operateType" label="2">延期</el-radio>
            </el-form-item>
            <el-form-item label-width="62px" label="延期日期" prop="delayDate" v-if="msForm.operateType == 2" style="margin-left:20px">
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.delayDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDate($data, 'currentDate')"></el-date-picker>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="62px" label="项目结果" prop="missResult">
              <el-input style="width:500px !important" class="ms-input" v-model="msForm.missResult" placeholder="请输入" clearable maxlength="100"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="62px" label="备注" prop="rmk">
              <el-input style="width:500px !important" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable maxlength="100"></el-input>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
    <!-- 批量处理弹窗 -->
    <el-dialog class="dialog" custom-class="ms-dialog" title="批量处理" width="530px" :visible.sync="itemVisible" :close-on-click-modal="false" @close="itemVisibleClose" :show-close="false">
      <div class="batch-submit-waiting">
        <div>
          <img v-if="progressType == 0" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="progressType == 1" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="progressType == 0">处理中 ({{ progressIndex }}/{{ sourceRidList.length }}) …</div>
        <div v-if="progressType == 1">批量处理成功 ({{ progressSuccessNum }}/{{ sourceRidList.length }})</div>
        <div>
          <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="progressType == 1" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'HandleIndex',
  components: {},
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      currentDate: new Date(),
      itemVisible: false,
      progressType: 0,
      checkedArr: [],
      percentage: 0,
      progressIndex: 0,
      progressSuccessNum: 0,
      msForm: {
        ridList: [],
        deptIdList: [],
        operateType: '1',
        delayDate: '',
        missResult: '',
        rmk: ''
      },
      sourceRidList: [],
      missDelayDefaultDes: {},
      rules: {
        delayDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ],
        missResult: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {
    'msForm.operateType'(val) {
      if (val == '2') {
        this.msForm.missResult = this.missDelayDefaultDes.delayDescribe
        this.msForm.delayDate = new Date(new Date().setDate(new Date().getDate() + 7))
      } else {
        this.msForm.missResult = this.missDelayDefaultDes.missItemDescribe
      }
    }
  },
  created() {
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
      this.msForm.missResult = res.missItemDescribe
    })
  },
  methods: {
    sure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        if (this.$parent.msForm.groupType != 1) {
          this.msForm.deptIdList = [...this.$parent.msForm.deptIdList]
        } else {
          this.msForm.deptIdList = [this.$parent.selectRow.rid]
        }
        this.sourceRidList = this.$parent.selectRowList.map(it => it.rid)

        this.dialogVisible = false
        this.itemVisible = true
        this.request()
      })
    },
    //递归请求
    async request() {
      await new Promise((resolve, reject) => {
        this.$msSystem.postJson(
          this.api + '/npe/batchDealMissItem-1',
          {
            ...this.msForm,
            ridList: [this.sourceRidList[this.progressIndex]]
          },
          true,
          true,
          res => {
            if (res.type !== '00') {
              return resolve()
            }
            this.progressSuccessNum += 1
            resolve()
            // this.$msSystem.message(res.mess, 'success')
          }
        )
      })
      if (this.progressIndex === this.sourceRidList.length - 1) {
        this.percentage = 100
        this.progressType = 1
        return
      }
      this.progressIndex += 1
      this.percentage = Number(
        new BigNumber(this.progressIndex)
          .div(this.sourceRidList.length)
          .times(100)
          .toFixed()
      )
      this.request()
    },
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
      this.msForm.missResult = this.missDelayDefaultDes.missItemDescribe
    },
    dialogVisibleClose() {},
    itemVisibleClose() {
      this.progressType = 0
      this.percentage = 0
      this.progressIndex = 0
      this.progressSuccessNum = 0
      this.msForm = {
        operateType: '1',
        delayDate: '',
        rmk: '',
        missResult: '',
        ridList: [],
        deptIdList: []
      }
      this.sourceRidList = []
    },
    closeBatchSubmitDialog() {
      this.itemVisible = false
      // this.dialogVisible = false
      this.$parent.eventQuery()
    }
  }
}
</script>

<style lang="less" scoped>
.batch-submit-waiting {
  width: 100%;
  height: 205px;
  padding: 16px;
  > div {
    width: 100%;
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: bold;
    text-align: center;
    user-select: none;
  }
  .error-mess {
    color: #ff404f;
  }
  > div:last-child {
    width: 315px;
    margin: auto;
    margin-top: 23px;
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
    > button {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
    }
  }
}
</style>
