<template>
  <!-- 模板管理 -->
  <div class="notice-inspection-index">
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xz="add" @xg="update" @qx="cancel" @bc="save" @sc="del" @dsfs="dsfs" @eventExit="eventExit"></action-index>
    <div class="content_container">
      <!-- 左侧 -->
      <div class="left" style="height:calc(100vh - 55px);">
        <!-- 查询 -->
        <config-search-index
          ref="configSearchIndex"
          @eventSelectChange="selectChange"
          :only-key="onlyKey"
          :defaultProps="{
            children: 'childList',
            label: 'tempName'
          }"
        ></config-search-index>
      </div>
      <div class="right">
        <div style="flex: 1;">
          <ms-headline title="通知模板维护"></ms-headline>
          <div style="width:100%;height:calc(100% - 35px);overflow-x: hidden;overflow-y: auto;">
            <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding: 0 30px 0 0;">
              <div class="inputlist" :key="currentUid">
                <div class="time-box">
                  <el-form-item label-width="80px" label="通知类型" prop="tempType">
                    <el-select class="ms-select" ref="concType" popper-class="ms-select-popper" v-model="msForm.tempType" :disabled="alldisabled">
                      <el-option v-for="item in templateTypeList" :key="item.value" :value="item.value" :label="item.name">{{ item.name }}</el-option>
                    </el-select>
                    <!-- <el-input style="width:200px!important;" class="ms-input" v-model="msForm.tempType" :disabled="alldisabled" clearable></el-input> -->
                  </el-form-item>
                  <el-form-item label-width="80px" label="模板名称" prop="tempName">
                    <el-input style="width:400px!important;" class="ms-input" v-model="msForm.tempName" :disabled="alldisabled" maxlength="50" clearable placeholder="请输入"></el-input>
                  </el-form-item>
                  <el-form-item label-width="40px" label="">
                    <el-button class="ms-button ms-button-operation-32" :disabled="!msForm.tempContent" @click="preview">
                      预览
                    </el-button>
                  </el-form-item>
                </div>
                <el-form-item label-width="80px" label="模板内容" prop="tempContent">
                  <el-input style="width:100%!important;" class="ms-textarea" type="textarea" ref="msTextarea" v-model="msForm.tempContent" :disabled="alldisabled" :autosize="{ minRows: 8 }" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="80px" label="模板预览">
                  <el-input style="width:100%!important;" class="ms-textarea" type="textarea" v-model="previewValue" :disabled="alldisabled" :autosize="{ minRows: 8 }" clearable></el-input>
                </el-form-item>
              </div>
            </el-form>
          </div>
        </div>
        <div style="width: 300px;border-left: 1px solid #c6cfde;">
          <ms-headline title="双击插入变量"></ms-headline>
          <div style="width:100%;height:calc(100% - 35px);overflow-x: hidden;overflow-y: auto;">
            <div class="variable-1" v-for="(item, index) in variableList" :key="index" @dblclick="insertVariable(item)">
              {{ item.paramName }}
            </div>
          </div>
        </div>
        <!-- </ms-scrollbar-y> -->
      </div>
    </div>
    <regularly-send ref="regularlySendRef" />
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import RegularlySend from './components/regularlySend.vue'
export default {
  name: 'NoticeInspectionIndex',
  components: { RegularlySend },
  data() {
    return {
      value1: '',
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      menuCode: '141ed312abec7e0d',
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'dsfs', chineseaname: '定时发送', ico: require('@/assets/ico/ic_fasongduanxin.svg'), disabled: false }
      ],
      alldisabled: true,
      onlyKey: 'rid',
      msForm: {
        rid: '',
        tempType: '',
        tempName: '',
        tempContent: ''
      },
      templateTypeList: [
        {
          name: '职业禁忌证通知',
          value: 1
        },
        {
          name: '疑似职业病通知',
          value: 2
        },
        {
          name: '复检通知',
          value: 3
        },
        {
          name: '重大异常通知',
          value: 4
        },
        {
          name: '检后随访',
          value: 5
        },
        {
          name: '检中通知',
          value: 6
        },
        {
          name: '报告领取通知',
          value: 7
        },
        {
          name: '预检通知',
          value: 8
        }
      ],
      previewValue: '',
      oldUid: '',
      rules: {
        tempType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择通知类型')
            },
            trigger: 'change'
          }
        ],
        tempName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写模板名称')
            },
            trigger: 'blur'
          }
        ],
        tempContent: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写模板内容')
            },
            trigger: 'blur'
          }
        ]
      },
      dialogImageUrl: '',
      dialogVisible: false,
      isdisabledbtn: false,
      currentUid: '',
      isUnitUse: process.env.VUE_APP_OPEN_SAAS,
      ifOut: false,
      variableList: [
        // { name: '姓名', value: '张三' },
        // { name: '年龄', value: '20' },
        // { name: '证件号码', value: '320222199307081922' },
        // { name: '用人单位', value: 'xxxx有限公司' },
        // { name: '用工单位', value: 'aaaa有限公司' },
        // { name: '登记日期', value: '2024-01-01' },
        // { name: '体检日期', value: '2024-01-01' },
        // { name: '主检结论', value: '张三' },
        // { name: '处理建议', value: '张三' },
        // { name: '机构名称', value: 'xxxx体检中心' },
        // { name: '机构地址', value: 'xxx市xxx区xxx路xx号' }
      ]
    }
  },
  computed: {},
  watch: {},
  methods: {
    //获取短信变量列表
    getVariableList() {
      this.$msSystem.get(
        this.api + '/npe/getTbSmsParamList-1',
        {},
        true,
        true,
        res => {
          if (res.type === '00') {
            this.variableList = res.smsParamList
          }
        },
        this.onError
      )
    },

    preview() {
      // previewValue
      let result = this.msForm.tempContent
      this.variableList.forEach(item => {
        result = result.replaceAll(new RegExp('「' + item.paramName + '」', 'g'), item.paramValue)
      })
      this.previewValue = result
    },
    insertVariable(item) {
      if (this.alldisabled) return
      const insertTxt = '「' + item.paramName + '」'
      const elInput = this.$refs.msTextarea.$el.firstElementChild
      const startPos = elInput.selectionStart
      const endPos = elInput.selectionEnd
      if (startPos === undefined || endPos === undefined) return
      const txt = elInput.value
      const result = txt.substring(0, startPos) + insertTxt + txt.substring(endPos)
      elInput.value = result
      elInput.focus()
      this.$nextTick(() => {
        elInput.selectionStart = startPos + insertTxt.length
        elInput.selectionEnd = startPos + insertTxt.length
      })
      this.msForm.tempContent = elInput.value
    },
    addPackage() {
      const addObj = {
        tempName: '新建模板',
        rid: '0000', //新增机构uid
        ifEnable: true
      }
      this.previewValue = ''
      this.checkedUid = '0000'
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.currentUid = '0000'

      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
      })
      this.layoutActionList[0].disabled = true
      this.layoutActionList[5].disabled = true
    },
    // 新增
    async add() {
      if (!this.ifModify()) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前模板信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.oldUid = this.currentUid
            this.addPackage()

            this.resetData()
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
          })
      } else {
        this.oldUid = this.currentUid
        this.addPackage()
        this.resetData()
      }
    },
    resetData() {
      this.alldisabled = false
      this.layoutActionList[0].disabled = true
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
      this.layoutActionList[4].disabled = true

      this.msForm.rid = ''
      this.msForm.tempType = ''
      this.msForm.tempName = ''
      this.msForm.tempContent = ''
    },
    resetData2() {
      this.alldisabled = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = true

      this.msForm.rid = ''
      this.msForm.tempType = ''
      this.msForm.tempName = ''
      this.msForm.tempContent = ''
    },
    // 修改
    update() {
      this.alldisabled = false
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
      this.layoutActionList[5].disabled = true
    },
    // 取消
    cancel() {
      this.alldisabled = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = false
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = false
      this.layoutActionList[5].disabled = false
      this.previewValue = ''
      if (this.checkObj) {
        this.showPage(JSON.parse(this.checkObj))
      } else {
        this.resetData2()
      }
      if (this.checkedUid == '0000') {
        this.treeData.shift()
        // this.currentUid = this.treeData[0].uid
        this.$refs.configSearchIndex.setDataList(this.treeData)
        this.$nextTick(() => {
          this.currentUid = this.oldUid
          this.checkedUid = this.oldUid
          this.$refs.configSearchIndex.setCurrentNode(this.oldUid)
        })
      }
    },
    // 保存
    save() {
      this.$refs.msForm.validate((val, err) => {
        if (val) {
          this.saveData()
        }
      })
    },
    // 保存数据
    saveData() {
      let params = {}
      params = JSON.parse(JSON.stringify(this.msForm))
      const data = {
        ...params
      }
      if (data.rid == '0000') {
        delete data.rid
      }
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyTbSmsTemplate-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.layoutActionList[0].disabled = false
            this.layoutActionList[1].disabled = false
            this.layoutActionList[2].disabled = true
            this.layoutActionList[3].disabled = true
            this.layoutActionList[4].disabled = false
            this.layoutActionList[5].disabled = false
            this.alldisabled = true
            this.$msSystem.message(data.mess, 'success')
            this.currentUid = data.smsTemplate.rid
            this.checkedUid = data.smsTemplate.rid

            this.msForm.rid = data.smsTemplate.rid
            this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
            this.getDataList()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    //删除
    async del() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$msSystem.postJson(
            this.api + '/npe/deleteTbSmsTemplate-1',
            { rid: this.msForm.rid },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.currentUid = ''
                this.currentUid = ''
                this.getDataList()
                this.resetData2()
                this.oldData = ''
                // this.$refs.configSearchIndex.setCurrentNode(this.treeData[0].uid)
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
            },
            this.onError
          )
        })
        .catch(() => {})
    },
    // 定时发送
    dsfs() {
      this.$refs.regularlySendRef.open()
    },
    eventExit() {
      if (this.ifModify()) {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      } else {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      }
    },
    // 获取数据
    getDataList() {
      this.$msSystem.get(this.api + '/npe/getTbSmsTemplateList-1', {}, true, true, this.setSearchData, this.onError)
    },
    // 设置查询数据
    setSearchData(data) {
      if (data.type === '00') {
        this.treeData = data.tbSmsTemplateList.map(item => {
          return { ...item, ifChoose: false }
        })
        this.$refs.configSearchIndex.setDataList(this.treeData)
        if (this.currentUid) {
          this.$refs.configSearchIndex.setCurrentNode(this.currentUid)
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 点击树节点触发
    async selectChange(e) {
      // if (!e.isChild) {
      //   this.msForm.rid = ''
      //   this.msForm.tempType = ''
      //   this.msForm.tempName = ''
      //   this.msForm.tempContent = ''
      //   return
      // }

      this.checkObj = JSON.stringify(e)
      //
      if (!this.ifModify()) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前机构信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            if (this.checkedUid == '0000') {
              this.treeData.shift()
              this.$refs.configSearchIndex.setDataList(this.treeData)
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(e.rid)
              })
            }
            this.showPage(e)
            this.checkedUid = e.rid
            this.currentUid = e.rid
            this.$refs.configSearchIndex.setCurrentNode(e.rid)
            this.previewValue = ''
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
          })
      } else {
        this.checkedUid = e.rid
        this.currentUid = e.rid
        this.showPage(e)
        this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
        this.previewValue = ''
      }
    },
    showPage(e, bool = false) {
      if (!bool) {
        this.alldisabled = true
        this.layoutActionList[0].disabled = false
        this.layoutActionList[1].disabled = false
        this.layoutActionList[2].disabled = true
        this.layoutActionList[3].disabled = true
        this.layoutActionList[4].disabled = false
      }
      if (this.ifOut) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        Tools.disabledLayoutActionBtn(this.layoutActionList)
      }
      const { rid, tempType, tempName, tempContent } = JSON.parse(JSON.stringify(e))
      this.msForm.rid = rid //???wuyuzi
      this.msForm.tempType = tempType
      this.msForm.tempName = tempName
      this.msForm.tempContent = tempContent
      this.uid = rid || ''

      this.$nextTick(() => {
        this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
        this.$refs.msForm.clearValidate()
      })
    },
    ifModify() {
      return this.$msSm.md5(JSON.stringify(this.msForm)) === this.oldData || !this.oldData
    }
  },
  async created() {
    this.getVariableList()
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.first = 1
    this.getDataList()
  }
}
</script>

