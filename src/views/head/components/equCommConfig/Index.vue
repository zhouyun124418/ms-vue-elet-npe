<template>
  <el-dialog custom-class="ms-dialog" title="设备通讯配置" width="400px" height="400px" :visible.sync="dialogVisible" :close-on-click-modal="true" @open="dialogVisibleOpen" @close="cancel" v-el-drag top="15vh">
    <el-form class="ms-form" style="padding-left: 20px;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="left" @submit.native.prevent>
      <el-form-item label="通讯服务安装包下载：" label-width="128px">
        <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-fir" icon="iconfont icon_op-download-F" @click="downloadZip">下载</el-button>
      </el-form-item>
      <el-form-item prop="port" label="端口：" label-width="50px" :rules="rules.port">
        <el-input class="ms-input" style="width: 250px !important;" v-model.trim="msForm.port" placeholder="13566" clearable @input="$msValidate.positiveInteger($data['msForm'], 'port')"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'EquCommConfig',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      baseUrl: this.$store.state.baseUrl,
      dialogVisible: false,
      msForm: {
        ip: '127.0.0.1',
        port: '13566'
      },
      rules: {
        port: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入端口号')
            },
            trigger: ['blur', 'change']
          }
        ]
      }
    }
  },
  created() {},
  mounted() {},
  computed: {},
  methods: {
    // 打开
    async dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
      // 获取磁盘缓存地址
      const httpValue = await this.$msJsStore.getJsStore('ms-ipc-wss')
      if (!httpValue) return
      // 获取ip 端口号
      const { ip, port } = this.intercept(httpValue)
      this.msForm = {
        ip,
        port
      }
    },

    // 通讯服务安装包下载
    downloadZip() {
      const filePath = `${this.baseUrl}zip/setup.zip?${this.$msSystem.uuid()}`
      this.$msSystem.downloadUrlFile(`通讯服务安装包.zip`, filePath)
    },
    // 确认提交
    confirm() {
      this.$refs.msForm.validate(async valid => {
        if (!valid) return
        const httpsValue = `wss://${this.msForm.ip}:${this.msForm.port}`
        // 设置磁盘缓存
        await this.$msJsStore.addJsStore([{ key: 'ms-ipc-wss', value: httpsValue }])
        // 刷新
        window.top.location.reload()
        this.dialogVisible = false
      })
    },
    // 关闭
    cancel() {
      this.msForm = {
        ip: '',
        port: ''
      }
      this.$refs.msForm.clearValidate()
      this.dialogVisible = false
    },
    // ip地址校验
    validatorIp(rule, value, callback) {
      if (!value || !value.trim()) return callback(new Error('请输入IP地址'))
      const reg = /^((?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d))$/
      if (!reg.test(value)) return callback(new Error('请输入正确的IP地址'))
      callback()
    },
    // 字符串截取ip和端口
    intercept(str) {
      const http = str.split(' ')[0].split('//')[1]
      const ip = http.split(':')[0]
      const port = http.split(':')[1]
      return { ip, port }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 20px 0 8px;
}
</style>

<style lang="less"></style>
