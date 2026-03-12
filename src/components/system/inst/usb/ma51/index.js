import { MsBases } from 'ms-vue-elet'
/**
 * @description MA51仪器指令集
 */
// 初始化
const initOrder = ['01 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00']
// 收到指令后响应
const responseOrder = ['0B 27 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00']
// 关闭
const closeOrder = ['06 27 02 30 30 1F 30 30 1F 30 01 4F 4C 44 49 30 30 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00']

// ear：0左耳、1右耳; type：0气导、1骨导; frequency：频率; decibel：分贝; shield：屏蔽; show：是否显示信号; set：是否确定
const defaultSign = { ear: 1, frequency: 1000, decibel: 30 }
const sign = {}

let isSGRS01 = false
let SGRS01List = []

// 适配仪器类型和型号
const inst = { instType: '10370004', instModel: 'MA51' }

// send 指令
const sendOrder = (that, orderList) => {
  orderList.forEach(item => {
    that.$refs[that.wsUsbRef] && that.$refs[that.wsUsbRef].send({ apuType: 'USB', operate: 'send', cmd: item })
  })

  return 1
}

// USB初始化
// 返回状态：-1 0 1
const init = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  signReset()
  sendOrder(that, initOrder)

  sign.show = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// USB解析
const usb = (that, str) => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1
  if (str === undefined || str === null || str.length === 0 || str.includes('06 27')) return 1
  str = str.trim()
  // 初始化
  if (str === '01 00 00 40 00 00 00 40 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00') return sendOrder(that, ['06 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 31 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00'])
  if (str === '0B 27 02 30 30 1F 30 31 1F 30 01 47 44 49 44 30 31 1F 4D 41 34 31 1F 31 35 2E 31 34 2E 30 2E 30') return sendOrder(that, responseOrder)
  if (str === '0B 27 1F 30 30 30 30 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00') return sendOrder(that, [...responseOrder, '06 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 33 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00'])
  if (str === '0B 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 33 1F 4D 61 69 63 6F 1F 31 1F 4D 41 34 31 1F 31') return sendOrder(that, responseOrder)
  if (str === '0B 27 35 2E 31 34 2E 30 2E 30 1F 30 30 30 30 1F 31 30 35 34 1F 31 30 1F 30 31 30 30 1F 31 1F 31') return sendOrder(that, responseOrder)
  if (str === '0B 27 1F 30 1F 30 1F 31 1F 30 1F 31 1F 32 1F 30 1F 30 1F 30 1F 30 1F 30 1F 30 1F 30 1F 30 04 00') return sendOrder(that, [...responseOrder, '06 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 34 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00'])
  if (str === '0B 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 34 1F 1F 32 1F 30 1F 30 1F 30 1F 30 04 00 00 00') return sendOrder(that, [...responseOrder, '06 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 35 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00'])
  if (str === '0B 27 02 30 30 1F 30 30 1F 30 01 47 44 49 44 30 35 1F 30 30 1F 30 31 1F 30 32 1F 30 34 1F 30 35') return sendOrder(that, responseOrder)
  if (str === '0B 27 1F 30 36 1F 30 37 1F 30 38 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00') return sendOrder(that, [...responseOrder, '06 27 02 30 30 1F 30 30 1F 30 01 4F 4C 45 4E 30 31 04 00 00 00 00 00 00 00 00 00 00 00 00 00 00'])
  if (str === '0B 27 02 30 30 1F 30 30 1F 30 01 4F 4C 45 4E 30 31 1F 30 30 04 00 00 00 00 00 00 00 00 00 00 00') return sendOrder(that, responseOrder)
  if (str === '0B 27 02 30 30 1F 30 30 1F 30 01 41 54 4D 49 30 30 1F 32 1F 31 04 00 00 00 00 00 00 00 00 00 00') return sendOrder(that, responseOrder)

  const strList = str.split(' ')
  const maicoStr = MsBases.hex16ToStr(strList.slice(11, 17).join(' '), ' ')

  parse(that, maicoStr, strList)

  return 1
}

// 自定义index.js的指令
// 新建测试人员
const custom = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  signReset()
  sendOrder(that, responseOrder)
  return 1
}

// USB关闭
const close = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  sendOrder(that, closeOrder)
  // 仪器对象清空
  that.inst = undefined
  return 1
}

export default { init, usb, custom, close }

// 解析
const parse = (that, maicoStr, strList) => {
  // 左右耳、气导骨导、屏蔽
  if (maicoStr === 'SGRS01') {
    isSGRS01 = true
    SGRS01List = []
  }
  if (isSGRS01) {
    SGRS01List = [...SGRS01List, ...strList]
    if (strList.includes('04')) isSGRS01 = false

    if (!isSGRS01) {
      // 屏蔽
      sign.shield = SGRS01List[31] === '32' || SGRS01List[39] === '32'
      // 右耳
      if (SGRS01List[31] === '31') {
        sign.ear = 1
        sign.type = SGRS01List[36] === '34' || SGRS01List[36] === '35' ? 1 : 0
      }
      // 左耳
      else if (SGRS01List[39] === '31') {
        sign.ear = 0
        sign.type = SGRS01List[42] === '34' || SGRS01List[42] === '35' ? 1 : 0
      }

      sign.show = true
      sign.set = false
      that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))
    }

    sendOrder(that, responseOrder)
    return 1
  }
  // 分贝、频率
  if ((sign.ear === 0 && maicoStr === 'GTR000') || (sign.ear === 1 && maicoStr === 'GTL000')) return idbfhz(that, strList)

  sendOrder(that, responseOrder)
}

const idbfhz = (that, strList) => {
  const decibel = MsBases.hex16ToStr(strList.slice(25, 28).join(' '), ' ')
  const frequency = MsBases.hex16ToStr(strList.slice(19, 23).join(' '), ' ')

  sign.decibel = Number(decibel) - 10
  sign.frequency = Number(frequency)
  sign.show = true
  sign.set = strList[7] !== '31'
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  sendOrder(that, responseOrder)

  return 1
}

// 初始化信号点
const signReset = () => {
  isSGRS01 = false
  SGRS01List = []
  sign.ear = defaultSign.ear
  sign.type = 0
  sign.frequency = defaultSign.frequency
  sign.decibel = defaultSign.decibel
  sign.shield = false
  sign.show = false
  sign.set = false
}
