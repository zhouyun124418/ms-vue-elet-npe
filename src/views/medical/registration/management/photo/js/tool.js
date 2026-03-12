import { CodeEnum } from '@/assets/js/enum.js'

// 清空拍照图片
const resetPhotoInfo = that => {
  that.$nextTick(() => {
    // 重置拍照组件中的照片
    that.$refs.registerPortraitIndex && that.$refs.registerPortraitIndex.reset()
  })
  that.idcPhotoPath = ''
  that.livePhotoPath = ''
}

// 检索
const searchBhkTakePhoto = (that, flag) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  let data = {}
  if (that.msForm.bhkCode) {
    // 有体检编号，默认只传体检编号
    data.bhkCode = that.msForm.bhkCode
    data.currentPage = 1
  } else {
    data = {
      currentPage: that.currentPage,
      bhkCode: that.msForm.bhkCode || null,
      idc: that.msForm.idc || null,
      crptId: that.msForm.crptId || null,
      rcdDateStart: that.msForm.rcdDateStart || null,
      rcdDateEnd: that.msForm.rcdDateEnd || null,
      personNameLike: that.msForm.personNameLike || null,
      orgName: that.msForm.orgName || null,
      ifPhoto: that.msForm.ifPhoto.length && that.msForm.ifPhoto.length > 1 ? null : that.msForm.ifPhoto[0],
      orderColumn: that.msForm.orderColumn,
      orderFlag: that.msForm.orderFlag
    }
  }
  that.$msSystem.get(that.api + '/npe/getBhkTakePhotoList-1', data, true, true, searchBhkTakePhotoSuccess, that.error, { that, flag })
}

// 体检拍照提交接口
const submitPhoto = that => {
  if (that.routerLoading || !that.dataList.length) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: that.dataList[that.rowIndex].rid,
    photo: that.livePhotoPath,
    idcPhoto: that.idcPhotoPath
  }
  that.$msSystem.postJson(that.api + '/npe/updateBhkPhoto-1', data, true, true, submitPhotoSuccess, that.error, that)
}

// 获取本地磁盘缓存设置“只采集身份证照片”
const getStoreCollectConfig = async that => {
  // 获取本地磁盘缓存
  const ifIdCard = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_COLLECT_CONFIG.key)) || 'null')
  // 页面默认勾选“只采集身份证照片”
  if (ifIdCard) that.ifIdCard = ifIdCard
}

// 设置本地磁盘缓存，存储上一次勾选的“只采集身份证照片”
const setDefaultCollectConfig = async that => {
  // 设置磁盘缓存
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_COLLECT_CONFIG.key, value: JSON.stringify(that.ifIdCard) }])
}

export default { resetPhotoInfo, searchBhkTakePhoto, submitPhoto, getStoreCollectConfig, setDefaultCollectConfig }

// 获取检索列表
const searchBhkTakePhotoSuccess = (data, { that, flag }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.flag = false
    that.dataList = data.bhkList
    that.total = data.bhkCount
    that.pageSize = data.pageSize
    that.times = new Date().valueOf()
    // 设置人像采集组件照片显示
    if (!flag && data.bhkList.length) return that.$refs.registerPortraitIndex.setPhotoPath({ idcPhotoPath: that.dataList[that.rowIndex].idcPhoto, livePhotoPath: that.dataList[that.rowIndex].photo })
    // 查询不到身份证读卡人员信息
    if (flag && !data.bhkList.length) return that.$msSystem.message(`未查询到该人员的登记信息`, 'error')
    // 设置人像采集组件身份证照片显示
    if (flag && data.bhkList.length) {
      that.$refs.registerPortraitIndex.setIdcPhotoBase64((that.idcInfo && that.idcInfo.PhotoPath) || null)
      // 自动上传身份证照片
      // if (that.ifIdCard) return
      that.submitPhotoInfo()
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 保存成功
const submitPhotoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    if (that.ifRefresh) return that.currentChange(that.currentPage, false)
    that.$msSystem.message(`采集照片成功`, 'success')
    // 设置照片存储
    that.$set(that.dataList[that.rowIndex], 'photo', that.livePhotoPath)
    that.$set(that.dataList[that.rowIndex], 'idcPhoto', that.idcPhotoPath)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
