<template>
  <!-- USB -->
  <div class="usb-index">
    <ms-ipc :ref="wsUsbRef" @message="wsUsb"></ms-ipc>
  </div>
</template>

<script>
import Ad226 from './ad226/index.js'
import Ma51 from './ma51/index.js'
export default {
  name: 'UsbIndex',
  props: {
    // ad266专用
    frequencyList: { type: Array, default: () => [{ '500': '02' }, { '1000': '04' }, { '2000': '06' }, { '3000': '07' }, { '4000': '08' }, { '6000': '09' }] }
  },
  data() {
    return {
      wsUsbRef: 'wsUsbRef',
      // 仪器对象
      inst: undefined
    }
  },
  created() {},
  mounted() {},
  computed: {},
  methods: {
    // USB数据
    wsUsb(message) {
      const result = message

      // open
      if (result['operate'] === 'open') {
        if (result['state'] == '0') return this.$emit('setCallback', 0)
        return this.$emit('setCallback', this.usbInitCallback())
      }

      // send
      if (result['operate'] === 'send' && result['state'] == '0') return this.$emit('setCallback', 0)

      // result
      if (result['operate'] === 'result') return this.instData(result['content'])
    },
    // 数据接收
    instData(str) {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return

      // 电测听AD226
      const ad226Res = Ad226.usb(this, str)
      if (ad226Res !== -1) return

      // 电测听MA51
      const ma51Res = Ma51.usb(this, str)
      if (ma51Res !== -1) return
    },
    // 设置仪器
    // 外部调用
    setInst(inst) {
      // 仪器销毁
      this.instBeforeDestroy()
      // 如果仪器对象为空，或连接类型非USB，则退出
      if (inst === undefined || inst.conType !== 6 || inst.instusb === undefined) return
      // 仪器赋值
      this.inst = inst
      // 打开USB
      this.$refs[this.wsUsbRef] && this.$refs[this.wsUsbRef].send({ apuType: 'USB', operate: 'open', FriendName: this.inst.instusb.friendname, NameSymbolic: this.inst.instusb.namesymbolic })
    },
    // USB初始化的回调
    usbInitCallback() {
      // 电测听AD226
      const ad226Res = Ad226.init(this)
      if (ad226Res !== -1) return ad226Res

      // 电测听MA51
      const ma51Res = Ma51.init(this)
      if (ma51Res !== -1) return ma51Res

      // 返回
      return 1
    },
    // 自定义index.js的指令
    customIndexSerial() {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return -1

      // 电测听AD226
      const ad226Res = Ad226.custom(this)
      if (ad226Res !== -1) return ad226Res

      // 电测听MA51
      const ma51Res = Ma51.custom(this)
      if (ma51Res !== -1) return ma51Res

      // 返回
      return 1
    },
    // USB 关闭
    usbBeforeDestroy() {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return

      // 电测听AD226
      const ad226Res = Ad226.close(this)
      if (ad226Res !== -1) return

      // 电测听MA51
      const ma51Res = Ma51.close(this)
      if (ma51Res !== -1) return
    },
    // 仪器销毁
    instBeforeDestroy() {
      // USB beforeDestroy
      this.usbBeforeDestroy()
    }
  },
  beforeDestroy() {
    // 仪器销毁
    this.instBeforeDestroy()
  }
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
