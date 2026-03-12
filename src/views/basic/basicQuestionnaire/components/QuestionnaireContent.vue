<template>
  <div class="questionnaire">
    <template v-if="!isEmpty">
      <ms-headline title="问卷维护"></ms-headline>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" inline>
        <ms-subtitle title="问卷信息" slotLayout="left">
          <div>
            <span style="margin-left:20px;font-size:12px" v-if="selectNode.currUseVerNum">当前使用版本: v{{ selectNode.currUseVerNum }}</span>
          </div>
        </ms-subtitle>
        <div class="questionnaire-base-info">
          <div style="margin-top:12px">
            <el-form-item label-width="75px" label="问卷名称" prop="questionnaireName">
              <el-input :disabled="isEdit" style="width:260px !important" maxlength="100" class="ms-input" v-model="msForm.questionnaireName" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="问卷类型" prop="questionnaireType">
              <el-select :disabled="isEdit" class="ms-select" style="width:260px !important" v-model="msForm.questionnaireType" placeholder="请选择" clearable filterable popper-class="ms-select-popper">
                <el-option v-for="it in questionnaireTypeList" :key="it.codeNo" :label="it.codeName" :value="it.codeNo"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="75px" label="问卷banner" style="width:330px">
              <div class="upload" style="display:flex;width:100%!important">
                <ms-upload v-show="!isEdit" ref="uploadRef" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                  <el-button class="ms-button ms-button-text-icon-28">
                    <i class="iconfont icon_op-Upload-F"></i>
                    <span style="color:rgba(0,0,0)">上传</span>
                  </el-button>
                </ms-upload>
                <el-button v-show="isEdit" disabled class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
                <template v-if="fileList.length > 0">
                  <div class="file-box" @mouseenter="enter" @mouseleave="leave" v-for="(item, index) in fileList" :key="item.fileName">
                    <div class="file-name">
                      {{ item.fileName }}
                    </div>
                    <i class="el-icon-error" v-show="iconShow && !isEdit" @click="clearDataByIcon(index)" />
                  </div>
                </template>
              </div>
            </el-form-item>
            <el-form-item label-width="80px" label="问卷背景图">
              <div class="upload" style="display:flex;width:100%!important">
                <ms-upload v-show="!isEdit" ref="uploadOneRef" @fileUrl="fileUrlOne" @success="successOne" @error="fileErrorOne" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                  <el-button class="ms-button ms-button-text-icon-28">
                    <i class="iconfont icon_op-Upload-F"></i>
                    <span style="color:rgba(0,0,0)">上传</span>
                  </el-button>
                </ms-upload>
                <el-button v-show="isEdit" disabled class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
                <template v-if="fileListOne.length > 0">
                  <div class="file-box" @mouseenter="enterOne" @mouseleave="leaveOne" v-for="(item, index) in fileListOne" :key="item.fileName">
                    <div class="file-name">
                      {{ item.fileName }}
                    </div>
                    <i class="el-icon-error" v-show="iconShowOne && !isEdit" @click="clearDataByIconOne(index)" />
                  </div>
                </template>
              </div>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="75px" label="问卷描述">
              <el-input class="ms-textarea" maxlength="100" style="width:940px !important;" autosize type="textarea" v-model="msForm.questionnaireDesc" placeholder="请输入" :disabled="isEdit"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="75px" label="问卷备注">
              <el-input class="ms-textarea" maxlength="2000" style="width:940px !important;" autosize type="textarea" v-model="msForm.remarks" placeholder="请输入" :disabled="isEdit"></el-input>
            </el-form-item>
          </div>
        </div>
      </el-form>
      <ms-subtitle title="题目信息"></ms-subtitle>
      <div class="questionnaire-base-list">
        <div style="padding:12px;border-bottom:1px solid #c6cfde">
          <el-input :disabled="isEdit" style="width:500px !important" class="ms-input" v-model.trim="queryName" clearable placeholder="请输入题目名称"></el-input>
          <el-button class="ms-button ms-button-secondary-28" :disabled="isEdit" style="margin-left:20px">查询</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" :disabled="isEdit" @click="addDialog">新增</el-button>
        </div>
        <el-table ref="tableRef" class="ms-table" style="width: 100%;" row-key="rid" :data="showDataList" highlight-current-row border stripe>
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              <template v-if="header.prop == 'caozuo'">
                <el-button :disabled="isEdit" style="padding:0 !important;font-size: 12px !important" class="ms-button ms-button-text-26" type="text" @click="updateTopic(scope.row)">修改</el-button>
                <el-button :disabled="getIsDelete(scope.row)" style="padding:0 !important;font-size: 12px !important" class="ms-button ms-button-text-26" type="text" @click="deleteTopic(scope.row)">删除</el-button>
              </template>
              <template v-else-if="header.prop == 'ifMustAnswer'" slot-scope="scope">
                {{ scope.row.ifMustAnswer ? '是' : '否' }}
              </template>
              <template v-else-if="header.prop == 'preCondition'" slot-scope="scope">
                {{ scope.row.preCondition ? '是' : '否' }}
              </template>
              <template v-else-if="header.prop == 'subjectType'" slot-scope="scope">
                {{ getSubject(scope.row.subjectType) }}
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
    <template v-else>
      <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
    </template>
    <QuestionnaireDialog v-if="isShowDialog" ref="questionnaireDialog" :selectNode="selectNode" @eventRefresh="eventRefresh"></QuestionnaireDialog>
  </div>
