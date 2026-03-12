<template>
  <el-dialog custom-class="ms-dialog" title="通知公告" :visible.sync="dialogVisible" width="837px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
    <div class="form-box">
      <el-form class="ms-form" key="msForm" :rules="rules" ref="msForm" :model="msForm">
        <div>
          <el-form-item label-width="120px" label="通知标题：" prop="infoTitle">
            <el-input style="width:568px !important" class="ms-input" v-model.trim="msForm.infoTitle" clearable placeholder="请输入"></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="120px" label="通知对象：" prop="userIdList">
            <NoticeIndex :ifCanSelectAll="true" ref="noticeIndex" :innerWidth="568" @eventConfirm="eventConfirm"></NoticeIndex>
          </el-form-item>
        </div>

        <div>
          <el-form-item class="file-form-item" label-width="120px" label="附件信息：" prop="" style="width:100%">
            <div class="upload" style="display:flex;width:100%!important">
              <ms-upload ref="uploadRef" @fileUrl="showFileList" @success="success" @error="fileError" accept=".doc,.docx,.xls" :multiple="true">
                <el-button class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
              <div class="file-box" v-if="msForm.informationAnnexList.length > 0">
                <div class="file-box-item" @mouseenter="enter(item, $event)" @mouseleave="leave" v-for="(item, index) in msForm.informationAnnexList" :key="index">
                  <span style="margin:0 10px;">
                    {{ item.annexName }}
                  </span>
                  <i class="el-icon-error" v-show="item.iconShow" @click="clearDataByIcon(index)" style="color:#a7acb3;font-size:12px!important;cursor: pointer;" />
                </div>
              </div>
            </div>
          </el-form-item>
        </div>

        <el-form-item label-width="120px" label="通知正文：" prop="infoContent">
          <div style="width:568px;height:500px;  border: 1px solid #ccc;" v-if="isShow">
            <Toolbar class="tool-bar" :defaultConfig="toolbarConfig" :editor="editor" />
            <!-- 编辑器 -->
            <Editor class="editor" style="height: 400px; overflow-y: hidden" v-model="msForm.infoContent" :defaultConfig="editorConfig" @onChange="onChange" @onCreated="onCreated" />
          </div>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取 消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSave">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: '',
  components: { Editor, Toolbar },
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      msForm: {
        rid: '',
        infoTitle: '',
        infoContent: '',
        informationAnnexList: [],
        userIdList: []
      },
      rules: {
        infoTitle: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入标题')
            },
            trigger: ['blur', 'change']
          }
        ],
        infoContent: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入内容')
            },
            trigger: ['blur', 'change']
          }
        ],
        informationAnnexList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请上传附件')
            },
            trigger: ['blur', 'change']
          }
        ],
        userIdList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择通知对象')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      editor: null,
      editorConfig: {
        placeholder: '请输入内容'
      },
      toolbarConfig: {
        /* 显示哪些菜单，如何排序、分组 */
        toolbarKeys: [
          'headerSelect',

          // '|',
          'fontSize',
          'fontFamily',
          // '|',
          'bold',
          'underline',
          'italic',
          'color',
          'bgColor',
          // '|',
          'indent', // 增加缩进
          'delIndent', // 减少缩进
          'justifyLeft', // 左对齐
          'justifyRight', // 右对齐
          'justifyCenter', // 居中
          'justifyJustify' // 两端对齐

          // 'lineHeight'
          // '|',
          // 'bulletedList',
          // 'numberedList',
          // 'todo',
          // 'insertLink',
          // 'insertTable'
          // '|',
          // 'codeBlock',
          // 'divider',
          // 'uploadImage',
          // 'undo',
          // 'redo'
        ]
        // excludeKeys: [ ], /* 隐藏哪些菜单 */
      },
      isShow: false
    }
  },
  mounted() {},
  methods: {
    dialogOpen() {
      this.$nextTick(() => {
        this.isShow = true
        this.num = 0

        if (this.msForm.userIdList.length > 0) {
          this.$refs.noticeIndex.setEchoCheckDataCodeList(this.msForm.userIdList)
        }
        if (this.msForm.informationAnnexList.length > 0) {
          const arr = this.msForm.informationAnnexList.map(it => {
            return {
              fileName: it.annexName,
              filePath: it.annexPath
            }
          })
          this.$refs['uploadRef'] && this.$refs['uploadRef'].setInitFilePathList(arr)
        }
        this.$refs.msForm.clearValidate()
      })
    },
    eventSave() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/systematic/addOrModifyNoticeInformation-1',
        {
          ...this.msForm
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dialogVisible = false
          this.$parent.eventSearch()
        }
      )
    },

    // 上传文件
    showFileList(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_99.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.$refs.uploadRef.setInitFilePathList([])
      filePathList.forEach(item => {
        if (this.msForm.informationAnnexList.findIndex(it => it.annexName === item.fileName) == -1) {
          this.msForm.informationAnnexList.push({
            annexName: item.fileName,
            annexPath: item.filePath
          })
        }
      })
    },
    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },
    // 鼠标移出
    leave() {
      this.msForm.informationAnnexList.forEach(it => (it.iconShow = false))
      this.$forceUpdate()
    },
    // 鼠标进入
    enter(item) {
      item.iconShow = true
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIcon(index) {
      this.fileName = ''
      this.msForm.informationAnnexList.splice(index, 1)
      this.$refs.uploadRef.deleteIndex(index)
      this.$forceUpdate()
    },
    onCreated(editor) {
      // 文本编辑器初始化调用
      this.editor = Object.seal(editor)
      if (this.msForm.infoContent) {
        this.editor.setHtml(this.msForm.infoContent)
      } else {
        this.editor.setHtml('')
      }
    },

    onChange(editor) {
      // 输入内容改变
      if (this.msForm.infoContent == '<p><br></p>') this.msForm.infoContent = ''

      // this.$emit('changeData', this.html)
      if (this.num !== 0) {
        this.$refs.msForm.validateField('infoContent')
      } else {
        this.num = 1
      }
    },
    eventConfirm() {
      this.msForm.userIdList = this.$refs.noticeIndex.getCheckDataList().map(it => it.rid)
    },

    dialogClose() {
      // 销毁文本编辑器
      this.editor && this.editor.destroy()
      this.isShow = false
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
      this.$refs.noticeIndex.setClear()
    },
    setOpen(info) {
      this.msForm.rid = info.rid
      this.msForm.infoTitle = info.infoTitle
      this.msForm.infoContent = info.infoContent
      this.msForm.informationAnnexList = info.informationAnnexList
      this.msForm.userIdList = info.userIdList
      this.dialogVisible = true
    }
  }
}
</script>
<style src="@wangeditor/editor/dist/css/style.css"></style>
<style lang="less" scoped>
/deep/ .form-box {
  padding: 18px 0;
  .tool-bar {
    border-bottom: 1px solid #ccc;
    .w-e-toolbar {
      background: rgb(240, 240, 238) !important;
    }
    .w-e-bar-item {
      // padding: 0 !important;
      > button {
        padding: 0 !important;
      }
    }
  }
  .editor {
    .italic {
      font-style: italic !important;
      em {
        font-style: italic !important;
      }
    }
  }
}
/deep/ .file-form-item {
  .el-form-item__content {
    margin-right: 150px;
  }
  .file-box {
    display: flex;
    flex: 1;
    width: 0;
    flex-wrap: wrap;
    &-item {
      position: relative;
      .el-icon-error {
        position: absolute;
        top: 0;
        right: 0;
      }
    }
  }
}
</style>
