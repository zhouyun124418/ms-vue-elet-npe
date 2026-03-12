<template>
  <div class="personnel-import-index">
    <div class="personnel-import-index-query-box">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" inline>
        <el-form-item label="对接平台">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="uid" placeholder="请选择" clearable>
            <el-option v-for="item in dockpfList" :key="item.uid" :label="item.dockpfName" :value="item.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <template>
            <div style="display: flex;">
              <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-fir" icon="iconfont icon_op-download-F" @click="downloadTemplate">下载</el-button>
              <el-button id="ms-button-sec1" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Upload-F" v-if="uid == ''" @click="chooseUid" style="margin-left: 0!important">
                上传
              </el-button>
              <el-upload v-show="!uid == ''" ref="msUpload" :http-request="httpRequest" accept=".xlsx,.xls" :on-change="changeFiles" :show-file-list="false" :auto-upload="false" :multiple="false" action="">
                <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-sec" icon="iconfont icon_op-Upload-F">
                  上传
                </el-button>
              </el-upload>
            </div>
          </template>
        </el-form-item>
      </el-form>
      <div class="query-box-right">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="batchExportBhksub">完成导入</el-button>
      </div>
    </div>
    <div class="personnel-import-index-table-box">
      <el-table class="ms-table" height="100%" @row-dblclick="rowdblClick" style="width: 100%;" :data="currentTableList" border stripe :row-class-name="ifQualifiedRow" row-key="key" :key="isIndex">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin: 50px auto !important;" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column width="150" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            编号
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportCode'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            项目编码
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'bhkitmCode'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            项目名称
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'bhkitmName'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            符号
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportSymbol'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            项目结果
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'rslt'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            计量单位
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'unitMeasure'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            最大值
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'maxValue'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            最小值
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'minValue'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            参考值
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'stnd'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>

        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            合格标记
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportQualified'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            重大异常标记
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportFollow'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            检查医生
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'examDoctor'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="150" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            检查时间
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportExamTime'">{{ $msSystem.formatDate(item.value, 'YYYY-MM-DD') }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="120" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            审核医生
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exveDoctor'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column width="150" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            审核时间
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="index">
              <span :class="errorClass(item.error)" v-if="item.key === 'exportExveTime'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="totalNum">
      <span>查询到 {{ totalNum }} 条记录</span>
    </el-pagination>
    <div class="personnel-import-index-tips-box">
      <div>
        共{{ batchVerList.length }}条数据
        <span v-show="errorList.length > 0">
          ,
          <i class="personnel-import-index-tips-box-num">{{ errorList.length }}</i>
          条错误
        </span>
        <!-- 文档下载 -->
        <span class="personnel-import-index-tips-box-span" v-show="errorList.length" @click.stop="exportFile">
          <img class="personnel-import-index-tips-box-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
          错误文件下载
        </span>
      </div>
      <div>
        <i class="iconfont icon_op-Message-F"></i>
        <span class="personnel-import-index-tips-box-info">双击列表可修改信息</span>
      </div>
    </div>
    <!-- 文件导入进度条 -->
    <register-batch-progress-index ref="registerBatchProgress"></register-batch-progress-index>
    <Modify ref="modifyRef" :uid="uid" @updataList="updataList"></Modify>
  </div>
</template>