<style lang="less" scoped>
.variable-1 {
  padding: 8px 0 8px 20px;
  font-size: 12px;
  background: #fff;
  &:nth-child(even) {
    background: #f1fafe;
  }
}
/deep/.config-search-index {
  background: transparent;
}
/deep/ .el-tree {
  background: transparent;
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__wrap {
  background: #f2f7f9 !important;
}
/deep/.ms-input .el-input__suffix .el-input__suffix-inner .el-input__icon.ms-input-icon {
  display: inline-block;
  width: 28px !important;
  height: 28px !important;
  background: url('../../../assets/ico/ic_location.svg') no-repeat;
  background-position: center;
  background-size: 60%;
}
.notice-inspection-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .content_container {
    display: flex;
    // flex: 1;
    height: calc(100% - 52px);
    .left {
      width: 260px;
      height: 100%;
      border-right: 4px solid #d1d6df;
    }
    .right {
      display: flex;
      // flex: 1;
      width: calc(100% - 260px);
      .inputlist {
        display: flex;
        flex-direction: column;
        margin-top: 8px;
        margin-left: 22px;
        /deep/.ms-cascader-area .ms-input {
          width: 578px !important;
        }
      }
      .formstyle {
        .ms-subtitle-button {
          width: 50px;
          height: 30px;
          // box-shadow: 0px 4px 13px -9px #c2d0df, 0px 0px 0px 0px #c6cfde inset, 0px -1px 0px 0px #c6cfde inset !important;
          padding-right: 60px;
          line-height: 30px;
          background: linear-gradient(180deg, #fff, #f2f7f9) !important;
          .el-button {
            padding: 0;
            font-size: 12px;
            color: rgba(0, 0, 0, 1);
            i {
              float: left;
              width: 12px;
              height: 12px;
              margin-right: 4px;
            }
          }
          &-edit {
            content: url('../../../assets/images/basic/edit.svg');
          }
          &-add {
            content: url('../../../assets/images/basic/add.svg');
          }
        }
      }
      .ms-button-text-icon-28 {
        height: 26px !important;
        border: none !important;
        box-shadow: none !important;
      }
      .choose {
        font-size: 12px !important;
        color: rgba(38, 131, 235, 1) !important;
      }
      .container {
        width: 100%;
        background: rgba(255, 255, 255, 1);
        background-blend-mode: normal;
        box-shadow: 0 0 16px rgba(180, 195, 217, 0.5);
      }
    }
  }
  .time-box {
    display: flex;
    align-items: center;
    .line {
      width: 20px;
      height: 1px;
      margin: 0 3px 8px;
      background: #c6cfde;
    }
    /deep/.ms-time-picker {
      width: 120px !important;
      .el-input__inner {
        height: 28px !important;
        padding: 0 26px 0 8px !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 26px !important;
        color: #202937 !important;
        background: #fff !important;
        border: 1px solid #c6cfde;
        border-radius: 4px !important;
      }
      .el-input__prefix,
      .el-input__suffix {
        top: -5px !important;
      }
      .el-input__prefix {
        display: none !important;
      }
      &.is-disabled {
        .el-input__inner {
          background: #f2f7f9 !important;
          border: 1px solid #c6cfde !important;
        }
      }
    }
  }
  .week-grid-container {
    display: grid;
    grid-template-rows: 24px;
    grid-template-columns: 72px 72px 72px 72px 72px 72px 72px;
    padding-bottom: 20px;
    padding-left: 110px;
    &-item {
      line-height: 24px;
      text-align: center;
      cursor: pointer;
      background: #fff;
      border: 1px solid #c6cfde;
    }
    .active {
      color: #41b678;
      background: #f1fcfe;
      border: 1px solid #41b678;
      box-shadow: 0 1px 0 0 #e3e7ed, 0 1px 0 0 #f5f7fb;
    }
  }
  .month-grid-container {
    display: grid;
    grid-template-rows: 24px 24px 24px 24px 24px;
    grid-template-columns: 72px 72px 72px 72px 72px 72px 72px;
    padding-bottom: 20px;
    padding-left: 110px;
    &-item {
      line-height: 24px;
      text-align: center;
      cursor: pointer;
      background: #fff;
      border: 1px solid #c6cfde;
    }
    .active {
      color: #41b678;
      background: #f1fcfe;
      border: 1px solid #41b678;
      box-shadow: 0 1px 0 0 #e3e7ed, 0 1px 0 0 #f5f7fb;
    }
  }
  .ms-upload-image-view {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    margin-right: 10px;
    cursor: pointer;
    user-select: none;
    background: #fcfdff;
    border: 1px dashed #a8b6cd;
    border-radius: 2px;
    &-icon {
      position: absolute;
      top: 0;
      left: 2px;
    }
    .ms-upload-image-visible {
      width: 48px;
      height: 48px;
      object-fit: contain;
    }
    .icon_op-Delete-L {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 10;
      display: none;
      width: 100%;
      height: 100%;
      font-size: 18px;
      line-height: 72px;
      color: #fff;
      text-align: center;
      cursor: pointer;
      background: rgba(0, 0, 0, 0.5);
    }
    &:hover .icon_op-Delete-L {
      display: block;
    }
  }
  .ms-upload-image-view-hide {
    border: none;
  }
}
</style>
