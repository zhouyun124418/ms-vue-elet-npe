<template>
  <div class="personnel-import-index">
    <div class="personnel-import-index-query-box">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" inline>
        <el-form-item label="企业名称" required>
          <unit-index ref="crptRef" :innerWidth="256"></unit-index>
        </el-form-item>
        <el-form-item label="人群分类规则" required>
          <el-select style="width:256px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.personRule" placeholder="请选择">
            <el-option v-for="item in personRuleList" :key="item.type" :label="item.name" :value="item.type"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="来源">
          <el-radio-group v-model="msForm.personSource">
            <el-radio class="ms-radio" :label="1">选择协议名单</el-radio>
            <el-radio class="ms-radio" :label="2">手动导入名单</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="msForm.personSource == 1">
          <el-form-item label="协议年份" required>
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.year" format="yyyy" value-format="yyyy" type="year" placeholder="请选择" clearable></el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Import-F" @click="importPeople">
              导入
            </el-button>
          </el-form-item>
        </template>
        <template v-else-if="msForm.personSource == 2">
          <el-form-item>
            <template>
              <div style="display: flex">
                <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-fir" icon="iconfont icon_op-download-F" @click="downloadTemplate">
                  下载
                </el-button>
                <el-upload ref="excelUpload" :file-list="fileList" :http-request="httpRequest" accept=".xlsx,.xls" :before-upload="beforeUpload" :on-change="changeFiles" :show-file-list="false" :auto-upload="false" :multiple="false" action="">
                  <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-sec" icon="iconfont icon_op-Upload-F">
                    上传
                  </el-button>
                </el-upload>
              </div>
            </template>
          </el-form-item>
        </template>
        <el-form-item>
          <el-checkbox class="ms-checkbox" v-model="msForm.ifApp">同步预约</el-checkbox>
        </el-form-item>
      </el-form>
    </div>
    <div class="personnel-import-index-table-box">
      <el-table class="ms-table" height="100%" :data="personList" border stripe :row-class-name="({ row }) => (row.hasError ? 'qualify-class' : '')">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin: 50px auto !important" :type="2"></empty-index>
        </template>
        <el-table-column v-if="personListHasError" prop="errorStr" label="错误信息" width="150" class-name="error-class" header-align="center" show-overflow-tooltip></el-table-column>
        <el-table-column v-for="header in tableHeaderList" :key="header.prop" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
          <template slot-scope="{ row, column }">
            <span v-if="column.property === 'birthday'">{{ $msSystem.formatDate(row.birthday, 'YYYY-MM-DD') }}</span>
            <span v-else-if="column.property === 'appoPeDate'">{{ $msSystem.formatDate(row.appoPeDate, 'YYYY-MM-DD') }}</span>
            <span v-else-if="column.property === 'startTouchBadDate'">{{ $msSystem.formatDate(row.startTouchBadDate, 'YYYY-MM-DD') }}</span>
            <span v-else>{{ row[column.property] }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="totalNum">
      <span>查询到 {{ totalNum }} 条记录</span>
    </el-pagination> -->
    <!-- <div class="personnel-import-index-tips-box">
      <div>
        共{{ batchVerList.length }}条数据
        <span v-show="errorList.length > 0">
          ,
          <i class="personnel-import-index-tips-box-num">{{ errorList.length }}</i>
          条错误
        </span>
        <span class="personnel-import-index-tips-box-span" v-show="errorList.length" @click.stop="exportFile">
          <img class="personnel-import-index-tips-box-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
          错误文件下载
        </span>
      </div>
      <div>
        <i class="iconfont icon_op-Message-F"></i>
        <span class="personnel-import-index-tips-box-info">双击列表可修改信息</span>
      </div>
    </div> -->
  </div>
</template>

<script>
import dayjs from 'dayjs'
export default {
  name: 'Roster',
  components: {},
  props: {
    personRuleList: {
      type: Array,
      default() {
        return []
      }
    },
    nameRule: {
      type: String,
      default: ''
    },
    rawData: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      baseUrl: this.$store.state.baseUrl,
      msForm: {
        rid: null,
        personRule: 1,
        personSource: 1,
        year: dayjs().format('YYYY'),
        ifApp: true
      },
      fileList: [],
      excelUid: '',
      fileData: undefined,
      excelList: [],
      personList: [],
      tableHeaderList: [
        { prop: 'num', label: '序号', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'cardTypeName', label: '证件类型', width: '160', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'birthday', label: '出生日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'maritalStatusName', label: '婚姻状况', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'countryName', label: '国籍', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'userNationName', label: '民族', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'smkstaStr', label: '吸烟情况', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'smkdayble', label: '吸烟量（支/天）', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'smkyerqty', label: '烟龄（年）', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'smkmonth', label: '烟龄（月）', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'winstaStr', label: '饮酒情况', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'windaymlx', label: '饮酒量（ml/天）', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'winyerqty', label: '酒龄（年）', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'degreeEduName', label: '文化程度', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'familyAddr', label: '家庭住址', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'appoPeDate', label: '预约日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personLabel', label: '人员标签', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progName', label: '套餐名称', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'certTypeName', label: '发证类别', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'moniTypeStr', label: '监测类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'examinePurposeStr', label: '检查目的', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'position', label: '职务', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'orgName', label: '部门', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workStateName', label: '在岗状态', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workYear', label: '总工龄（年）', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workMonth', label: '总工龄（月）', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'startTouchBadDate', label: '开始接害日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'touchBadWorkYear', label: '接害工龄（年）', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'touchBadWorkMonth', label: '接害工龄（月）', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workOther', label: '其他工种具体说明', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoHazards', label: '接触危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'expoRaHazards', label: '照射种类', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'rmk', label: '备注', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk2', label: '备注2', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk3', label: '备注3', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk4', label: '备注4', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk5', label: '备注5', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  watch: {
    rawData: {
      handler() {
        this.initData()
      }
    }
  },
  computed: {
    personListHasError() {
      return this.personList.some(item => {
        return item.hasError
      })
    }
  },
  created() {},
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      this.$refs['crptRef']?.setEchoCrptId(this.rawData.fkByCrptId?.rid ?? undefined)
      this.msForm = {
        rid: this.rawData.rid ?? null,
        personRule: this.rawData.personRule ?? 1,
        personSource: this.rawData.personSource ?? 1,
        year: dayjs(this.rawData.year ? String(this.rawData.year) : undefined).format('YYYY'),
        ifApp: this.rawData.ifApp ?? true
      }
      this.personList = this.rawData.personList ?? []
    },
    // 导入
    importPeople() {
      const crptId = this.$refs['crptRef']?.getCrpt()?.rid
      const year = this.msForm.year
      if (!crptId) {
        this.$msSystem.message('企业名称不能为空', 'error')
        return
      } else if (!this.msForm.personRule) {
        this.$msSystem.message('人群分类规则不能为空', 'error')
        return
      } else if (!year) {
        this.$msSystem.message('协议年份不能为空', 'error')
        return
      } else if (this.msForm.rid && this.personList.length > 0) {
        this.$msSystem.message('名单已存在，请清空后重新上传', 'error')
        return
      } else {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/queryProtocolPersonList-1',
          { crptId, year },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            if (data.employeePath) {
              this.analysisFilePath(data.employeePath)
            } else {
              this.$msSystem.message('该协议未上传人员名单，请重新选择', 'error')
            }
          },
          this.error
        )
      }
    },
    // 根据文件路径分析
    analysisFilePath(filePath) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.file + '/files/excelAnalysisByUrl',
        { filePath },
        true,
        false,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.excelList = (data.excelList && data.excelList[0]) || []
          this.getPersonList()
        },
        this.error
      )
    },
    // 下载模板
    downloadTemplate() {
      this.$msSystem.downloadUrlFile(`批量制单导入名单模板.xlsx`, `${this.baseUrl}files/ROSTER_TEMPLATE.xlsx`)
    },
    // 上传前校验
    beforeUpload() {
      if (!this.msForm.personRule) {
        this.$msSystem.message('人群分类规则不能为空', 'error')
        return false
      }
      if (this.msForm.rid && this.personList.length > 0) {
        this.$msSystem.message('名单已存在，请清空后重新上传', 'error')
        return false
      }
      this.fileList.splice(0, this.fileList.length)
    },
    // 上传文件-文件变更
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
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.excelUid = data.uid
          this.$refs.excelUpload.submit()
        },
        this.error
      )
    },
    // 上传文件
    httpRequest(params) {
      this.fileData = new FormData()
      this.fileData.append('file', params.file)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.uploadFile(
        this.file + '/files/excelAnalysis?uid=' + this.excelUid,
        this.fileData,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          // 清除上传文件file-list
          this.$refs.msUpload && this.$refs.msUpload.clearFiles()
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.excelList = (data.excelList && data.excelList[0]) || []
          this.getPersonList()
        },
        this.error
      )
    },
    // 传入excel返回的数据，获取人员列表
    getPersonList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/batchVerifyPersonData-1',
        { columnList: this.excelList, personRule: this.msForm.personRule, ifApp: this.msForm.ifApp },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          if (Array.isArray(data.bhkschPersonExps)) {
            this.personList = data.bhkschPersonExps
          } else {
            this.personList = []
          }
        },
        this.error
      )
    },
    // 保存
    save(ifSubmit = false) {
      return new Promise((resolve, reject) => {
        const crptId = this.$refs['crptRef']?.getCrpt()?.rid
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyBhkschBatch-1',
          { ifSubmit, crptId, nameRule: this.nameRule, ...this.msForm, personList: this.personList },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') {
              this.$msSystem.message(data.mess, 'error')
              reject()
              return
            }
            this.$msSystem.message('保存成功！', 'success')
            resolve()
          },
          this.error
        )
      })
    },
    // 提交
    submit() {
      if (this.msForm.personRule !== 3 && !this.nameRule) {
        this.$msSystem.message('套餐名称规则不能为空', 'error')
        return
      }
      const crptId = this.$refs['crptRef']?.getCrpt()?.rid
      if (!crptId) {
        this.$msSystem.message('企业名称不能为空', 'error')
        return
      }
      if (!this.msForm.personRule) {
        this.$msSystem.message('人群分类规则不能为空', 'error')
        return
      }
      if (!this.msForm.personSource) {
        this.$msSystem.message('来源不能为空', 'error')
        return
      }
      if (this.msForm.personSource == 1 && !this.msForm.year) {
        this.$msSystem.message('协议年份不能为空', 'error')
        return
      }
      if (!this.personList?.length) {
        this.$msSystem.message('人员列表不能为空', 'error')
        return
      }
      return this.save(true)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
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
    td.error-class {
      color: #ff404f !important;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
  .ms-sign {
    line-height: 16px !important;
  }
}
</style>
