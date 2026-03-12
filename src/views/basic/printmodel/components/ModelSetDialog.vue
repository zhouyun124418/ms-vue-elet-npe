<template>
  <div class="mode-set-dialog">
    <el-dialog custom-class="ms-dialog " top="5vh" :title="tipTitle" :visible.sync="dialogVisible" width="800px" v-el-drag @open="dialogOpen" @close="dialogClose">
      <div class="content">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <div style="margin-top:8px">
            <el-form-item label-width="110px" label="报表类型" prop="reportType">
              <el-select class="ms-select" popper-class="ms-select-popper" placeholder="请选择" clearable v-model="msForm.reportType" @change="eventChangeReportType" style="width:250px !important">
                <el-option v-for="item in typeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="70px" label="是否默认" prop="ifDefault" style="margin-left:80px">
              <el-radio class="ms-radio" v-model="msForm.ifDefault" :label="true">是</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifDefault" :label="false">否</el-radio>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="110px" label="报表名称" prop="reportName">
              <el-input class="ms-input" style="width:502px !important" v-model="msForm.reportName" maxlength="50" clearable placeholder="请输入"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="110px" label="导出命名" prop="">
              <el-input class="ms-input" style="width:502px !important" v-model="msForm.nameRules" maxlength="50" clearable placeholder="请输入" @blur="blurEvent"></el-input>
              <div style="display: inline-block;width: 94px !important; margin-left:12px;">
                <el-dropdown class="ms-button-operation-split-32" split-button type="primary" trigger="hover" placement="bottom" @command="insertVariable">
                  插入变量
                  <el-dropdown-menu class="ms-button-operation-split-dropdown-32" style="min-width: 120px;" slot="dropdown">
                    <el-dropdown-item v-for="item in templateList" :key="item.key" :label="item.value" :command="item.value">{{ item.value }}</el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </el-form-item>
          </div>
          <!-- 单科报告、图文报告、电测听报告 msForm.reportType-->
          <div v-if="ifDeptSelectShow">
            <el-form-item label-width="110px" label="对应体检科室" prop="deptIdList">
              <ms-select-business-multiple :innerWidth="502" :ref="selectDeptListRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="name" placeholder="请选择" :clearable="true" @eventChange="eventDeptChange"></ms-select-business-multiple>
            </el-form-item>
          </div>
          <div v-show="msForm.ifPrint">
            <el-form-item label-width="110px" :label="reportTypeIsBarcode ? '打印排除项目组合' : '打印排除项目'">
              <ms-complex v-show="!reportTypeIsBarcode" ref="projectSelect" @eventConfirm="eventProjectConfirm" dataPyxNameFiled="pyxName" dataNameFiled="name" dataCodeFiled="code" dataUpCodeFiled="upCode" :innerWidth="502" placeholder="请选择" :clearable="true" :ifCanSelectAll="false"></ms-complex>
              <ms-complex v-show="reportTypeIsBarcode" ref="projectGroupSelect" @eventConfirm="eventProjectGroupConfirm" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" :innerWidth="502" placeholder="请选择" :clearable="true" :ifCanSelectAll="false"></ms-complex>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="110px" label="模板文件" prop="reportFilePath">
              <div class="upload" style="display:flex;width:100%!important">
                <ms-upload ref="uploadRef" @fileUrl="showFileList" @success="success" @error="fileError" accept=".doc,.docx,.fr3" :multiple="false" :limit="1" v-if="!msForm.ifFastreport">
                  <el-button class="ms-button ms-button-text-icon-28">
                    <i class="iconfont icon_op-Upload-F"></i>
                    <span style="color:rgba(0,0,0)">上传</span>
                  </el-button>
                </ms-upload>
                <el-button class="ms-button ms-button-text-icon-28" v-if="msForm.ifFastreport" @click="reportDesign" :disabled="reportDisabled">
                  <span style="color:rgba(0,0,0)">设计</span>
                </el-button>
                <span style="margin:0 10px;" v-if="msForm.ifFastreport">
                  {{ fileName }}
                </span>
                <div @mouseenter="enter" @mouseleave="leave" v-show="fileName" v-if="!msForm.ifFastreport">
                  <span style="margin:0 10px;">
                    {{ fileName }}
                  </span>
                  <i class="el-icon-error" v-show="iconShow" @click="clearDataByIcon" style=" font-size:12px!important;color:#a7acb3;cursor: pointer;" />
                </div>
              </div>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <div slot="footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
      </div>
    </el-dialog>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></ms-fastreport>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ModelSetDialog',
  components: {},
  props: {
    tipTitle: {
      type: String,
      default: '新增'
    },
    typeList: {
      type: Array,
      default: () => []
    },
    deptList: {
      type: Array,
      default: () => []
    },
    bhkitmList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      selectDeptListRef: 'selectDeptListRef' + this.$msSystem.uuid(),
      templateList: [],
      // 报告、通知单
      templateMedicalList: [
        { rid: 1, value: '体检编号' },
        { rid: 2, value: '姓名' },
        { rid: 3, value: '体检类型' },
        { rid: 4, value: '在岗状态' },
        { rid: 5, value: '体检日期' },
        { rid: 6, value: '企业名称' },
        { rid: 9, value: '部门' },
        { rid: 10, value: '工号' }
      ],
      // 总结报告
      templateStaticList: [
        { rid: 7, value: '报告编号' },
        { rid: 3, value: '体检类型' },
        { rid: 6, value: '企业名称' },
        { rid: 8, value: '编制日期' }
      ],
      msForm: {
        rid: '',
        reportType: '',
        reportName: '',
        reportCode: '',
        nameRules: '',
        ifPrint: true,
        ifExport: true,
        ifDefault: true,
        reportFilePath: '',
        printExcludeList: [], // 打印排除项目
        printExcludeBhkitmCombiList: [], // 打印排除项目组合
        ifFastreport: true,
        deptIdList: []
      },
      fileName: '',
      iconShow: false,
      reportDisabled: false,
      rules: {
        reportType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择类型')
            },
            trigger: ['blur', 'change']
          }
        ],
        reportName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入名称')
            },
            trigger: ['blur', 'change']
          }
        ],
        reportFilePath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请上传模板')
            },
            trigger: ['blur', 'change']
          }
        ],
        deptIdList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择科室')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      alldisabled: true,
      departList: [],
      ifDeptSelectShow: false,
      blurIndex: null,
      reportTypeIsBarcode: false // 报表类型是否是条码
    }
  },
  watch: {
    'msForm.ifPrint'(val) {
      if (!val) {
        this.$nextTick(() => {
          this.msForm.printExcludeList = []
          this.printExcludeBhkitmCombiList = []
          this.$refs.projectSelect.setClear()
          this.$refs.projectGroupSelect.setClear()
        })
      }
    },
    'msForm.reportType'(val) {
      if (val == this.getReportNum(CodeEnum.REPORT_TYPE_27.key) || val == this.getReportNum(CodeEnum.REPORT_TYPE_28.key) || val == this.getReportNum(CodeEnum.REPORT_TYPE_29.key)) {
        this.ifDeptSelectShow = true
        this.$nextTick(() => {
          this.$refs[this.selectDeptListRef] && this.$refs[this.selectDeptListRef].setDataList(this.departList)
        })
      } else {
        this.ifDeptSelectShow = false
      }
      this.reportTypeIsBarcode = this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_19.key) ? true : false
    }
  },
  methods: {
    connect(connect) {
      this.reportDisabled = false
    },
    fastReportChange() {
      this.msForm.reportFilePath = ''
      this.fileName = ''
    },
    reportDesign() {
      if (!this.msForm.reportType) {
        return this.$msSystem.message('请选择报表类型', 'warning')
      }
      this.reportDisabled = true
      this.dyTempaltePz()
    },
    // 报表类型改变
    eventChangeReportType() {
      if (this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_20.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_36.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_40.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_41.key)) {
        const res = this.templateList.find(e => e.rid == 7 || e.rid == 8)
        // 总结报告
        if (res) return
        // 报告编号、体检类型、企业、编制日期
        this.msForm.nameRules = ''
        this.templateList = []
        this.templateList.push(...this.templateStaticList)
      } else {
        const res = this.templateList.find(e => e.rid == 1)
        // 体检报告、通知单
        if (res) return
        this.msForm.nameRules = ''
        this.templateList = []
        this.templateList.push(...this.templateMedicalList)
      }
    },
    // 命名规则插入变量
    insertVariable(value) {
      // 在指定光标位置插入内容
      const idx = this.blurIndex
      const str = this.msForm.nameRules || ''
      this.msForm.nameRules = str.slice(0, idx) + `<${value}>` + str.slice(idx)
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    // 获取报告类型
    getReportNum(reportTypeKey) {
      if (!reportTypeKey) return ''
      return reportTypeKey.split('_')[2]
    },
    // 获取对应科室
    eventDeptChange() {
      const arr = this.$refs[this.selectDeptListRef] && this.$refs[this.selectDeptListRef].getDataList()
      this.msForm.deptIdList = (arr && arr.length && arr.map(e => e.rid)) || []
    },
    dyTempaltePz() {
      if (this.msForm.reportFilePath) {
        this.$msSystem.get(this.api + '/npe/getPrintTypeById-1', { rid: this.msForm.rid }, true, true, res => {
          this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt01(res.report.reportCode, this.file + res.report.reportFilePath, res.report.versionNumber, res.rptDatas || [], res.RptDataRefs || [])
        })
      } else {
        const subStr = this.$msSystem
          .uuid()
          .substring(8, 24)
          .toLowerCase()
        this.msForm.reportCode = subStr
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt00(subStr, [], [])
      }
    },
    // 通知单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      const arr = uploadUrl.split('/')
      this.fileName = arr[arr.length - 1]
      this.msForm.reportFilePath = uploadUrl
    },
    eventSure() {
      if (!this.msForm.reportFilePath) {
        return this.$msSystem.message('请上传模板文件', 'warning')
      }
      this.$refs['msForm'].validate(val => {
        if (!val) return
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/addOrModifyParameterPrint-1', { ...this.msForm }, true, true, this.saveSuccess)
      })
    },
    saveSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      this.$msSystem.message(res.mess, 'success')
      this.dialogVisible = false
      this.$parent.eventSearch()
    },
    dialogOpen() {
      if (this.msForm.rid) {
        this.getDetail()
      }
      this.$nextTick(() => {
        this.$refs.projectSelect.setLinearDataList([...this.deptList])
        this.$refs.projectGroupSelect.setLinearDataList([...this.bhkitmList])
        // 体检科室设置
        this.departList = this.deptList.filter(e => e.code === e.upCode)
      })
    },
    getDetail() {
      this.$msSystem.get(this.api + '/npe/getParameterPrint-1', { rid: this.msForm.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        const obj = res.parameterPrint
        this.msForm.reportType = obj.reportType
        this.msForm.reportName = obj.reportName
        this.msForm.reportCode = obj.reportCode
        this.msForm.nameRules = obj.nameRules || ''
        this.msForm.ifPrint = obj.ifPrint
        this.msForm.ifExport = obj.ifExport
        this.msForm.ifDefault = obj.ifDefault
        this.msForm.reportFilePath = obj.reportFilePath
        this.msForm.printExcludeList = obj.printExcludeList
        this.msForm.printExcludeBhkitmCombiList = obj.printExcludeBhkitmCombiList
        this.msForm.ifFastreport = obj.ifFastreport
        this.msForm.deptIdList = obj.deptIdList || []
        if (obj.reportFilePath) {
          this.fileName = obj.fileName
        }
        // 过滤插入变量
        if (this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_20.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_36.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_40.key) || this.msForm.reportType == this.getReportNum(CodeEnum.REPORT_TYPE_41.key)) {
          this.templateList = []
          this.templateList.push(...this.templateStaticList)
        } else {
          this.templateList = []
          this.templateList.push(...this.templateMedicalList)
        }
        this.$nextTick(() => {
          const arr = obj.printExcludeList.map(item => item + '')
          this.$refs.projectSelect.setEchoCheckDataCodeList(arr)
          const arr1 = obj.printExcludeBhkitmCombiCodeList.map(item => item + '')
          // printExcludeBhkitmCombiList: ['rid', 'rid']  》》 printExcludeBhkitmCombiCodeList: ['bhkitmcombiCode', 'bhkitmcombiCode']
          // 这的printExcludeBhkitmCombiCodeList就是后端把当时提交传的rid转成bhkitmcombiCode的printExcludeBhkitmCombiList，方便前端回显
          this.$refs.projectGroupSelect.setEchoCheckDataCodeList(arr1)
          this.$refs[this.selectDeptListRef] && this.$refs[this.selectDeptListRef].setEchoDataKeyList(this.msForm.deptIdList)
        })
      })
    },
    dialogClose() {
      Object.assign(this.$data, this.$options.data.call(this))
      this.$nextTick(() => {
        this.$refs.projectSelect.setClear()
        this.$refs.projectGroupSelect.setClear()
        this.$refs.msForm.resetFields()
      })
    },
    filterMethed() {},
    // 上传文件
    showFileList(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_5.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.$refs.uploadRef.setInitFilePathList([])
      this.fileName = filePathList[0].fileName
      this.msForm.reportFilePath = filePathList[0].filePath
    },
    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },
    // 鼠标移出
    leave() {
      this.iconShow = false
      this.$forceUpdate()
    },
    // 鼠标进入
    enter() {
      this.iconShow = true
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIcon() {
      this.fileName = ''
      this.msForm.reportFilePath = ''
      this.$refs.uploadRef.deleteIndex(0)
      this.$forceUpdate()
    },
    eventProjectConfirm() {
      const arr = this.$refs.projectSelect.getCheckDataList()
      this.msForm.printExcludeList = arr.map(item => {
        return item.rid + ''
      })
    },
    eventProjectGroupConfirm() {
      const arr = this.$refs.projectGroupSelect.getCheckDataList()
      this.msForm.printExcludeBhkitmCombiList = arr.map(item => {
        return item.rid + ''
      })
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  width: 100%;
  height: 100%;
  margin-bottom: 30px;
}
.ms-button-operation-split-32.el-dropdown {
  /deep/.el-button--primary:first-of-type {
    padding: 0 12px !important;
  }
}
</style>
