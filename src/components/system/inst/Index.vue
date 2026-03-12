<template>
  <!-- 仪器 -->
  <div class="inst-index" v-show="false">
    <serial-index ref="serialIndexRef" @setCallback="setCallback" @resultCallback="resultCallback" @setRepeat="setRepeat"></serial-index>
    <usb-index ref="usbIndexRef" :frequencyList="frequencyList" @setCallback="setCallback" @resultCallback="resultCallback"></usb-index>
  </div>
</template>

<script>
import SerialIndex from './serial/Index.vue'
import UsbIndex from './usb/Index.vue'
export default {
  name: 'InstIndex',
  components: { SerialIndex, UsbIndex },
  props: {
    frequencyList: { type: Array, default: () => [{ '500': '02' }, { '1000': '04' }, { '2000': '06' }, { '3000': '07' }, { '4000': '08' }, { '6000': '09' }] }
  },
  data() {
    return {
      api: this.$store.state.api
    }
  },
  created() {},
  mounted() {},
  computed: {},
  methods: {
    setCallback(state) {
      this.$emit('setCallback', state)
    },
    resultCallback(data) {
      this.$emit('resultCallback', data)
    },
    setRepeat() {
      this.$emit('setRepeat')
    },
    // 设置仪器编码
    // 外部调用
    setInstCode(instCode) {
      // 获取仪器对象
      this.$msSystem.get(this.api + '/npe/getInstByInstCode-1', { instCode: instCode }, true, true, this.instByInstCodeSuccess, this.error)
    },
    // 获取仪器对象成功
    instByInstCodeSuccess(data) {
      if (data.type === '00') {
        this.$refs['serialIndexRef'].setInst(data.inst)
        this.$refs['usbIndexRef'].setInst(data.inst)
      } else this.$emit('setCallback', 0)
    },
    // 串口send
    // 外部调用
    serialSend(orderType) {
      this.$refs['serialIndexRef'].serialSend(orderType)
    },
    // 自定义index.js的指令
    customIndexSerial() {
      const serialIndexRefRes = this.$refs['serialIndexRef'].customIndexSerial()
      if (serialIndexRefRes !== -1) return serialIndexRefRes

      const usbIndexRefRes = this.$refs['usbIndexRef'].customIndexSerial()
      if (usbIndexRefRes !== -1) return usbIndexRefRes

      // 返回
      return 1
    },
    // FGC人员数据
    setFGCDate(data) {
      this.$refs['serialIndexRef'].sendFGCData(data)
    },
    // 仪器销毁
    instBeforeDestroy() {
      this.$refs['serialIndexRef'].instBeforeDestroy()
      this.$refs['usbIndexRef'].instBeforeDestroy()
    },
    // 异常
    error() {
      this.$emit('setCallback', 0)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
