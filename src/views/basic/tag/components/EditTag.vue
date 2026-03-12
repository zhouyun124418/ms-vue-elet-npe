<template>
  <el-dialog custom-class="ms-dialog" :title="type === 0 ? '新增标签' : '编辑标签'" width="720px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="dialogVisibleClose" :append-to-body="true" v-el-drag>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <div>
        <el-form-item label-width="80px" label="标签类型" prop="labelType">
          <el-select class="ms-select" popper-class="ms-select-popper" style="width:250px !important" v-model="msForm.labelType" placeholder="请选择">
            <el-option v-for="item in labelTypeList" :key="item.rid" :label="item.name" :value="item.rid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="80px" label="序号" prop="num">
          <el-input class="ms-input" style="width:250px !important" v-model="msForm.num" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="80px" label="标签名称" prop="labelName">
          <el-input class="ms-input" style="width:250px !important" v-model="msForm.labelName" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="80px" label="拼音简称" prop="pyxName">
          <el-input class="ms-input" style="width:250px !important" v-model="msForm.pyxName" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="80px" label="标签编码" prop="labelCode">
          <el-input class="ms-input" style="width:250px !important" v-model="msForm.labelCode" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="80px" label="上级标签">
          <ms-select-business :ref="selectBusinessRef" :innerWidth="250" dataPyxNameFiled="pyxName" dataKeyField="labelCode" dataLabelField="labelName" @eventChange="changeUplableCode" :disabled="ifChild"></ms-select-business>
        </el-form-item>
      </div>
      <div style="display: flex;">
        <el-form-item label-width="80px" label="颜色">
          <div style="width:250px !important">
            <el-color-picker class="color-picker" v-model="msForm.labelColor" :predefine="predefineColors" :show-alpha="false"></el-color-picker>
          </div>
        </el-form-item>
        <el-form-item label-width="80px" label="标签图标" style="width: 320px;">
          <div class="upload" style="display:flex;width:100%! important;">
            <ms-upload ref="uploadRef" @showFileList="showFileList" @success="success" @error="fileError" accept=".png,.jpg,.jpeg,.svg" :multiple="false" :limit="1">
              <el-button class="ms-button ms-button-text-icon-28">
                <i class="iconfont icon_op-Upload-F"></i>
                <span style="color:rgba(0,0,0)">上传</span>
              </el-button>
            </ms-upload>
            <template v-if="fileList.length > 0">
              <div class="file-box" v-for="(item, index) in fileList" :key="index">
                <span class="file-name">{{ item }}</span>
                <i class="el-icon-error" @click="delteIcon" />
              </div>
            </template>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import Tool from '../js/tool'
export default {
  name: 'EditTagIndex',
  components: {},
  props: {
    peTypeList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      selectBusinessRef: 'selectBusiness_' + this.$msSystem.uuid(),
      type: 0,
      labelTypeList: Tool.labelTypeList(),
      predefineColors: ['#FB040C', '#0408FB', '#F1F506', '#F18C8C', '#DB29F2', '#10F213', '#2AD5C9', '#220404', '#0FCAEF', '#FF8C00'],
      msForm: {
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
      },
      rules: {
        labelType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择标签类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入标签序号')
            },
            trigger: ['change', 'blur']
          }
        ],
        labelName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入标签名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入拼音简称')
            },
            trigger: ['change', 'blur']
          }
        ],
        labelCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入标签编码')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      fileList: [],
      ifUpload: false,
      ifChild: false
    }
  },
  watch: {
    // 监听标签名称输入，自动获取拼音简称
    'msForm.labelName'(newValue) {
      this.msForm.pyxName = this.$msBases.pyCamelChars(newValue)
    }
  },
  methods: {
    // 获取父级编码
    changeUplableCode() {
      const res = this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].getData()
      this.msForm.upLabelCode = res && res.labelCode
    },
    showFileList(fileList) {
      this.ifUpload = true
      this.fileList = fileList
    },
    // 获取上传文件
    success(filePathList) {
      this.msForm.labelPicPath = filePathList[0].filePath
      // 提交
      Tool.submitTagInfo(this)
    },
    // 上传失败
    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },
    // 点击输入框的×号，清空输入框中的内容
    delteIcon() {
      this.fileList = []
      this.msForm.labelPicPath = ''
      this.ifUpload = false
      this.$refs.uploadRef.deleteIndex(1)
    },
    // 确认
    confirm() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          if (this.fileList.length && this.ifUpload) return Tool.getUploadUid(this)
          // 提交
          Tool.submitTagInfo(this)
        } else {
          return false
        }
      })
    },
    //弹窗打开
    setShow(type, totalNum, tagList) {
      // form表单初始化
      this.dialogVisible = true
      Tool.initForm(this)
      this.ifChild = false
      // 设置父级标签列表
      this.$nextTick(() => {
        this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setDataList(tagList)
        this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey('')
      })
      if (~~type !== 1) {
        this.msForm.num = totalNum + 1
      }
      if (~~type === 1) Tool.getLabelparameter(this)
    },

    //弹窗关闭
    dialogVisibleClose() {
      // form表单初始化
      Tool.initForm(this)
      this.$refs.msForm.clearValidate()
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="less" scoped>
.ms-form {
  box-sizing: border-box;
  padding: 24px 24px 8px;
  /deep/.color-picker {
    height: 28px;
    .el-color-picker__trigger {
      width: 75px;
      height: 28px;
      border: 1px solid #a8b6cd !important;
      box-shadow: 0 1px 1px 0 rgba(199, 212, 233, 0.8), 0 1px 2px 0 rgba(49, 94, 168, 0.3) inset;
    }
  }
  .file-box {
    position: relative;
    flex: 1;
    max-width: 200px;
    .file-name {
      display: inline-block;
      max-width: calc(100% - 20px);
      margin-left: 10px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .el-icon-error {
      position: absolute;
      top: -2px;
      font-size: 14px !important;
      color: #a7acb3;
      cursor: pointer;
    }
  }
}
</style>
