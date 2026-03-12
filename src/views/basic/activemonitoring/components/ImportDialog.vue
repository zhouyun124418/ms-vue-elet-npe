<template>
  <el-dialog v-el-drag-dialog custom-class="ms-dialog standard-dialog" top="5vh" title="标准配置导入" width="500" :visible.sync="dialogVisible" @open="opendialog" @close="closedialog" :close-on-click-modal="false">
    <div class="import-dialog-index">
      <el-form class="ms-form" ref="msForm" label-width="80px" label-position="right" :rules="rules" :model="msForm" :inline="true">
        <div class="btn-container">
          <!-- 导入文件模板 -->
          <!-- <el-form-item label="导入文件模板"> -->
          <div class="btn-container-left">
            <span>导入文件模板</span>
            <el-button id="ms-button-fir" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-download-F" @click="downloadTemplate">下载</el-button>
            <el-upload ref="msUpload" :http-request="httpRequest" accept=".xlsx,.xls" :on-change="changeFiles" :show-file-list="false" :auto-upload="false" :multiple="false" action="">
              <el-button id="ms-button-sec" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Upload-F">
                上传
              </el-button>
            </el-upload>
          </div>
          <!-- </el-form-item> -->
          <div>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="completeImport" :disabled="sourcelist.length === 0">完成导入</el-button>
          </div>
        </div>
      </el-form>
      <div class="import-dialog-index-table">
        <div class="content">
          <!-- 表格 -->
          <div class="tablebox">
            <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe height="100%" @row-dblclick="rowdblClick" :row-class-name="ifQualifiedRow" highlight-current-row :cell-style="cellstyle">
              <el-table-column prop="workType" label="工种编码" header-align="center" align="left"></el-table-column>
              <el-table-column prop="workName" label="工种名称" header-align="center" align="left"></el-table-column>
              <el-table-column prop="induClas" label="行业编码" header-align="center" align="left"></el-table-column>
              <el-table-column prop="patformCode" label="平台编码" header-align="center" align="left"></el-table-column>
              <el-table-column prop="induName" label="行业名称" header-align="center" align="left"></el-table-column>
            </el-table>
          </div>
          <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
      <div class="import-dialog-index-bottom">
        <div>
          共{{ total }}条数据
          <span v-show="errorList.length > 0">
            ,
            <i class="import-dialog-index-bottom-num">{{ errorList.length }}</i>
            条错误
          </span>
          <!-- 文档下载 -->
          <span class="import-dialog-index-bottom-span" v-show="errorList.length" @click.stop="exportFile">
            <img class="import-dialog-index-bottom-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
            错误文件下载
          </span>
        </div>
        <div>
          <i class="iconfont icon_op-Message-F"></i>
          <span class="import-dialog-index-bottom-info">双击列表可修改信息</span>
        </div>
      </div>
    </div>
    <Modify ref="modifyRef" @errList="errList"></Modify>
    <el-table v-show="false" class="ms-table ms-table-export" style="width: 100%;" row-key="rid" :data="errorList" border stripe>
      <el-table-column prop="workType" label="工种编码" header-align="center" align="left"></el-table-column>
      <el-table-column prop="workName" label="工种名称" header-align="center" align="left"></el-table-column>
      <el-table-column prop="induClas" label="行业编码" header-align="center" align="left"></el-table-column>
      <el-table-column prop="patformCode" label="平台编码" header-align="center" align="left"></el-table-column>
      <el-table-column prop="induName" label="行业名称" header-align="center" align="left"></el-table-column>
      <el-table-column prop="resultMsg" label="错误原因" min-width="100" header-align="center" align="left"></el-table-column>
    </el-table>
  </el-dialog>
</template>

