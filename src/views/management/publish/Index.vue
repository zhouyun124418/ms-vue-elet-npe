<template>
  <div class="management-medical-index">
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @cx="cx" @mbpz="dyTempaltePz" @yl="eventBtnClick(2)" @ff="eventBtnClick" @chex="eventRevoke" @eventExit="eventExit" @resetPrinter="resetPrinter"></action-index>
    <div class="management-medical-index-content">
      <!-- 左侧信息 -->
      <div class="management-medical-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <medical-searchconditions-index ref="medicalSearchconditionsIndex" @eventSearch="eventSearch" :selectTypeList="selectTypeList"></medical-searchconditions-index>
        <ms-headline title="待发布" class="ms-headline"></ms-headline>
        <medical-waitprint-index ref="waitPrintIndexRef" :selectTypeList="selectTypeList"></medical-waitprint-index>
      </div>
      <!-- 右侧信息 -->
      <div class="management-medical-index-content-right">
        <ms-headline title="检索结果" class="ms-headline" slotLayout="right">
          <div class="print-setting">
            <span>发布模板</span>
            <el-select class="ms-select model-select" popper-class="ms-select-popper" :disabled="isDisabled" v-model="printModel" placeholder="请选择" clearable>
              <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
            </el-select>
          </div>
        </ms-headline>
        <medical-searchresult-index ref="medicalSearchresultIndex" @eventChecked="eventChecked" @changeRow="cunrentChangeRow"></medical-searchresult-index>
      </div>
    </div>
    <FailDialog ref="failDialogRef" @refresh="refresh"></FailDialog>
    <!-- fastreport -->
    <frprint :ref="frprint" @returnPrintType="btnCallback"></frprint>
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 发布路径 -->
    <el-dialog custom-class="ms-dialog" title="电子报告发布路径" width="500px" :visible.sync="publishVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancelPublish">
      <el-form class="ms-form management-publish-index-content" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <el-form-item label-width="90px" label="发布路径：" prop="channelTypeList">
          <el-checkbox-group v-model="msForm.channelTypeList">
            <el-checkbox class="ms-checkbox" :label="1">小程序</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">企业信息管理系统</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancelPublish">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmPublish()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 进度条 -->
    <el-dialog custom-class="ms-dialog" title="电子报告信息发布" width="500px" :visible.sync="progressVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancel">
      <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: calc(100% - 34px)">
        <div class="management-progress-index-content">
          <div :class="imageReviewClass">
            <img :src="imageReview" alt="" />
          </div>
          <div class="management-progress-index-content-info">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
          <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
        </div>
      </ms-scrollbar-y>
    </el-dialog>
    <publishFailedDialog ref="publishFailedDialogRef"></publishFailedDialog>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import FailDialog from '@/views/management/medical/components/FailDialog'
