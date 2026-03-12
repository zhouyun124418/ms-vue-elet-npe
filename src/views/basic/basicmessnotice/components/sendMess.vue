<template>
  <el-dialog custom-class="ms-dialog" title="发送通知" width="820px" :visible.sync="visibleDialog" :close-on-click-modal="false" @closed="closeDialog" v-el-drag>
    <div class="send-mess-box">
      <div>
        <el-form class="ms-form" ref="msForm" :inline="true" label-position="left">
          <el-form-item label-width="60px" label="通知模版" style="margin-top:10px;margin-left:30px">
            <el-select filterable style="width:600px !important" class="ms-select" popper-class="ms-select-popper" v-model="selectModel" placeholder="请选择" clearable @filter-method="modelFilter">
              <el-option v-for="item in tbSmsTemplateList" :key="item.rid" :label="item.tempName" :value="item.rid"></el-option>
            </el-select>
            <el-button class="ms-button ms-button-secondary-28" style="margin-left:10px" @click="preview">预览</el-button>
          </el-form-item>
          <el-form-item v-if="noticeType == 6" label-width="60px" label="异常项目" style="margin-left:30px">
            <el-select filterable style="width:600px !important" class="ms-select" popper-class="ms-select-popper" v-model="bhkitmCodeList" placeholder="请选择" clearable @filter-method="modelFilter" multiple>
              <el-option v-for="item in abnormalItemList" :key="item.bhkitmCode" :label="item.bhkitmName" :value="item.bhkitmCode"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="table-box">
        <ms-scrollbar-y ref="scrollbarRef" style="width: 100%; height: 100%;">
          <el-form class="ms-form" ref="msTableForm" :inline="true" label-position="left" :model="msForm" :rules="rules">
            <el-table class="ms-table" ref="msTable" style="width: 100%;" row-key="uniqueId" :data="msForm.dataList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
              </template>
              <el-table-column prop="personName" label="姓名" width="120" header-align="center" align="center" show-overflow-tooltip></el-table-column>
              <el-table-column prop="mobileTel" label="联系电话" width="160" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="`dataList.${scope.$index}.mobileTel`" :rules="rules.mobileTel">
                    <el-input style="width:120px !important" class="ms-input" v-model="scope.row.mobileTel" placeholder="请输入" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="noticeContent" label="通知内容" min-width="100" header-align="center" align="left">
                <template slot-scope="scope">
                  <div class="textarea-box">
                    <el-form-item :prop="`dataList.${scope.$index}.noticeContent`" :rules="rules.noticeContent">
                      <el-input type="textarea" v-model="scope.row.noticeContent" placeholder="请输入" autosize clearable></el-input>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-form>
        </ms-scrollbar-y>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="visibleDialog = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
    </span>
  </el-dialog>
</template>
<script>
export default {
  name: 'SendMess',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      visibleDialog: false,
      modelList: [],
      selectModel: '',
      bhkitmCodeList: [],
      msForm: {
        dataList: []
      },
      rules: {
        mobileTel: [{ required: true, validator: this.$msValidate.mobilePhone, trigger: ['change', 'blur'] }],
        noticeContent: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入内容')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      tbSmsTemplateList: [],
      tableKey: this.$msSystem.uuid(),
      abnormalItemList: [],
      noticeType: 1
    }
  },
  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => {
          // this.$msSystem.formErrorDiv(this, this.$refs.msTable.bodyWrapper)
          this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
        })
      },
      deep: true
    }
  },
  methods: {
    preview() {
      if (this.selectModel === '') return this.$msSystem.message('请选择模版', 'warning')
      this.$store.commit('ROUTER_LOADING', true)
      const params = {
        bhkCodeList: this.msForm.dataList.map(it => it.bhkCode),
        smsTemplateId: this.selectModel,
        noticeType: this.noticeType,
        uniqueIdList: this.msForm.dataList.map(it => it.uniqueId)
      }
      if (this.noticeType == 6) {
        params.bhkitmCodeList = this.bhkitmCodeList || []
      }
      this.$msSystem.postJson(this.api + '/npe/previewTdTjBhkafterInfo-1', params, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        const tdTjBhkafterList = res.tdTjBhkafterList
        this.msForm.dataList.forEach(item => {
          // const obj = tdTjBhkafterList.find(it => it.bhkCode == item.bhkCode)
          const obj = tdTjBhkafterList.find(it => it.uniqueId == item.uniqueId)
          if (obj) {
            item.noticeContent = obj.noticeContent
          }
        })
      })
    },

    getModelList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTbSmsTemplateList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.tbSmsTemplateList = []
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        const filterSmsTemplateList = (data?.tbSmsTemplateList?.length && data.tbSmsTemplateList.filter(e => e.tempType == this.noticeType)) || []
        filterSmsTemplateList.forEach(item => {
          const tempName = item.tempName
          if (item.childList.length > 0) {
            item.childList.forEach(it => {
              this.tbSmsTemplateList.push({
                ...it,
                tempName: tempName + '-' + it.tempName
              })
            })
          }
        })
      })
    },
    modelFilter(v) {
      this.tbSmsTemplateList.forEach(it => {
        return it.tempName.toLowerCase().indexOf(v.toLowerCase()) > -1
      })
    },
    eventSure() {
      this.$refs['msTableForm'].validate(valid => {
        if (!valid) return
        const arr = []
        this.msForm.dataList.forEach(it => {
          arr.push({
            ...it,
            mobileTel: this.$msSm.sm4JsEncrypt(it.mobileTel)
          })
        })
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addTdTjBhkafter-1',
          {
            tdTjBhkafterExpList: arr,
            smsTemplateId: this.selectModel,
            noticeType: this.noticeType
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
            this.$msSystem.message(res.mess, 'success')
            this.visibleDialog = false
            this.$parent.eventSearch()
          }
        )
      })
    },
    // 获取异常项目
    getAbnormalItemList() {
      if (!this.msForm.dataList[0]?.bhkCode) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/queryAbnormalResultList-1', { bhkCode: this.msForm.dataList[0]?.bhkCode }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.abnormalItemList = []
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.abnormalItemList = data.errBhkitmList || []
      })
    },
    setOpen(arr, noticeType) {
      this.bhkitmCodeList = []
      this.noticeType = noticeType
      this.getModelList()
      this.msForm.dataList = arr
      this.visibleDialog = true
      this.$nextTick(() => this.$refs['msTableForm'] && this.$refs['msTableForm'].clearValidate())
      if (noticeType != 6) return
      // 检中通知 获取当前选中的异常项目
      this.getAbnormalItemList()
    },
    closeDialog() {
      this.selectModel = ''
      this.msForm.dataList = []
      this.tbSmsTemplateList = []
    }
  }
}
</script>

<style lang="less" scoped>
.table-box {
  height: 500px;
  /deep/ .textarea-box {
    width: 100%;
    padding: 5px 0;
    .el-form-item {
      width: 100% !important;
    }
    .el-form-item__content {
      width: 100% !important;
    }
    .ms-textarea {
      width: 100% !important;
      .el-textarea__inner {
        // height: auto !important;
        height: 36px !important;
      }
    }
  }
}
</style>