</template>

<script>
import QuestionnaireDialog from '@/views/basic/basicQuestionnaire/components/QuestionnaireDialog.vue'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'Questionnaire',
  components: { QuestionnaireDialog },
  props: {
    isEdit: {
      require: true,
      type: Boolean,
      default: false
    },
    selectNode: {
      require: true,
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      tableKey: this.$msSystem.uuid(),
      dataList: [],
      msForm: {
        rid: null,
        questionnaireName: '',
        questionnaireType: '',
        questionnaireCode: '',
        questionnaireDesc: '',
        remarks: '',
        backImage: '',
        bannerImage: '',
        status: '',
        verNum: ''
      },
      rules: {
        questionnaireName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        questionnaireType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择类型')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      fileList: [],
      fileListOne: [],
      iconShow: false,
      iconShowOne: false,
      tableHeaderList: [
        { prop: 'num', label: '序号', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'subjectCode', label: '编码', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'subjectName', label: '题目名称', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifMustAnswer', label: '是否必填', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'subjectType', label: '类型', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'preCondition', label: '前置选项', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'caozuo', label: '操作', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true }
      ],
      queryName: '',
      isEmpty: true,
      questionnaireTypeList: [],
      isShowDialog: false
    }
  },
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_QUESTIONNAIRE_TYPE.key, data => {
      this.questionnaireTypeList = data
    })
  },
  computed: {
    showDataList() {
      return this.dataList.filter(it => it.subjectName.indexOf(this.queryName) !== -1) || []
    }
  },
  methods: {
    getIsDelete(row) {
      if (row.subjectType == 0) {
        if (row.quotation) {
          return true
        } else {
          return this.isEdit
        }
      } else {
        return this.isEdit
      }
    },
    eventRefresh() {
      this.$parent.getTdQuestionnaireNewContents(false)
    },
    deleteTopic(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该题目吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.get(this.api + '/que/deleteTdSubject-1', { rid: row.rid }, true, true, data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.$msSystem.message(data.mess, 'success')
            this.dataList = this.dataList.filter(it => it.rid !== row.rid)
            this.$parent.getTdQuestionnaireNewContents(false)
          })
        })
        .catch(() => {})
    },
    updateTopic(row) {
      this.isShowDialog = true
      this.$nextTick(() => {
        this.$refs.questionnaireDialog.setShow(row)
      })
    },
    save() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        this.$store.commit('ROUTER_LOADING', true)
        let params = {}
        if (this.selectNode.questionnaireCode == '0000') {
          params = {
            rid: null,
            questionnaireType: this.msForm.questionnaireType,
            questionnaireName: this.msForm.questionnaireName,
            tdQuestionnaireExp: {
              ...this.msForm
            }
          }
        } else {
          params = {
            ...this.selectNode,
            questionnaireType: this.msForm.questionnaireType,
            questionnaireName: this.msForm.questionnaireName,
            tdQuestionnaireExp: {
              ...this.msForm,
              rid: this.selectNode.tdQuestionnaireExp.rid
            }
          }
        }
        this.$msSystem.postJson(this.api + '/que/addOrModifyTdQuestionnaireNew-1', { ...params }, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.message(data.mess, 'success')
          this.$parent.getTdQuestionnaireNewContents()
        })
      })
    },
    add() {
      this.isEmpty = false
      this.queryName = ''
      this.dataList = []
      this.fileList = []
      this.fileListOne = []
      Object.assign(this.msForm, this.$options.data.call(this).msForm)

      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    setInit(data) {
      this.queryName = ''
      if (!data) {
        this.isEmpty = true
        return
      }
      this.isEmpty = false
      this.msForm.rid = data.rid || ''
      this.msForm.questionnaireName = data?.questionnaireName
      this.msForm.questionnaireType = data?.questionnaireType
      this.msForm.questionnaireCode = data?.questionnaireCode
      this.msForm.questionnaireDesc = data?.tdQuestionnaireExp?.questionnaireDesc
      this.msForm.remarks = data?.tdQuestionnaireExp?.remarks
      this.msForm.backImage = data?.tdQuestionnaireExp?.backImage
      this.msForm.bannerImage = data?.tdQuestionnaireExp?.bannerImage
      this.msForm.status = data?.tdQuestionnaireExp?.status
      this.msForm.verNum = data?.tdQuestionnaireExp?.verNum
      this.fileList = []
      this.fileListOne = []
      if (this.msForm.bannerImage !== '') {
        const arr = this.msForm.bannerImage?.split(',')
        arr?.forEach(item => {
          this.fileList.push({
            fileName: item?.split('/')[item?.split('/').length - 1],
            filePath: item
          })
        })
        this.$refs.uploadRef && this.$refs.uploadRef.setInitFilePathList([...this.fileList])
      }
      if (this.msForm.backImage !== '') {
        const arr = this.msForm.backImage?.split(',')
        arr?.forEach(item => {
          this.fileListOne.push({
            fileName: item?.split('/')[item?.split('/').length - 1],
            filePath: item
          })
        })
        this.$refs.uploadOneRef && this.$refs.uploadOneRef.setInitFilePathList([...this.fileListOne])
      }
      this.dataList = data?.tdQuestionnaireExp?.tdSubjectExpList || []
    },
    getSubject(type) {
      return CodeEnum.SUBJECT_TYPE_LIST.find(it => it.value == type)?.label
    },
    // 上传文件
    fileUrl(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.fileList = []
      filePathList.forEach(item => {
        if (this.fileList.findIndex(it => it.fileName == item.fileName) == -1) {
          this.fileList.push(item)
          this.msForm.bannerImage = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
        }
      })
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
    clearDataByIcon(index) {
      this.fileList.splice(index, 1)
      this.$refs.uploadRef.deleteIndex(index)
      this.msForm.bannerImage = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
      this.$forceUpdate()
    },
    // 上传文件
    fileUrlOne(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadOneRef'].submit(uid)
        }
      })
    },
    successOne(filePathList) {
      this.fileListOne = []
      filePathList.forEach(item => {
        if (this.fileListOne.findIndex(it => it.fileName == item.fileName) == -1) {
          this.fileListOne.push(item)
          this.msForm.backImage = this.fileListOne.length > 0 ? this.fileListOne.map(it => it.filePath).join(',') : null
        }
      })
    },
    fileErrorOne() {
      this.$refs.uploadOneRef.setInitFilePathList([])
    },
    // 鼠标移出
    leaveOne() {
      this.iconShowOne = false
      this.$forceUpdate()
    },
    // 鼠标进入
    enterOne() {
      this.iconShowOne = true
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIconOne(index) {
      this.fileListOne.splice(index, 1)
      this.$refs.uploadOneRef.deleteIndex(index)
      this.msForm.backImage = this.fileListOne.length > 0 ? this.fileListOne.map(it => it.filePath).join(',') : null
      this.$forceUpdate()
    },
    addDialog() {
      this.isShowDialog = true
      this.$nextTick(() => {
        this.$refs.questionnaireDialog.setShow(null)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.questionnaire {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: auto;
  .ms-form {
    //flex: 1;
    width: 100%;
    .sick-header {
      width: 100%;
      background: #f1f4f9 !important;
      border-top: 1px solid #c6cfde;
      .sick-col {
        text-align: center;
      }
    }
  }
  .file-box {
    position: relative;
    max-width: 180px;
    .file-name {
      width: 100%;
      margin: 0 10px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .el-icon-error {
      position: absolute;
      top: -2px;
      right: -5px;
      font-size: 14px !important;
      color: #a7acb3;
      cursor: pointer;
    }
  }
}
</style>
