<template>
  <!-- 串口 -->
  <div class="serial-index">
    <ms-ipc :ref="wsSerialRef" @message="wsSerial"></ms-ipc>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import Xeta000 from './xeta000/index.js'
import Ad104 from './ad104/index.js'
export default {
  name: 'SerialIndex',
  data() {
    return {
      wsSerialRef: 'wsSerialRef',
      // 仪器对象
      inst: undefined,
      // 接收内容
      receiveStr: '',
      // 接收状态 0、接收中 1、接收完成
      receiveState: 1,
      count: 0,
      isStart: false,
      isRepeat: false
    }
  },
  created() {},
  mounted() {},
  computed: {},
  methods: {
    // 串口数据
    wsSerial(message) {
      const result = message

      // open
      if (result['operate'] === 'open') {
        if (result['state'] == '0' || result['state'] == '2' || result['state'] == '3') return this.$emit('setCallback', 0)
        return this.$emit('setCallback', this.serialInitCallback())
      }

      // send
      if (result['operate'] === 'send' && (result['state'] == '0' || result['state'] == '2' || result['state'] == '3') && !this.isRepeat) return this.$emit('setCallback', 0)

      // AD104专用
      if (this.inst?.instModel === 'AD104') {
        if (result['operate'] === 'result') {
          this.isStart = true
          this.count = 0
        }

        if (this.isStart) {
          if (result['operate'] !== 'result') this.count++

          if (this.count > 20) {
            // 串口close
            this.isStart = false
            this.count = 0
            this.isRepeat = true

            this.instBeforeDestroy()
          }
        }
      }
      // 关闭后重连
      if (result['operate'] === 'close' && result['state'] == '1' && this.isRepeat) {
        this.isRepeat = false
        setTimeout(() => {
          this.$emit('setRepeat')
        }, 500)
      }

      // result
      if (result['operate'] === 'result') return this.instData(result['content'])
    },
    // 数据接收
    instData(str) {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return

      // 电测听XETA000
      const xeta000Res = Xeta000.serial(this, str)
      if (xeta000Res !== -1) return

      // 电测听AD104
      const ad104Res = Ad104.serial(this, str)
      if (ad104Res !== -1) return

      // 没有关联项目，则退出
      if (this.inst.instbhkitmList.length === 0) return
      // 串口解析
      this.serialBhkitm(str)
    },
    // 串口解析
    serialBhkitm(str) {
      // 有无开始符和结束符
      const ifStartChar = this.inst.serialInfo.startChar !== undefined && this.inst.serialInfo.startChar !== null && this.inst.serialInfo.startChar.length > 0
      const ifEndChar = this.inst.serialInfo.endChar !== undefined && this.inst.serialInfo.endChar !== null && this.inst.serialInfo.endChar.length > 0
      // 有无分割符
      const ifSepaChar = this.inst.serialInfo.sepaChar !== undefined && this.inst.serialInfo.sepaChar !== null && this.inst.serialInfo.sepaChar.length > 0

      // 如果有开始符和结束符
      let startCharIndex = 0
      let endCharIndex = 0
      let endCharLength = 0
      if (ifStartChar && ifEndChar) {
        startCharIndex = str.indexOf(this.inst.serialInfo.startChar)
        endCharIndex = str.indexOf(this.inst.serialInfo.endChar)
        endCharLength = this.inst.serialInfo.endChar.length
      }

      // 如果有开始符和结束符，既有开始符又有结束符
      if (ifStartChar && ifEndChar && startCharIndex !== -1 && endCharIndex !== -1) {
        if (startCharIndex > endCharIndex) return
        if (this.receiveState === 1) {
          this.receiveStr = str.substring(startCharIndex, endCharIndex + endCharLength)
        } else {
          this.receiveStr = this.receiveStr + str.substring(0, endCharIndex + endCharLength)
          this.receiveState = 1
        }
      }

      // 如果有开始符和结束符，只有开始符
      if (ifStartChar && ifEndChar && startCharIndex !== -1 && endCharIndex === -1) {
        if (this.receiveState === 1) {
          this.receiveState = 0
          this.receiveStr = str.substring(startCharIndex)
        } else {
          this.receiveStr = this.receiveStr + str
        }
      }

      // 如果有开始符和结束符，只有结束符
      if (ifStartChar && ifEndChar && startCharIndex === -1 && endCharIndex !== -1) {
        if (this.receiveState === 1) return
        this.receiveStr = this.receiveStr + str.substring(0, endCharIndex + endCharLength)
        this.receiveState = 1
      }

      // 如果有开始符和结束符，不存在开始符和结束符
      if (ifStartChar && ifEndChar && startCharIndex === -1 && endCharIndex === -1) {
        if (this.receiveState === 1) return
        this.receiveStr = this.receiveStr + str
      }

      // 如果有开始符和结束符
      if (ifStartChar && ifEndChar && this.receiveState === 0) return

      // 没有开始符或结束符
      if (!ifStartChar || !ifEndChar) this.receiveStr = str
      // 解析
      if (this.receiveStr === '') return
      const strList = []
      // 如果有分割符
      if (ifSepaChar) {
        strList.push(...this.receiveStr.split(this.inst.serialInfo.sepaChar))
      } else {
        strList.push(this.receiveStr)
      }
      // 判断肺功能仪器型号是否- FGC
      let ifFGC = false
      let ifFGC_A = false
      if (this.inst.instType === CodeEnum.INSTRUMENT_LUNG.key && this.inst.instModel === 'FGC') ifFGC = true
      if (this.inst.instType === CodeEnum.INSTRUMENT_LUNG.key && this.inst.instModel === 'FGC-A+') ifFGC_A = true
      this.bhkitm(strList, this.inst.serialInfo.ifHex, ifFGC, ifFGC_A)
    },
    // 项目解析
    bhkitm(strList, ifHex, ifFGC, ifFGC_A) {
      // 如果数组为空，则退出
      if (strList === undefined || strList === null || strList.length === 0) return
      const bhkitmList = []
      for (let i = 0, length = this.inst.instbhkitmList.length; i < length; i++) {
        if (this.inst.instbhkitmList[i].idxNum >= strList.length) continue
        // 项目值
        let bhkitmValue = ''
        bhkitmValue = this.bhkitmValue(this.inst.instbhkitmList[i], strList[this.inst.instbhkitmList[i].idxNum], ifHex, ifFGC, ifFGC_A)
        if (bhkitmValue === undefined || bhkitmValue === null || bhkitmValue.trim() === '') continue
        // 封装对象
        const bhkitm = {}
        bhkitm.bhkitmId = this.inst.instbhkitmList[i].fkByBhkitmId.rid
        bhkitm.bhkitmValue = bhkitmValue
        bhkitmList.push(bhkitm)
      }
      if (bhkitmList.length === 0) return
      this.$emit('resultCallback', bhkitmList)
    },
    // 项目值
    bhkitmValue(instbhkitm, str, ifHex, ifFGC, ifFGC_A) {
      // 1、字符串 2、数字 3、图片 4、文件
      // -------------------------------
      if (instbhkitm.dataType !== 1 && instbhkitm.dataType !== 2) return
      // 如果取值长度为空，则退出
      if (instbhkitm.valLen === undefined || instbhkitm.valLen === null || instbhkitm.valLen <= 0) return
      // 1、起始取值索引位 2、定位串
      if (instbhkitm.startType === 1 && (instbhkitm.startIdxBit === undefined || instbhkitm.startIdxBit === null || instbhkitm.startIdxBit < 0)) return
      if (instbhkitm.startType === 2 && (instbhkitm.posStr === undefined || instbhkitm.posStr === null || instbhkitm.posStr.trim() === '')) return
      // 值
      let bhkitmValue = str
      // 如果是「起始取值索引位」
      // FGC-A+ 特殊解析 29 30 4
      if (instbhkitm.startType === 1 && ifFGC_A) return bhkitmValue.split(',')[instbhkitm.startIdxBit]
      if (instbhkitm.startType === 1 && !ifFGC) {
        const strHex = ifHex ? str.split(' ').join('') : str
        bhkitmValue = strHex.substring(instbhkitm.startIdxBit, instbhkitm.startIdxBit + instbhkitm.valLen).trim()
      } else if (instbhkitm.startType === 1 && ifFGC) {
        const arr = str.split(' ')
        const idx = ~~(instbhkitm.startIdxBit / 2)
        const valLen = instbhkitm.valLen
        const idxLen = valLen / 2
        let value = ''
        for (let i = 0; i < idxLen; i++) {
          value += arr[idx + i]
        }
        bhkitmValue = value
      }
      // 如果是「定位串」
      else {
        const posStrIndex = str.indexOf(instbhkitm.posStr)
        if (posStrIndex === -1) return
        bhkitmValue = str.substring(posStrIndex + instbhkitm.posStr.length, posStrIndex + instbhkitm.posStr.length + instbhkitm.valLen).trim()
      }
      // 如果是「十六进制」
      if (ifHex && !ifFGC) bhkitmValue = this.hex16ToStr(bhkitmValue, ' ')
      // 如果是「数字」，需要「保留小数位」
      if (instbhkitm.dataType === 2) {
        const coefficient = instbhkitm.coefficient === undefined || instbhkitm.coefficient === null || instbhkitm.coefficient <= 0 ? 1 : new BigNumber(instbhkitm.coefficient)
        const keepPlace = (ifHex && !ifFGC) || instbhkitm.keepPlace === undefined || instbhkitm.keepPlace === null || instbhkitm.keepPlace < 0 ? 0 : instbhkitm.keepPlace
        if (ifFGC) {
          // 肺功能FGC特殊处理
          const newChar = '.'
          const rawStr = new BigNumber(bhkitmValue / coefficient).toFormat()
          bhkitmValue = `${rawStr.slice(0, rawStr.length - keepPlace)}${newChar}${rawStr.slice(rawStr.length - keepPlace)}`
        } else {
          bhkitmValue = new BigNumber(bhkitmValue / coefficient).toFormat(keepPlace)
        }
      }
      return bhkitmValue
    },
    // 16进制转换成10进制
    hex16ToStr(hex16, split) {
      if (hex16 === undefined || hex16 === null) return null
      hex16 = String(hex16)
      const hex16List = hex16.split(split)
      const strList = []
      for (let i = 0, length = hex16List.length; i < length; i++) {
        strList[i] = parseInt(hex16List[i], 16)
      }
      return strList.join('')
    },
    // 发送FGC人员数据
    sendFGCData(data) {
      this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: this.inst.serialInfo.serialCom, cmd: data })
      setTimeout(() => {
        this.$msSystem.message('推送成功', 'success')
      }, 100)
    },
    // 设置仪器
    // 外部调用
    setInst(inst) {
      // 仪器销毁
      this.instBeforeDestroy()
      // 如果仪器对象为空，或连接类型非串口，则退出
      if (inst === undefined || inst.conType !== 1 || inst.serialInfo === undefined) return
      // 仪器赋值
      this.inst = inst
      // 发送方式
      let hexStr = 0
      if (this.inst.instModel === 'AD104' || this.inst?.serialInfo?.ifHex) hexStr = 1
      // 打开串口
      this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'open', comName: this.inst.serialInfo.serialCom, Buterate: this.inst.serialInfo.serialButerate, Parity: this.inst.serialInfo.serialParity, byteSize: this.inst.serialInfo.serialByte, stopBits: this.inst.serialInfo.serialStop, rtsControl: this.inst.serialInfo.rts, outxFlow: this.inst.serialInfo.outx ? 1 : 0, inxFlow: this.inst.serialInfo.inx ? 1 : 0, hexStr })
    },
    // 串口初始化的回调
    serialInitCallback() {
      // 电测听XETA000
      const xeta000Res = Xeta000.init(this)
      if (xeta000Res !== -1) return xeta000Res

      // 电测听ad104
      const ad104Res = Ad104.init(this)
      if (ad104Res !== -1) return ad104Res

      // 如果没有指令，则退出
      if (!this.inst.serialInfo.ifOrder || this.inst.serialInfo.serialOrderList.length === 0) return 1
      // 如果没有「握手指令」指令，则退出
      const serialOrder = this.inst.serialInfo.serialOrderList.find(data => {
        return data.orderType === 1
      })
      if (serialOrder === undefined) return 1
      // 发送「握手指令」指令
      this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: this.inst.serialInfo.serialCom, cmd: serialOrder.serialOrder })
      // 返回
      return 1
    },
    // 串口send
    // 指令需要每个两个字符之间用空格切割，并且是16进制
    // orderType：3、开始指令 4、停止指令 5、查询指令
    // 外部调用
    serialSend(orderType) {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return
      // 如果没有指令，则退出
      if (!this.inst.serialInfo.ifOrder || this.inst.serialInfo.serialOrderList.length === 0) return
      // 如果没有指令，则退出
      const serialOrder = this.inst.serialInfo.serialOrderList.find(data => {
        return data.orderType === orderType
      })
      if (serialOrder === undefined) return
      // 发送指令
      this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: this.inst.serialInfo.serialCom, cmd: serialOrder.serialOrder })
    },
    // 自定义index.js的指令
    customIndexSerial() {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return -1

      // 电测听XETA000
      const xeta000Res = Xeta000.custom(this)
      if (xeta000Res !== -1) return xeta000Res

      // 电测听AD104
      const ad104Res = Ad104.custom(this)
      if (ad104Res !== -1) return ad104Res

      // 返回
      return 1
    },
    // 串口beforeDestroy
    serialBeforeDestroy() {
      // 如果仪器对象为空，则退出
      if (this.inst === undefined) return
      // 如果有「注销指令」指令，则执行
      if (this.inst.serialInfo.ifOrder && this.inst.serialInfo.serialOrderList.length > 0) {
        const serialOrder = this.inst.serialInfo.serialOrderList.find(data => {
          return data.orderType === 2
        })
        if (serialOrder !== undefined) this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: this.inst.serialInfo.serialCom, cmd: serialOrder.serialOrder })
      }
      // 串口close
      this.$refs[this.wsSerialRef] && this.$refs[this.wsSerialRef].send({ apuType: 'COM', operate: 'close', comName: this.inst.serialInfo.serialCom })
      // 仪器对象清空
      this.inst = undefined
    },
    // 仪器销毁
    instBeforeDestroy() {
      this.receiveStr = ''
      this.receiveState = 1
      // 串口beforeDestroy
      this.serialBeforeDestroy()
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
