import CommonJs from '@/views/medical/js/common.js'

// 根据人群标记类型获取配对套餐列表
const getsignBhkSchList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    signTypeList: that.asignList.map(e => e.signType),
    crptId: (that.registrationPerCrpt && that.registrationPerCrpt.rid) || null,
    peTypes: that.registrationPeType.join(','),
    ifTransfer: that.ifTransfer || false,
    sexList: that.asignList.map(e => e.sex || '')
  }
  that.$msSystem.postJson(that.api + '/npe/getBhkschsignBhkSchList-1', data, true, true, getsignBhkSchListSuccess, that.error, that)
}
// 根据在岗状态+危害因素
const getBadrsnsignBadrsnList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    crptId: (that.registrationPerCrpt && that.registrationPerCrpt.rid) || '',
    peTypes: that.registrationPeType.join(','),
    ifTransfer: that.ifTransfer || false,
    workStateBadrsnList: that.origAsignList
  }
  that.$msSystem.postJson(that.api + '/npe/getBadrsnsignBadrsnList-1', data, true, true, getBadrsnsignBadrsnListSuccess, that.error, that)
}

export default { getsignBhkSchList, getBadrsnsignBadrsnList }

// 成功获取套餐
const getsignBhkSchListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    handlerBhkSchSighList(that, data.bhkschsignList || [])
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 体检信息处理
const handlerBhkSchSighList = (that, bhkList) => {
  that.bhkschsignList = []
  that.origAsignList.map(item => {
    const obj = { ...item }
    const obj1 = bhkList.find(e => e.signType === item.signType && e.sex === item.sex)
    // 过滤匹配的套餐
    obj.bhkschList = CommonJs.priorityBhkSch(that.registrationPeType, obj1?.bhkschList || null, that.ifTransfer)
    that.bhkschsignList.push(obj)
  })
  // 调用子组件方法，给默认套餐赋值
  that.$nextTick(() => {
    that.$refs.childrenMedicalCrowd.setBhkschsignList(that.bhkschsignList, 0)
  })
}

const getBadrsnsignBadrsnListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    data.bhkschsignList.forEach(item => {
      item.signTypeName = item.progName
    })
    that.bhkschsignList = data?.bhkschsignList?.length ? [...data.bhkschsignList] : []
    // 调用子组件方法，给默认套餐赋值
    that.$refs.childrenMedicalCrowd.setBadrsnsignBadrsnList(that.bhkschsignList, 0)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
