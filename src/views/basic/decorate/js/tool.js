import { CodeEnum } from '@/assets/js/enum.js'
import fileBase64List from './base64'

// 判断当前数据与修改后的数据是否相同
const compareParameterConfig = that => {
  const obj1 = {
    tjBhkschtypeExpList: handlerBhksch(that.originalForm.tjBhkschtypeExpList) || [],
    tbTjBaseparameterExp: {
      wxLogoPath: that.originalForm.tbTjBaseparameterExp.wxLogoPath || '',
      wxLoginLogoPath: that.originalForm.tbTjBaseparameterExp.wxLoginLogoPath || ''
    },
    tbTjWxpayExp: {
      rid: that.originalForm.tbTjWxpayExp.rid || '',
      wxWay: that.originalForm.tbTjWxpayExp.wxWay || '',
      payType: that.originalForm.tbTjWxpayExp.payType || '',
      wxAppid: that.originalForm.tbTjWxpayExp.wxAppid || '',
      wxSecret: that.originalForm.tbTjWxpayExp.wxSecret || '',
      wxSerialNumber: that.originalForm.tbTjWxpayExp.wxSerialNumber || '',
      wxApiv3Key: that.originalForm.tbTjWxpayExp.wxApiv3Key || '',
      wxMerchant: that.originalForm.tbTjWxpayExp.wxMerchant || '',
      wxApiCert: that.originalForm.tbTjWxpayExp.wxApiCert || '',
      encodingAesKey: that.originalForm.tbTjWxpayExp.encodingAesKey || '',
      wxChildAppid: that.originalForm.tbTjWxpayExp.wxChildAppid || '',
      wxChildMerchant: that.originalForm.tbTjWxpayExp.wxChildMerchant || ''
    },
    tbTjSpecialConfigExp: {
      ifSupportAddCombi: that.originalForm.tbTjSpecialConfigExp.ifSupportAddCombi,
      queId: that.originalForm.tbTjSpecialConfigExp.queId,
      baseCombiRid: that.originalForm.tbTjSpecialConfigExp.baseCombiRid,
      bhkitmcombiCodeList: that.originalForm.tbTjSpecialConfigExp.bhkitmcombiCodeList
    }
  }
  const obj2 = {
    tjBhkschtypeExpList: handlerBhksch(that.msForm.tjBhkschtypeExpList) || [],
    tbTjBaseparameterExp: {
      wxLogoPath: that.msForm.tbTjBaseparameterExp.wxLogoPath || '',
      wxLoginLogoPath: that.msForm.tbTjBaseparameterExp.wxLoginLogoPath || ''
    },
    tbTjWxpayExp: {
      rid: that.msForm.tbTjWxpayExp.rid || '',
      wxWay: that.msForm.tbTjWxpayExp.wxWay || '',
      payType: that.msForm.tbTjWxpayExp.payType || '',
      wxAppid: that.msForm.tbTjWxpayExp.wxAppid || '',
      wxSecret: that.msForm.tbTjWxpayExp.wxSecret || '',
      wxSerialNumber: that.msForm.tbTjWxpayExp.wxSerialNumber || '',
      wxApiv3Key: that.msForm.tbTjWxpayExp.wxApiv3Key || '',
      wxMerchant: that.msForm.tbTjWxpayExp.wxMerchant || '',
      wxApiCert: that.msForm.tbTjWxpayExp.wxApiCert || '',
      encodingAesKey: that.msForm.tbTjWxpayExp.encodingAesKey || '',
      wxChildAppid: that.msForm.tbTjWxpayExp.wxChildAppid || '',
      wxChildMerchant: that.msForm.tbTjWxpayExp.wxChildMerchant || ''
    },
    tbTjSpecialConfigExp: {
      ifSupportAddCombi: that.msForm.tbTjSpecialConfigExp.ifSupportAddCombi,
      queId: that.msForm.tbTjSpecialConfigExp.queId,
      baseCombiRid: that.msForm.tbTjSpecialConfigExp.baseCombiRid,
      bhkitmcombiCodeList: that.msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList
    }
  }
  return that.$msSm.md5(JSON.stringify(obj2)) === that.$msSm.md5(JSON.stringify(obj1))
}

