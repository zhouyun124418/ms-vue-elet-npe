import { CodeEnum } from '@/assets/js/enum.js'

let _this

// 设置_this
const setThat = that => {
  _this = that
}

// talle表头
const tableHeadList = () => {
  return [
    { prop: 'num', label: '序号', width: '60', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'labelCode', label: '标签编码', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'labelName', label: '标签名称', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'labelType', label: '类型', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'labelColor', label: '颜色', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'rmk', label: '操作', width: '100', headerAlign: 'left', align: 'left', resizable: true }
  ]
}

// 标签类型（枚举）
const labelTypeList = () => {
  const types = [
    {
      rid: 1,
      name: '人员'
    },
    {
      rid: 2,
      name: '套餐'
    },
    {
      rid: 3,
      name: '企业'
    }
  ]
  return types
}

// form表单初始化
const initForm = that => {
  that.msForm = {
    rid: null,
    ifDelete: '',
    num: '',
    pyxName: '',
    labelName: '',
    labelCode: '',
    upLabelCode: '',
    labelColor: '',
    labelPicPath: '',
    labelType: ''
  }
  that.fileList = []
  that.ifUpload = false
  that.$nextTick(() => {
    that.$refs.msForm && that.$refs.msForm.clearValidate()
  })
}

// 获取所有标签-父级
const getAllTagList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const params = {}
  that.$msSystem.get(
    that.api + '/npe/getAllUpLabelCodeparameterList-1',
    params,
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.tagList = data.labelparameterList || []
    },
    that.error
  )
}
// 获取标签列表
const searchTagList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const params = {
    currentPage: that.msForm.currentPage,
    pageSize: that.pageSize,
    contentLike: that.msForm.contentLike
  }
  that.$msSystem.get(
    that.api + '/npe/getLabelparameterList-1',
    params,
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.dataList = data.labelparameterList || []
      that.total = data.labelparameterCount
      that.pageSize = data.pageSize
      if (JSON.stringify(that.selectRow) === 'null') return
      const res = data.labelparameterList.find(e => e.rid === that.selectRow.rid)
      if (!res) {
        that.selectRow = null
      }
    },
    that.error
  )
}

// 获取标签配置管理
const getLabelparameter = that => {
  that.fileList = []
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/getLabelparameter-1',
    { rid: _this.selectRow.rid },
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      // 赋值
      that.msForm = Object.assign(that.msForm, data.labelparameter)
      // 父级标签设置
      that.$nextTick(() => {
        if (that.msForm.upLabelCode === '-1') {
          const res = _this.tagList.find(e => e.labelCode === that.msForm.labelCode)
          if (res.ifChild) {
            that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setEchoDataKey(that.msForm.labelCode)
            // 有子集
            that.ifChild = res.ifChild
            return
          }
          that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setEchoDataKey('')
          that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setExcludeKeyList(Array.of(that.msForm.labelCode))
        } else {
          that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setExcludeKeyList([])
          that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setEchoDataKey(that.msForm.upLabelCode)
        }
      })
      if (!that.msForm.labelPicPath) return
      that.fileList.push(getFileName(that.msForm.labelPicPath))
    },
    that.error
  )
}

// 获取文件上传uuid
const getUploadUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/generateUploadFileUid-1',
    { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key },
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.$refs['uploadRef'].submit(data.uid)
    },
    _this.error
  )
}

// 保存标签配置管理
const submitTagInfo = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const params = { ...that.msForm }
  that.$msSystem.postJson(
    that.api + '/npe/addOrModifyLabelparameter-1',
    params,
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.$msSystem.message(data.mess, 'success')
      that.dialogVisible = false
      // 刷新列表
      _this.eventSearch(1)
    },
    that.error
  )
}

// 删除标签
const deleteTagId = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.post(
    that.api + '/npe/deleteLabelparameter-1',
    { rid: that.selectRow.rid },
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      that.$msSystem.message(data.mess, 'success')
      // 刷新列表
      that.eventSearch(1)
    },
    that.error
  )
}

export default { setThat, tableHeadList, labelTypeList, initForm, getAllTagList, searchTagList, getLabelparameter, getUploadUid, submitTagInfo, deleteTagId }

// 获取文件名
const getFileName = filePath => {
  const pos = filePath.lastIndexOf('/')
  const str = filePath.substring(pos + 1)
  return str
}