<script>
import Modify from './Modify.vue'
export default {
  name: 'importdialog',
  components: { Modify },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      baseUrl: this.$store.state.baseUrl,
      dialogVisible: false,
      msForm: {},
      rules: {},
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      errorList: [],
      fileData: undefined,
      tsDockpfContExpList: [],
      sourcelist: [],
      tableIndex: 0
    }
  },
  // 方法集合
  methods: {
    opendialog() {
      // 表格列选项初始化
      // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList1', () => (this.tableKey = this.$msSystem.uuid()))
    },
    closedialog() {
      Object.assign(this.$data, this.$options.data.call(this))
    },
    // 下载
    downloadTemplate() {
      this.$msSystem.downloadUrlFile(`主动监测工种导入模板.xlsx`, `${this.baseUrl}files/ACTIVEMONITORING.xlsx`)
    },
    // 上传文件
    httpRequest(params) {
      if (params.file) {
        this.filename = params.file.name.substring(0, params.file.name.indexOf('.'))
        this.fileData.append('file', params.file)
        this.excelAnalysis()
      }
    },
    // 重新上传文件
    changeFiles(file) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/generateExcelAnalysisUid-1',
        { fields: '' },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.uid = data.uid
            this.fileData = new FormData()
            this.$refs.msUpload.submit()
            this.$refs.msUpload.clearFiles()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // Excel解析
    excelAnalysis() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.uploadFile(this.file + '/files/excelAnalysis?uid=' + this.uid, this.fileData, this.excelAnalysisSuccess, this.error, this)
    },
    excelAnalysisSuccess(data) {
      if (data.type === '00') {
        if (!data.excelList.length) return
        // 返回的数据
        const list = JSON.parse(JSON.stringify(data.excelList[0]))
        const obj = {
          工种编码: 'workType',
          工种名称: 'workName',
          行业编码: 'induClas',
          平台编码: 'patformCode',
          行业名称: 'induName'
        }
        // 返回数据的表头
        const titleObj = list[0]
        // 返回数据去除表头的数据
        const listdata = list.splice(1, list.length - 1)
        const title = {}
        Object.keys(titleObj).map((key, item) => {
          title[key] = obj[titleObj[key]]
        })
        this.tsDockpfContExpList = []
        listdata.map(obj => {
          const content = {}
          Object.keys(obj).map((key, item) => {
            content[title[key]] = obj[key]
          })
          this.tsDockpfContExpList.push(content)
        })
        this.verificationAllDockpfCont()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 批量导入标准对照的接口
    verificationAllDockpfCont() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/verificationActiveMonitorWork-1',
        { activeMonitorWorkList: this.tsDockpfContExpList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setShow(data.activeMonitorWorkList.length)
            this.handlerErrorCompare(data.activeMonitorWorkList)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 过滤错误文件排在前面
    handlerErrorCompare(list) {
      this.$store.commit('ROUTER_LOADING', true)
      this.errorList = list.filter(item => !item.msgSta)
      this.sourcelist = list
      this.currentPage = 1
      this.total = this.sourcelist.length
      this.dataList = this.sourcelist.slice(0, this.pageSize)
      this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.total, this.isError)
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 分页
    currentChange(currentpage) {
      this.currentPage = currentpage
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.sourcelist.slice(begin, end)
    },
    // 双击行
    rowdblClick(row) {
      this.tableIndex = row.index
      this.checkedRow = row
      this.$refs.modifyRef.setData(row)
    },
    errList(list) {
      // 更新列表
      const index = (this.currentPage - 1) * this.pageSize + this.tableIndex
      this.sourcelist[index] = list[0]
      this.$set(this.dataList, this.tableIndex, list[0])
      // 更新错误文件
      this.errorList = this.sourcelist.filter(e => !e.msgSta)
    },
    // 完成导入
    completeImport() {
      const submitList = this.sourcelist.filter(e => e.msgSta)
      if (!submitList.length) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/batchImportActiveMonitorWork-1',
        { activeMonitorWorkList: submitList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.dialogVisible = false
            this.$emit('refresh')
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 导入错误信息显示背景色
    ifQualifiedRow({ row, rowIndex }) {
      row.index = rowIndex
      return row.msgSta ? '' : 'qualify-class'
    },
    // 错误文件下载
    exportFile() {
      this.$msSystem.excelTableTo(`${this.filename}错误文件${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', document.getElementsByClassName('ms-table-export')[0], [], true)
    },
    cellstyle({ row, column, rowIndex, columnIndex }) {
      if (row.resultMsg && row.resultMsg.indexOf(column.label) !== -1) {
        return { color: 'red!important' }
      }
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.standard-dialog {
  width: 1000px !important;
}
/deep/.el-table__body tr {
  &.qualify-class td,
  &.el-table__row--striped.qualify-class td {
    background-color: #ffebf0 !important;
  }
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
/deep/.el-table__body {
  overflow: hidden !important;
}
.import-dialog-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .ms-form {
    margin: 12px 19px 0;
    .btn-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      &-left {
        display: flex;
        align-items: center;
        height: 28px;
        span {
          padding-right: 8px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          color: rgba(32, 41, 55, 1);
        }
        /deep/#ms-button-fir {
          border-radius: 4px 0 0 4px !important;
        }
        /deep/#ms-button-sec {
          border-radius: 0 4px 4px 0 !important;
          // border: none !important;
        }
      }
    }
  }
  &-table {
    // flex: 1;
    height: calc(100% - 93px);
    .content {
      display: flex;
      flex-direction: column;
      height: 100%;
      .tablebox {
        height: calc(100% - 33px);
      }
    }
  }
  &-bottom {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 45px;
    padding: 0 18px;
    border-top: 1px solid #c6cfde;
    > div {
      font-size: 12px;
    }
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
}
</style>