// 获取本地辅助选择套餐分类图标地址
const getBasicIconUrl = () => {
  return fileBase64List
}

// 套餐分类排序
const commonlyPackageSave = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const tjBhkschtypeExpList = that.msForm.tjBhkschtypeExpList.map((e, index) => {
    e.num = index
    return e
  })
  that.$msSystem.postJson(
    that.api + '/npe/bhkschtypeSort-1',
    { tjBhkschtypeExpList },
    true,
    true,
    data => {
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.$store.commit('ROUTER_LOADING', false)
      // 更新套餐分类列表
      that.msForm.tjBhkschtypeExpList = data.bhkschtypeList || []
    },
    that.error
  )
}

// 获取微信小程序配置
const getWxConfig = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getBhkschtypeList-1', { currentPage: 1 }, true, true, getWxConfigSuccess, that.error, that)
}

// 获取图片上传uid
const getFileUploadUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, getFileUploadUidSuccess, that.error, that)
}

// 提交
const submitConfigInfo = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const params = handlerMsForm(that)
  that.$msSystem.postJson(that.api + '/npe/addOrModifyBhkschtype-1', params, true, true, submitConfigInfoSuccess, that.error, that)
}

// 判断图标是否是base64
const ifIconBase64 = file => {
  let flag = false
  if (!file) return flag
  flag = file.startsWith('data:image/jpeg;base64') ? true : false
  return flag
}

// 关闭提示
const bouncedPromptInfo = (that, type, rid) => {
  const message = type === 1 ? '请确认是否删除？' : type === 2 ? '请确认是否退出？' : ''
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      if (type === 1) return deleteBhkConfirm(that, rid)
      that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
    })
    .catch(() => {})
}

export default { compareParameterConfig, commonlyPackageSave, getFileUploadUid, getWxConfig, deleteBhkConfirm, getBasicIconUrl, submitConfigInfo, ifIconBase64, bouncedPromptInfo }

// 获取微信小程序配置
const getWxConfigSuccess = (data, that) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    // 初始值
    that.originalForm.tjBhkschtypeExpList = JSON.parse(JSON.stringify(data.bhkschtypeList || []))
    that.originalForm.tbTjBaseparameterExp = JSON.parse(JSON.stringify(data.baseparameter || {}))
    that.originalForm.tbTjSpecialConfigExp = JSON.parse(JSON.stringify(data.tbTjSpecialConfigExp || {}))
    that.originalForm.tbTjWxpayExp = JSON.parse(JSON.stringify(data.wxpay || {}))
    that.originalForm.tbTjWxpayExp.wxWay = ~~data?.wxpay?.wxWay || 2
    that.originalForm.tbTjWxpayExp.payType = ~~data?.wxpay?.payType || 1
    // 支付模式
    // form表单
    that.msForm.tjBhkschtypeExpList = data.bhkschtypeList || []
    that.msForm.tbTjBaseparameterExp = Object.assign(that.msForm.tbTjBaseparameterExp, data.baseparameter)
    that.msForm.tbTjSpecialConfigExp = Object.assign(that.msForm.tbTjSpecialConfigExp, data.tbTjSpecialConfigExp)
    that.msForm.tbTjWxpayExp = Object.assign(that.msForm.tbTjWxpayExp, data.wxpay)
    that.msForm.tbTjWxpayExp.wxWay = ~~data.wxpay.wxWay || 2
    that.msForm.tbTjWxpayExp.payType = ~~data.wxpay.payType || 1
    that.bhkitmcombiCodeStr = that.msForm.tbTjSpecialConfigExp.bhkitmcombiNames || ''
    // 设置loading、logo图标
    that.$refs['msUpload'] && that.$refs['msUpload'].setInitFilePathList([{ fileName: 'loading图标', filePath: (data.baseparameter && data.baseparameter.wxLogoPath) || '' }])
    that.$refs['msUploadLogo'] && that.$refs['msUploadLogo'].setInitFilePathList([{ fileName: '登录logo', filePath: (data.baseparameter && data.baseparameter.wxLoginLogoPath) || '' }])
  } else {
    that.$msSystem.message(data.mess, 'error')
    that.$store.commit('ROUTER_LOADING', false)
  }
}

