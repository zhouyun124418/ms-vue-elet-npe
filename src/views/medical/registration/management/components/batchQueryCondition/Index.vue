<template>
  <!-- 检查单模板选择 -->
  <div class="batch-query-index">
    <el-dialog custom-class="ms-dialog" title="批量查询" width="720px" :visible.sync="batchVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px">
        <el-form-item>
          <div style="display: flex">
            <div class="batch-query-index-text">
              支持连续扫体检编号、粘贴体检编号文本、导入表格进行批量查询
            </div>
            <el-upload ref="msUpload" :http-request="httpRequest" accept=".xlsx,.xls" :on-change="changeFiles" :show-file-list="false" :auto-upload="false" :multiple="false" action="">
              <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-sec" icon="iconfont icon_op-Upload-F">
                上传
              </el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label-width="" label="" prop="bhkCodeList">
          <el-input ref="customTubeCodeInput" style="width: 620px !important;" class="ms-textarea" type="textarea" :rows="10" :autosize="{ minRows: 10, maxRows: 15 }" v-model="msForm.bhkCodeList" @input="handleInput" placeholder="请输入" clearable></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <div class="footer-flex">
          <span>
            <i class="footer-flex-icon el-icon-warning"></i>
            多个体检编号之间用、隔开，导入表格列头名称必须是体检编号
          </span>
          <div>
            <el-button class="ms-button ms-button-secondary-28" @click="cancel()">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'BatchQueryConditionIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      batchVisible: false,
      msForm: {
        bhkCodeList: ''
      },
      rules: {
        bhkCodeList: [{ required: true, validator: this.validateInput, trigger: ['change'] }]
      },
      fileData: undefined
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 输入框禁止输入空格
    handleInput(value) {
      this.msForm.bhkCodeList = value.replace(/\s/g, '')
    },
    // 校验输入框中的特殊字符
    validateInput(rule, value, callback) {
      if (value.trim() === '') {
        callback(new Error('请输入体检编号'))
      } else {
        // 输入框只能输入英文、数字、和、
        const specialChars = /^[a-zA-Z0-9\u4e00-\u9fa5、]*$/
        if (!specialChars.test(value)) {
          callback(new Error('多个体检编号之间用、隔开')) // 触发错误提示
        } else {
          callback() // 通过验证
        }
      }
    },
    // 上传文件
    httpRequest(params) {
      this.fileData.append('file', params.file)
    },
    // 重新上传文件
    changeFiles(file) {
      if (!file) return
      // 生成Excel解析UID
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/generateExcelAnalysisUid-1',
        { fields: '' },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.submit(data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 提交
    submit(uid) {
      this.fileData = new FormData()
      this.$refs.msUpload.submit()
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.uploadFile(
        this.file + '/files/excelAnalysis?uid=' + uid,
        this.fileData,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          // 清除上传文件file-list
          this.$refs.msUpload && this.$refs.msUpload.clearFiles()
          if (data.type === '00') {
            // 解析excel表格返回值
            if (!data.excelList.length) return
            // 返回的数据
            const list = JSON.parse(JSON.stringify(data.excelList[0]))
            let excelKey = []
            // 返回数据的表头
            for (let [key, value] of Object.entries(list[0])) {
              if (value === '体检编号') {
                excelKey.push(key)
                continue
              }
            }
            // 返回数据去除表头的数据
            const listdata = list.splice(1, list.length - 1)
            const filterListData = listdata.filter(e => JSON.stringify(e) !== '{}')
            const arr = []
            filterListData.map(e => {
              for (let [key, value] of Object.entries(e)) {
                if (excelKey.includes(key) && value != '' && value != undefined && value != null) {
                  arr.push(value)
                }
              }
            })
            if (!arr.length) return
            // 处理文本框内容
            this.msForm.bhkCodeList = !this.msForm.bhkCodeList ? arr.join('、') : this.msForm.bhkCodeList + '、' + arr.join('、')
            this.$nextTick(() => {
              this.$refs['customTubeCodeInput'].focus()
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    keydown(e) {
      if (e.code == 'Enter') {
        const str = this.msForm.bhkCodeList
        this.msForm.bhkCodeList = !str ? '' : typeof str === 'string' && str.endsWith('、') ? str : str + '、'
      }
    },
    // 确认提交
    confirmEdit() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          const arr = this.msForm.bhkCodeList.split('、')
          if (arr.every(e => e.trim() == '')) return this.$msSystem.message('请输入正确的体检编号', 'error')
          this.batchVisible = false
          this.$emit('eventSearch', this.msForm.bhkCodeList)
        }
      })
    },
    cancel() {
      this.batchVisible = false
      this.msForm.bhkCodeList = ''
      this.$nextTick(() => {
        this.$refs['customTubeCodeInput'].blur()
        this.$refs['msForm'].clearValidate([`bhkCodeList`])
      })
      window.removeEventListener('keydown', this.keydown)
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow() {
      window.addEventListener('keydown', this.keydown)
      this.batchVisible = true
      this.msForm.bhkCodeList = ''
      this.$nextTick(() => {
        this.$refs['customTubeCodeInput'].focus()
        this.$refs['msForm'].clearValidate([`bhkCodeList`])
      })
    }
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.keydown)
  }
}
</script>

<style lang="less" scoped>
/deep/.ms-textarea .el-textarea__inner {
  overflow-y: auto !important;
}
.batch-query-index-text {
  margin-right: 12px;
  font-size: var(--buttonTextIcon28FontSize) !important;
  color: var(--buttonTextIcon28Color) !important;
}
.footer-flex {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-left: 12px;
  font-size: var(--buttonTextIcon28FontSize) !important;
  &-icon {
    color: #e6a23c;
  }
}
</style>

<style lang="less"></style>
