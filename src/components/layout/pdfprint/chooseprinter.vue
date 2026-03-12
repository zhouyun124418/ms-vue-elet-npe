<template>
  <div>
    <el-dialog custom-class="ms-dialog" :title="'选择' + title + '打印机'" width="50%" :append-to-body="false" :modal-append-to-body="false" :visible.sync="chooseprinter" :close-on-click-modal="false" v-el-drag>
      <ms-ipc ref="wsPrintsRef" @message="wsPrints"></ms-ipc>
      <div class="ms-form printer" style="display: flex;flex-direction:column;align-items: center;justify-content: space-around;">
        <img src="@/assets/ico/img_printer.svg" width="100" />
        <el-form ref="msForm" :model="msForm" :rules="rules" label-position="right" label-width="110px" :inline="true">
          <div class="printerdialog" style="display:flex;flex-direction:column;">
            <el-form-item label="请选择打印机" prop="deviceName">
              <el-select class="ms-select printer-select" style="width:268px!important;" popper-class="ms-select-popper" v-model="msForm.deviceName" placeholder="请选择" clearable>
                <el-option v-for="(item, index) in printerlist" :key="index" :label="item" :value="item"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="打印类型" prop="model">
              <el-radio-group v-model="msForm.model">
                <el-radio class="ms-radio" label="simplex">单面打印</el-radio>
                <el-radio class="ms-radio" label="duplexlong">双面打印(长)</el-radio>
                <el-radio class="ms-radio" label="duplexshort">双面打印(短)</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="打印模式" prop="type">
              <el-radio-group v-model="msForm.type">
                <el-radio class="ms-radio" label="landscape">横向</el-radio>
                <el-radio class="ms-radio" label="portrait">纵向</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="chooseprinter = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="getprinter">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'Chooseprinter',
  props: {
    title: {
      type: String,
      default: ''
    }
  },
  // 定义属性
  data() {
    return {
      msForm: {
        deviceName: '',
        model: 'simplex', //simplex:单面打印、duplexlong:双面打印（长）、duplexshort:双面打印（短）
        type: 'portrait'
      },
      chooseprinter: false,
      printerlist: [],
      rules: {
        deviceName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择打印机')
            },
            trigger: 'blur'
          }
        ],
        model: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择打印类型')
            },
            trigger: 'change'
          }
        ],
        type: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择打印模式')
            },
            trigger: 'change'
          }
        ]
      }
    }
  },
  // 方法集合
  methods: {
    async showprinter(obj = {}) {
      if (obj.reportType) {
        this.msForm.reportType = obj.reportType
        //根据reportType获取打印机,打印类型，打印模式
        let report = JSON.parse(await this.$msJsStore.getJsStore(obj.reportType))
        if (report) {
          this.msForm.deviceName = report.deviceName || ''
          this.msForm.model = report.model || ''
          this.msForm.type = report.type || ''
        }
      }
      this.chooseprinter = true
      //获取本机所有打印机
      this.$nextTick(() => {
        this.$refs['wsPrintsRef'] && this.$refs['wsPrintsRef'].send({ apuType: 'PRN', operate: 'printer-list' })
      })
    },
    wsPrints(message) {
      this.printerlist = message['content'] || []
    },
    //设置打印机
    getprinter() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.chooseprinter = false
          this.$emit('checkedprinter', this.msForm)
        }
      })
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style scoped></style>