// 获取图片上传UID成功
const getFileUploadUidSuccess = (data, that) => {
  if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
  that.$store.commit('ROUTER_LOADING', false)
  if (that.blobLoadUrl) {
    that.$refs['msUpload'].submit(data.uid)
  }
  if (that.blobLogoUrl) {
    that.$refs['msUploadLogo'].submit(data.uid)
  }
}

// 删除套餐分类
const deleteBhkConfirm = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.post(
    that.api + '/npe/deleteBhkschtype-1',
    { rid },
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.$msSystem.message(data.mess, 'success')
      // 更新配置
      getWxConfig(that)
    },
    that.error
  )
}

// 处理提交数据
const handlerMsForm = that => {
  const params = {
    tjBhkschtypeExpList: handlerBhksch(that.msForm.tjBhkschtypeExpList) || [],
    tbTjWxpayExp: {
      rid: that.msForm.tbTjWxpayExp.rid || null,
      wxChildAppid: '',
      wxChildMerchant: '',
      payType: that.msForm.tbTjWxpayExp.payType
    },
    tbTjSpecialConfigExp: that.msForm.tbTjSpecialConfigExp
  }

  params.tbTjWxpayExp = {
    ...params.tbTjWxpayExp,
    wxWay: that.msForm.tbTjWxpayExp.wxWay,
    wxAppid: that.msForm.tbTjWxpayExp.wxAppid,
    wxMerchant: that.msForm.tbTjWxpayExp.wxMerchant,
    wxSecret: that.msForm.tbTjWxpayExp.wxSecret,
    wxSerialNumber: that.msForm.tbTjWxpayExp.wxSerialNumber,
    wxApiv3Key: that.msForm.tbTjWxpayExp.wxApiv3Key,
    wxApiCert: that.msForm.tbTjWxpayExp.wxApiCert,
    encodingAesKey: that.msForm.tbTjWxpayExp.encodingAesKey
  }
  // 服务商模式
  if (that.msForm.tbTjWxpayExp.wxWay === 2) {
    params.tbTjWxpayExp.wxChildAppid = that.msForm.tbTjWxpayExp.wxChildAppid
    params.tbTjWxpayExp.wxChildMerchant = that.msForm.tbTjWxpayExp.wxChildMerchant
  }

  // 非saas化
  if (that.ifSaas === 'false') {
    params.tbTjBaseparameterExp = {
      rid: that.msForm.tbTjBaseparameterExp.rid || null,
      wxLogoPath: that.msForm.tbTjBaseparameterExp.wxLogoPath,
      wxLoginLogoPath: that.msForm.tbTjBaseparameterExp.wxLoginLogoPath,
      wxShareName: that.msForm.tbTjBaseparameterExp.wxShareName,
      wxShareLogoPath: that.msForm.tbTjBaseparameterExp.wxShareLogoPath
    }
  } else {
    params.tbTjBaseparameterExp = {
      rid: that.msForm.tbTjBaseparameterExp.rid || null,
      wxLogoPath: that.msForm.tbTjBaseparameterExp.wxLogoPath,
      wxLoginLogoPath: that.msForm.tbTjBaseparameterExp.wxLoginLogoPath,
      wxShareName: that.msForm.tbTjBaseparameterExp.wxShareName,
      wxShareLogoPath: that.msForm.tbTjBaseparameterExp.wxShareLogoPath
    }
  }

  return params
}

// 处理套餐分类提交数据
const handlerBhksch = arr => {
  if (!arr.length) return
  const newArr = []
  arr.map((e, index) => {
    newArr.push({
      rid: e.rid || null,
      bhkschtypeName: e.bhkschtypeName || '',
      bhkschtypePic: e.bhkschtypePic || '',
      num: index + 1
    })
  })
  return newArr
}

// 提交成功
const submitConfigInfoSuccess = (data, that) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$msSystem.message(data.mess, 'success')
    // 恢复初始值
    that.blobLoadUrl = ''
    that.blobLogoUrl = ''
    that.msForm.tbTjWxpayExp.wxChildAppid = ''
    that.msForm.tbTjWxpayExp.wxChildMerchant = ''
    getWxConfig(that)
  } else {
    that.$msSystem.message(data.mess, 'error')
    that.$store.commit('ROUTER_LOADING', false)
  }
}
