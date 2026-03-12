<template>
  <div class="reservation-progress-index">
    <el-dialog custom-class="ms-dialog" title="信息导入" width="500px" :visible.sync="progressVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancel">
      <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: calc(100% - 34px)">
        <div class="reservation-progress-index-content">
          <div :class="imageReviewClass">
            <img :src="imageReview" alt="" />
          </div>
          <div class="reservation-progress-index-content-info">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
          <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
          <div>
            <el-form v-if="success" class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; ">
              <el-form-item label-width="72px" label="预约单：">
                <div style="display: flex; align-items: center;">
                  <el-checkbox-group v-model="checkList">
                    <el-checkbox class="ms-checkbox" :label="1" @click.native.prevent="clickChage(1)">打印</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2" @click.native.prevent="clickChage(2)">预览</el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-form-item>
              <div v-if="checkList.length">
                <el-form-item label-width="72px" label="打印模板：" prop="printModel">
                  <el-select class="ms-select model-select" popper-class="ms-select-popper" v-model="msForm.printModel" placeholder="请选择" clearable>
                    <el-option v-for="item in modeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
                  </el-select>
                </el-form-item>
              </div>
            </el-form>
            <div style="text-align: center;">
              <el-button v-if="success || isError" class="ms-button ms-button-secondary-28" @click="cancel">关闭</el-button>
              <el-button v-if="success" class="ms-button ms-button-primary-28" type="primary" @click="print">确认</el-button>
            </div>
          </div>
        </div>
      </ms-scrollbar-y>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
export default {
  name: 'ReservationProgressIndex',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      totalNum: 1,
      progressNum: 0,
      submitList: [],
      isError: false,
      progressIndex: 0,
      progressVisible: false,
      refresh: false,
      checkList: [],
      msForm: {
        printModel: ''
      },
      rules: {
        printModel: [{ required: true, message: '选择打印模板', trigger: ['change', 'blur'] }]
      },
      printer: [],
      modeList: []
    }
  },
  watch: {},
  computed: {
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'reservation-progress-index-content-image1' : 'reservation-progress-index-content-image2'
      return className
    },
    // 显示图片
    imageReview() {
      const pathUrl = this.success || this.isError ? require('@/assets/ico/img_successful.svg') : require('@/assets/ico/img_waiting.svg')
      return pathUrl
    },
    // 进度条
    percent() {
      return Number(
        new BigNumber(this.progressNum || 0)
          .div(new BigNumber(this.totalNum))
          .times(100)
          .toFormat(0) || 0
      )
    },
    // 完成
    success() {
      return this.progressNum === this.totalNum ? true : false
    },
    // 信息提示
    promptInfo() {
      return !this.success && !this.isError ? '信息导入中' : '信息导入完成'
    }
  },
  mounted() {
    this.printer = []
    this.getModeList()
  },
  methods: {
    setShow(file) {
      this.getModeList()
      this.progressVisible = true
      this.checkList = []
      this.refresh = true
      this.progressNum = 0
      this.progressIndex = 0
      this.submitList = JSON.parse(file.submitList)
      this.totalNum = this.submitList.length
      this.printer = []
      // 提交
      this.registerApi()
    },
    // 获取打印模板
    getModeList() {
      Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_43.key))
        .then(data => {
          this.modeList = [...data]
          this.$store.commit('ROUTER_LOADING', false)
          // 打印模板赋值默认值
          const defaultPrintModel = (this.modeList.find(e => e.ifDefault) && this.modeList.find(e => e.ifDefault).rid) || ''
          this.msForm.printModel = defaultPrintModel
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },

    // 递归调取接口
    async registerApi() {
      try {
        const data = await Tool.request(this)
        this.progressNum += 1
        this.isError = false
        // 打印预约单
        this.printer.push({
          bebhkId: data?.rid
        })
      } catch (err) {
        this.isError = true
        this.$msSystem.message(err, 'error')
      }
      if (this.progressIndex === this.submitList.length - 1) {
        this.progressNum = this.submitList.length
        return
      }
      this.progressIndex += 1
      this.registerApi()
    },
    // 流转单 打印/预览（二选一）
    clickChage(type) {
      // 取消勾选
      if (this.checkList.indexOf(type) !== -1) {
        this.checkList = []
      } else {
        this.checkList = []
        this.checkList.push(type)
      }
    },
    // 打印
    print() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.cancel()
          // 打印-预约单
          Tool.printer(this)
        }
      })
    },
    cancel() {
      this.progressVisible = false
      this.refresh = false
      this.$emit('refresh')
    }
  },
  beforeCreate() {
    // 清空数组
    this.submitList && this.submitList.splice(0, this.submitList.length)
  }
}
</script>

<style lang="less" scoped>
.reservation-progress-index {
  -webkit-app-region: drag !important;
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    padding: 0 12px;
    background: #22548c;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 16px 90px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    -webkit-app-region: no-drag !important;
    &-image1 {
      width: 60px;
      height: 60px;
    }
    &-image2 {
      width: 99px;
      height: 100px;
    }
    &-info {
      margin: 12px auto;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px;
      font-weight: 500;
      line-height: 14px;
      color: #374459;
      text-align: left;
    }
    &-success {
      margin: 22px auto;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px;
      font-weight: 500;
      line-height: 14px;
      color: #374459;
      text-align: left;
    }
    .ms-el-progress {
      width: 100% !important;
      margin-top: 12px;
    }
    .ms-checkbox-group {
      margin-bottom: 12px;
      text-align: center;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
  // 打印预览弹框
  /deep/.el-dialog__wrapper {
    top: 34px !important;
  }
}
</style>
