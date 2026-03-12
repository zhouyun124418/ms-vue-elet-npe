<template>
  <div class="registration-management-progress-index">
    <el-dialog custom-class="ms-dialog" title="信息导入" width="600px" :visible.sync="progressVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancel">
      <ms-scrollbar-y ref="msScrollbarY" style="width: 100%; height: calc(100% - 34px)">
        <div class="registration-management-progress-index-content">
          <div :class="imageReviewClass">
            <img :src="imageReview" alt="" />
          </div>
          <div class="registration-management-progress-index-content-info">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
          <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
          <div>
            <el-form v-if="success" class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; ">
              <el-form-item label-width="72px" label="流转单：">
                <div style="display: flex; align-items: center;">
                  <el-checkbox-group v-model="checkList">
                    <el-checkbox class="ms-checkbox" :label="1" @click.native.prevent="clickChage(1)">打印</el-checkbox>
                    <el-checkbox class="ms-checkbox" :label="2" @click.native.prevent="clickChage(2)">预览</el-checkbox>
                  </el-checkbox-group>
                  <el-divider direction="vertical"></el-divider>
                  <el-checkbox class="ms-checkbox" v-model="msForm.printCode">条码</el-checkbox>
                  <el-checkbox class="ms-checkbox" v-model="msForm.checkOrder" v-if="ifProfession">检查单-职业</el-checkbox>
                </div>
              </el-form-item>
              <div v-if="checkList.length">
                <el-form-item label-width="72px" label="打印模板：" prop="printModel">
                  <!-- 流转单打印模板 -->
                  <select-order ref="selectOrder" @eventChange="eventChangeOrder"></select-order>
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
import Tool from './js/tool'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import SelectOrder from '../components/select0rder/Index.vue'
export default {
  name: 'RegistrationProgressIndex',
  components: { SelectOrder },
  data() {
    return {
      api: this.$store.state.api,
      checkList: [],
      totalNum: 1,
      progressNum: 0,
      printer: [],
      msForm: {
        printCode: null,
        printModel: '',
        checkOrder: null
      },
      rules: {
        printModel: [{ required: true, message: '选择打印模板', trigger: ['change', 'blur'] }]
      },
      submitList: [],
      isError: false,
      title: '信息导入',
      layout: '',
      progressIndex: 0,
      progressVisible: false,
      refresh: false,
      ifProfession: false
    }
  },
  watch: {
    checkList: {
      handler(v) {
        // 设置本地磁盘缓存（打印设置）
        Tool.setDefaultPrintConfig(this)
      },
      deep: true
    },
    // 条码
    'msForm.printCode': {
      handler() {
        // 设置本地磁盘缓存（条码打印设置）
        Tool.setDefaultPrintBarcodeConfig(this)
      }
    }
  },
  computed: {
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'registration-management-progress-index-content-image1' : 'registration-management-progress-index-content-image2'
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
  beforeCreate() {},
  mounted() {
    // 获取打印配置（本地磁盘缓存）
    Tool.getStorePrintconfig(this)
    this.printer = []
  },
  beforeDestroy() {},
  methods: {
    setShow(file) {
      this.progressVisible = true
      this.refresh = true
      this.progressNum = 0
      this.progressIndex = 0
      this.submitList = JSON.parse(file.submitList)
      this.totalNum = this.submitList.length
      this.printer = []
      // 获取体检类型（是否包含职业|放射）
      this.ifProfession = Tool.getPeType(this.submitList)
      // 提交
      this.registerApi()
    },
    // 递归调取接口
    async registerApi() {
      try {
        const data = await Tool.request(this)
        this.progressNum += 1
        this.isError = false
        // 打印流转单-条码
        this.printer.push({
          bhkId: data.bhkId,
          bhkCode: data.bhkCode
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
    // 获取打印模板
    eventChangeOrder() {
      this.msForm.printModel = (this.$refs.selectOrder && this.$refs.selectOrder.getSelectModel()) || ''
    },
    // 打印
    print() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.title = '流转单预览'
          this.layout = 'minimize, maximize'
          this.cancel()
          // 打印-流转单、条码
          Tool.printer(this)
        }
      })
    },
    cancel() {
      this.progressVisible = false
      this.refresh = false
      this.$emit('refresh')
    }
  }
}
</script>

<style lang="less" scoped>
.registration-management-progress-index {
  -webkit-app-region: no-drag !important;
  &-tip {
    position: relative;
    z-index: 10000;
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
}
</style>