import publishFailedDialog from './components/PublishFailedDialog.vue'
import MedicalSearchconditionsIndex from './components/searchconditions/index'
import MedicalWaitprintIndex from './components/waitprint/index'
import MedicalSearchresultIndex from './components/searchresult/index'
export default {
  name: 'ManagementPublicIndex',
  components: {
    MedicalSearchconditionsIndex,
    MedicalWaitprintIndex,
    MedicalSearchresultIndex,
    FailDialog,
    publishFailedDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '82d0307b8f54d135',
      setSearchData: {},
      printModel: '',
      modeList: [],
      selectModeList: [],
      checkList: [],
      selectRow: null,
      isDisabled: false,
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        {
          ico: require('@/assets/ico/ic_baocun.png'),
          reportName: '发布',
          name: 'ff',
          disabled: false,
          btncode: '',
          list: [
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '发布报告'
            },
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '发布通知单'
            }
          ]
        },
        { name: 'chex', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      selectTypeList: [],
      totalNum: 1,
      progressNum: 0,
      printer: [],
      isError: false,
      title: '电子报告发布',
      progressIndex: 0,
      progressVisible: false,
      publishVisible: false,
      pintCout: 0,
      submitList: [],
      ifClose: false,
      type: 0,
      noticeResponseList: [],
      msForm: {
        channelTypeList: [] // 发布路径
      },
      rules: {
        channelTypeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择区域路径')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      publishFailList: []
    }
  },
  created() {},
  watch: {
    checkList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList.forEach(el => {
            if (el.name !== 'cx' && el.name !== 'mbpz') {
              this.$set(el, 'disabled', true)
            }
          })
          this.printModel = ''
          this.isDisabled = true
          return
        }
        this.layoutActionList.forEach(el => {
          this.$set(el, 'disabled', false)
        })
        const flag = newList.some(it => it.ifPublish == true)
        const index = this.layoutActionList.findIndex(e => e.name === 'chex')
        if (!flag) {
          this.layoutActionList[index].disabled = true
        } else {
          this.layoutActionList[index].disabled = false
        }

        let peTypeArr = newList.map(e => e.peType)
        peTypeArr = [...new Set(peTypeArr)]
        if (peTypeArr.length === 1) {
          this.selectModeList = this.modeList.filter(item => {
            if (peTypeArr[0] === item.peType) {
              return item
            }
          })
          const recheckArr = newList.map(e => e.ifRecheck)
          //判断选中数据是否全部是复检或者非复检
          const res = recheckArr.every(item => recheckArr.every(it => (it == item ? true : false)))
          if (res) {
            this.selectModeList = this.selectModeList.filter(item => {
              return item.ifRecheck === undefined || item.ifRecheck === newList[0].ifRecheck || item.peType == CodeEnum.PE_WELFARE.key || item.peType == CodeEnum.PE_EMPLOYED.key || item.peType == CodeEnum.PE_HIRE.key
            })
            this.isDisabled = false

            if (!this.printModel || this.printModel === '默认模板') {
              this.printModel = this.selectModeList.find(item => {
                return item.ifDefault
              })?.rid
            }
          } else {
            this.selectModeList = this.modeList
            newList.forEach(item => {
              const obj = this.selectModeList.find(it => {
                if (item.peType === it.peType && it.ifDefault && ((item.peType != CodeEnum.PE_WELFARE.key && it.ifRecheck === item.ifRecheck) || item.peType == CodeEnum.PE_WELFARE.key || item.peType == CodeEnum.PE_EMPLOYED.key || item.peType == CodeEnum.PE_HIRE.key)) {
                  return it
                }
              })
              item.default = obj ? obj.rid : ''
            })
            this.printModel = '默认模板'
            this.isDisabled = true
          }
        } else {
          this.selectModeList = this.modeList
          newList.forEach(item => {
            const obj = this.selectModeList.find(it => {
              if (item.peType === it.peType && it.ifDefault && ((item.peType != CodeEnum.PE_WELFARE.key && it.ifRecheck === item.ifRecheck) || item.peType == CodeEnum.PE_WELFARE.key || item.peType == CodeEnum.PE_EMPLOYED.key || item.peType == CodeEnum.PE_HIRE.key)) {
                return it
              }
            })
            item.default = obj ? obj.rid : ''
          })
          this.printModel = '默认模板'
          this.isDisabled = true
        }
      },
      deep: true,
      immediate: true
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = true
        } else {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = false
        }
      },
      immediate: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'registration-management-progress-index-content-image1' : 'registration-management-progress-index-content-image2'
      return className
    },
    // 显示图片
    imageReview() {
      const pathUrl = this.success || this.isError ? require('@/assets/ico/img_successful.svg') : require('@/assets/ico/img_waiting.svg')
      return pathUrl
    },
    // 进度条
    percent() {
      return Number(
        new BigNumber(this.progressNum || 0)
          .div(new BigNumber(this.totalNum))
          .times(100)
          .toFormat(0) || 0
      )
    },
    // 完成
    success() {
      return this.progressNum === this.totalNum ? true : false
    },
    // 信息提示
    promptInfo() {
      return !this.success && !this.isError ? '电子报告发布中' : '电子报告发布完成'
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    // 获取体检类型
    tools.peTypeList(this, data => {
      this.selectTypeList = data
    })
    // 获取模板
    Tool.getPrintModelList(this)
    this.eventSearch()
    // 初始化fastreport组件
    this.$nextTick(() => {
      this.$refs[this.frprint] && this.$refs[this.frprint].initFastreport()
    })
  },
  methods: {
    // 获取选中的数据
    eventChecked(data) {
      this.checkList = data
    },
    // 获取当前行选中-设计模板
    cunrentChangeRow(row) {
      this.selectRow = row
    },
    // 查询
    cx() {
      this.$refs.medicalSearchconditionsIndex.gotoSearch()
    },
    // 搜索
    eventSearch(arr) {
      this.setSearchData = this.$refs.medicalSearchconditionsIndex.getSearchData()
      // 设置数据
      this.$refs.medicalSearchresultIndex.setSearchData(this.setSearchData, arr)
    },
    // 体检报告打印模板配置
    dyTempaltePz() {
      Tool.tempaltePz(this)
    },
    // 体检报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 预览
    async eventBtnClick(type) {
      if (this.checkList.length === 0) return this.$msSystem.message('至少选择一项!', 'warning')
      if (!this.printModel && type != 0) {
        return this.$msSystem.message(
          '无' +
            this.selectTypeList.find(item => {
              return item.key == this.checkList[0].peType
            })?.value +
            '类型的体检报告模板',
          'warning'
        )
      }
      this.type = type
      // 处理提交数据 报告
      if (~~this.type === 2) return Tool.fsPreviewPublish(this, ~~this.type)
      // 选取发布路径
      if (~~this.type !== 2) {
        this.publishVisible = true
        this.$nextTick(() => {
          this.$refs.msForm && this.$refs.msForm.resetFields()
        })
      }
    },
    //撤销
    eventRevoke() {
      Tool.revokePublic(this)
    },
    // 刷新
    refresh() {
      this.eventSearch()
      this.$refs.waitPrintIndexRef.getPrintcount()
    },
    // 递归调取接口-体检报告
    async registerApi() {
      try {
        const response = await Tool.requestReport(this)
        // 上传到服务器
        this.$refs[this.frprint] && this.$refs[this.frprint].uploadFilePdf(CodeEnum.REPORT_TYPE_444.key, response || {}, this.submitList, this.progressIndex)
        // this.progressNum += 1
        this.isError = false
      } catch (mess) {
        this.publishFailList.push({
          personName: this.checkList[this.progressNum]?.personName || '',
          bhkCode: this.checkList[this.progressNum]?.bhkCode || '',
          reason: mess
        })
        this.progressNum += 1
        if (this.progressIndex === this.totalNum - 1 && !this.ifClose) {
          this.progressNum = this.totalNum
          // 通知单
          if (this.type === 1) return Tool.uploadPdfNotice(this, this.printer)
        }
        this.progressIndex += 1
        if (this.progressNum === this.totalNum) {
          if (this.publishFailList && this.publishFailList.length > 0) {
            this.progressVisible = false
            this.$refs.publishFailedDialogRef.setShow(this.publishFailList)
          }
          return
        }
        // 体检报告
        if (this.type === 0) return this.registerApi()

        // console.log('mess', mess)
        // this.isError = true
        // if (!mess) return
        // this.$msSystem.message(mess, 'error')
      }
    },
    // 递归调取接口-通知单
    async registerNoticeApi() {
      try {
        const responseList = await Tool.requestNotice(this)
        this.progressVisible = true
        this.totalNum = responseList.length
        this.noticeResponseList = responseList
        this.isError = false
        // 通知单
        this.noticeUploadFs()
      } catch (mess) {
        this.isError = true
        if (!mess) return
        this.$msSystem.message(mess, 'error')
      }
    },
    //打印回调(更新已打印、已导出状态)
    async btnCallback(val) {
      const newVal = JSON.parse(JSON.stringify(val))
      if (newVal?.list) {
        this.printer = newVal.list
      }
      // 更新体检报告、通知单
      if (this.type === 0 && !newVal?.ifError) {
        await Tool.uploadPdfReview(this, this.printer[this.progressIndex])
        this.progressNum += 1
      } else {
        this.publishFailList.push({
          personName: this.checkList[this.progressNum]?.personName || '',
          bhkCode: this.checkList[this.progressNum]?.bhkCode || '',
          reason: '通讯服务生成报告失败'
        })
        this.progressNum += 1
      }
      if (this.progressIndex === this.totalNum - 1 && !this.ifClose) {
        this.progressNum = this.totalNum
        // 通知单
        if (this.type === 1) return Tool.uploadPdfNotice(this, this.printer)
      }
      this.progressIndex += 1
      if (this.progressNum === this.totalNum) {
        if (this.publishFailList && this.publishFailList.length > 0) {
          this.progressVisible = false
          this.$refs.publishFailedDialogRef.setShow(this.publishFailList)
        }
        return
      }
      if (this.ifClose) return
      // 体检报告
      if (this.type === 0) return this.registerApi()
      // 通知单
      this.noticeUploadFs()
    },
    // 通知单fs请求
    noticeUploadFs() {
      const res = this.noticeResponseList[this.progressNum]
      const response = {
        reportCode: res?.report?.reportCode,
        reportFilePath: res?.report?.reportFilePath,
        versionNumber: res?.report?.versionNumber,
        rptDatas: res?.rptDatas || [],
        RptDataRefs: res?.RptDataRefs || [],
        rid: res?.bhkdhxId || ''
      }
      // 上传到服务器
      this.$refs[this.frprint] && this.$refs[this.frprint].uploadFilePdf(CodeEnum.REPORT_TYPE_111.key, response, this.noticeResponseList, this.progressNum)
      this.progressNum += 1
    },
    // 确认发布路径
    confirmPublish() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          this.publishVisible = false
          // 处理提交数据 报告
          if (~~this.type !== 1) return Tool.fsPreviewPublish(this, ~~this.type)
          // 发布通知单
          Tool.fsIssueNoticePublish(this)
        }
      })
    },
    // 取消发布路径
    cancelPublish() {
      this.publishVisible = false
    },
    // 取消
    cancel() {
      this.progressVisible = false
      // 更新
      this.refresh()
      if (this.progressIndex === this.submitList) return
      // 发布接口请求关闭
      this.ifClose = true
    },
    // 设置打印机配置
    resetPrinter() {
      this.$refs.actionIndexRef.setreportTypeList([CodeEnum.REPORT_TYPE_444.key])
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.management-medical-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 60px);
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 346px !important;
      height: 100%;
      padding-bottom: 20px;
      border-right: 4px solid #d1d6df;
    }
    &-right {
      width: calc(100% - 346px);
      .print-setting {
        span {
          margin-right: 9px !important;
          font-size: 12px !important;
          color: rgba(20, 40, 93, 1) !important;
        }
        .ms-select {
          width: 160px !important;
        }
      }
    }
  }
  /deep/ .model-select {
    input {
      height: 24px !important;
      margin-bottom: 2px !important;
    }
  }
  .management-publish-index-content {
    margin-top: 10px;
  }
  .management-progress-index {
    -webkit-app-region: no-drag !important;
    &-tip {
      position: relative;
      z-index: 10000;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 34px;
      padding: 0 12px;
      background: #22548c;
      .title {
        font-size: 14px;
        color: #fff;
      }
    }
    &-content {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      height: 100%;
      padding: 16px 90px;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      -webkit-app-region: no-drag !important;
      &-image1 {
        width: 60px;
        height: 60px;
      }
      &-image2 {
        width: 99px;
        height: 100px;
      }
      &-info {
        margin: 12px auto;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        line-height: 14px;
        color: #374459;
        text-align: left;
      }
      &-success {
        margin: 22px auto;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        line-height: 14px;
        color: #374459;
        text-align: left;
      }
      .ms-el-progress {
        width: 100% !important;
        margin-top: 12px;
      }
    }
    .ms-button {
      line-height: 1 !important;
    }
  }
}
</style>

<style lang="less"></style>