<script>
import RegisterBatchProgressIndex from '@/views/medical/components/batchProgress/Index.vue'
import Modify from './modify.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import ToolsA from './js/toolA'
import Tool from './js/tool'
export default {
  name: 'ChildrenImportIndex',
  components: {
    RegisterBatchProgressIndex,
    Modify
  },
  data() {
    return {
      uid: '',
      dockpfList: [],
      codeEnum: CodeEnum,
      toolsA: ToolsA,
      commonJs: CommonJs,
      tool: Tool,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      baseUrl: this.$store.state.baseUrl,
      peTypeList: [],
      peTypeTemplate: [],
      fileData: undefined,
      ifRequiredMobile: true,
      uploadFiles: [],
      excelUid: '',
      isIndex: 0,
      msForm: {},
      excelList: [],
      batchVerList: [],
      currentTableList: [],
      dataList: [],
      errorList: [],
      tabIndex: 0,
      editFlag: false,
      progressNum: 0,
      progressIndex: 0,
      isError: false,
      currentPage: 1,
      pageSize: 30,
      totalNum: 0,
      submitDataList: []
    }
  },
  watch: {
    msForm: {
      handler(v) {
        this.editFlag = true
      },
      deep: true
    },

    batchVerList: {
      handler(v) {
        this.isIndex++
        this.editFlag = true
      },
      deep: true
    }
  },
  computed: {},
  mounted() {
    // 获取本地下载模板
    Tool.peTypeLocalTemplate(this)
    this.uploadFiles = this.$refs.msUpload.uploadFiles
    this.getDockpfList()
  },
  methods: {
    //完成导入
    batchExportBhksub() {
      const bhksubList = this.batchVerList.filter(v => !v.hasError)
      const arr = []
      bhksubList.map(item => {
        const obj = {}
        item.verList.map(it => {
          obj[it.key] = it.value
        })
        arr.push(obj)
      })
      if (arr.length == 0) return

      let uploadArr = this.chunkArray(arr, 50)
      this.totalNum = arr.length
      this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setShow(this.totalNum)
      this.importExcel(0, uploadArr, 0)
    },

    importExcel(num = 0, arr, count) {
      if (num <= arr.length - 1) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/batchExportBhksub-1', { bhksubList: arr[num], dockpfUid: this.uid }, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            num++
            if (num < arr.length - 1) {
              count = count + 50
            } else {
              count = count + arr[arr.length - 1].length
            }
            this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(count, false)
            this.importExcel(num, arr, count)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        })
      } else {
        this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.totalNum, true)
        this.$parent.$parent.childrenVisible = false
        this.uid = ''
      }
    },

    chunkArray(array, chunkSize) {
      let result = []
      for (let i = 0; i < array.length; i += chunkSize) {
        result.push(array.slice(i, i + chunkSize))
      }
      return result
    },
    chooseUid() {
      if (this.uid == '') {
        this.$msSystem.message(`请选择对接平台`, 'error')
      }
    },
    getDockpfList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/systematic/getDockpfList1-1', { ifEnable: true }, true, true, data => {
        this.dockpfList = data.dockpfList
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    // 错误文字变色
    errorClass(error) {
      if (error && error.length) return 'error-class'
    },
    downloadTemplate() {
      this.$msSystem.downloadUrlFile(`体检结果导入模板.xlsx`, `${this.baseUrl}files/BHK_RESULT_TEMPLATE.xlsx`)
    },
    // 重新上传文件
    changeFiles(file) {
      if (!file) return
      this.progressNum = 0
      this.progressIndex = 0
      // 生成Excel解析UID
      Tool.generateUid(this)
    },
    // 提交
    submit() {
      this.fileData = new FormData()
      this.$refs.msUpload.submit()
      Tool.excelAnalytical(this)
    },
    // 批量校验导入
    async importVerification() {
      if (!this.submitDataList || (this.submitDataList && !this.submitDataList.length)) return
      try {
        const data = await Tool.importVerificationRequestApi(this)
        this.progressNum += 500
        this.isError = false
        this.batchVerList.push(...data)
      } catch (err) {
        this.isError = true
        this.$msSystem.message(err, 'error')
      }
      if (this.progressIndex === this.submitDataList.length - 1) {
        this.progressNum = this.totalNum
        // 设置进度条
        this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.progressNum, this.isError)
        // 错误文件排到最前面
        this.batchVerList = CommonJs.handlerErrorCompare(this.batchVerList)
        this.currentTableList = this.batchVerList.slice(0, this.currentPage * this.pageSize)
        // 列表数据有错误处理
        this.errorList = CommonJs.handlerTableList(this.batchVerList)
        // 关闭当前弹框
        this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.cancel()
        return
      }
      // 设置进度条
      this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.progressNum, this.isError)
      this.progressIndex += 1
      this.importVerification()
    },
    currentChange(page) {
      this.currentPage = page
      this.currentTableList = this.batchVerList.slice((this.currentPage - 1) * this.pageSize, this.currentPage * this.pageSize)
    },
    // 上传文件
    httpRequest(params) {
      this.fileData.append('file', params.file)
    },
    // 双击行修改
    rowdblClick(row) {
      this.tabIndex = row.index
      this.checkedRow = row
      this.$refs.modifyRef.setData(row)
    },
    // 修改数据更新
    updataList(obj) {
      if (!obj) return
      // 更新列表
      const index = (this.currentPage - 1) * this.pageSize + this.tabIndex
      this.batchVerList[index] = obj
      this.$set(this.currentTableList, this.tabIndex, obj)
      // 更新错误文件
      this.errorList = CommonJs.handlerTableList(this.batchVerListis)
    },
    // 导出错误文件
    exportFile() {
      Tool.exportErrorFile(this)
    },
    // 设置编辑editFlag：false
    setEditFlag(flag) {
      this.editFlag = flag
    },
    // 父组件调取，清除初始数据
    setClear() {
      this.uid = ''
      this.$store.commit('REGISTRATION_PER_CRPT', null)
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
      // 清除列表数据
      Tool.clearData(this)
    },
    // 导入错误信息显示背景色
    ifQualifiedRow({ row, rowIndex }) {
      row.index = rowIndex
      return !row.hasError ? '' : 'qualify-class'
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('网络连接失败', 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.personnel-import-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query-box {
    display: flex;
    justify-content: space-between;
    padding: 0 18px;
    .ms-form {
      margin: 12px 0 4px;
      /deep/.select-work-state-index .select-work-state-select {
        width: 90px !important;
      }
    }
    .upload-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      i {
        margin-right: 5px;
        color: #2683eb;
      }
    }
    .el-divider {
      height: 20px;
      margin: 4px 10px 0 0;
      background: #c6cfde;
    }
    .query-box-right {
      display: flex;
      align-items: center;
    }
    /deep/.ms-button-radius-fir {
      color: #000 !important;
      border-right: 1px solid transparent !important;
      border-radius: 3px 0 0 3px !important;
      &:hover {
        border-right: 1px solid var(--buttonTextIcon28HoverBorderColor) !important;
      }
    }
    /deep/ .ms-button-radius-sec {
      border-radius: 0 3px 3px 0 !important;
    }
    /deep/.ms-button-radius-fir {
      .icon_op-download-F {
        margin-right: 4px;
        font-size: 13px !important;
      }
    }
  }
  &-table-box {
    position: relative;
    flex: 1;
    width: 100%;
    overflow-y: auto;
  }
  &-tips-box {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 45px;
    padding: 0 18px;
    border-top: 1px solid #c6cfde;
    &-num {
      color: #ff404f;
    }
    &-span {
      margin-left: 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #1369c9;
      cursor: pointer;
    }
    &-icon {
      width: 16px;
      height: 16px;
      vertical-align: middle;
    }
    .icon_op-Message-F {
      margin-right: 4px;
      color: #ed9642;
      vertical-align: middle;
    }
    &-inf0 {
      margin: 0 8px 0 5px;
      color: #58708e;
    }
  }
  // table列表错误行背景色
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    &-icon {
      margin-right: 1 px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 14px !important;
      font-weight: 400 !important;
      line-height: 26px !important;
      color: #f00 !important;
      vertical-align: middle !important;
    }
    &::before {
      height: 1px !important;
      background-color: #e3e7ed;
    }
    .el-table__body-wrapper {
      height: calc(100% - 32px) !important;
    }
    .el-table__body tr {
      &.qualify-class td,
      &.el-table__row--striped.qualify-class td {
        background-color: #ffebf0 !important;
      }
    }
    .error-class {
      color: #ff404f !important;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
}
.register-progress-index-content {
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
    width: 80px;
    height: 80px;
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
}
</style>
