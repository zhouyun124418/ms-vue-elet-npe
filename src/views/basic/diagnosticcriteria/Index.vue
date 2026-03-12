<template>
  <!-- 诊断标准维护 -->
  <div class="diagnostic-criteria-index">
    <div>
      <!-- 工具栏 -->
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xz="xz" @xg="xg" @quxiao="quxiao" @bc="bc" @eventExit="eventExit"></action-index>
      <!-- 打印 -->
      <pdf-printer ref="printer" :uid="uid" @closedialog="closedialog" :showleft="false" :showHead="false"></pdf-printer>
    </div>
    <div class="container">
      <div class="left">
        <config-search-index ref="configSearchIndex" :onlyKey="onlyKey" :width="400" :defaultExpandAll="defaultExpandAll" @eventSelectChange="selectChange" @searchTree="searchTree" :show-switch="true"></config-search-index>
      </div>
      <div class="right">
        <ms-headline title="诊断标准"></ms-headline>
        <div class="scrollbarRef" style="height:calc(100% - 85px);overflow-x: auto;overflow-y: auto;">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
            <el-row style="width:98%;">
              <div class="first">
                <!-- 标准名称 -->
                <el-col :span="12">
                  <el-form-item label-width="85px" style="width:100%;" label="标准名称" prop="stndnam">
                    <el-input style="width:100%!important;" class="ms-input" v-model="msForm.stndnam" @input="stndcodInput" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 标准编号 -->
                <el-col :span="12">
                  <el-form-item label-width="70px" style="width:100%;" label="标准编号" prop="stndcod">
                    <el-input style="width:100%!important;" class="ms-input" v-model="msForm.stndcod" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="second">
                <!-- 拼音简写 -->
                <el-col :span="12">
                  <el-form-item label-width="85px" style="width:100%;" label="拼音简写" prop="pyxName">
                    <el-input style="width:100%!important;" class="ms-input" v-model="msForm.pyxName" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 序号 -->
                <el-col :span="6">
                  <el-form-item label-width="70px" style="width:100%;" label="序号" prop="num">
                    <el-input style="width:100%!important;" class="ms-input" v-model="msForm.num" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 状态 -->
                <el-col :span="6">
                  <el-form-item label-width="40px" style="width:100%;" label="状态" prop="ifEnable">
                    <el-radio-group v-model="msForm.ifEnable" :disabled="alldisabled">
                      <el-radio class="ms-radio" :label="true">启用</el-radio>
                      <el-radio class="ms-radio" :label="false">停用</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="third">
                <!-- 批准日期 -->
                <el-col :span="12">
                  <el-form-item label-width="85px" style="width:100%;" label="批准日期" prop="rtfydte">
                    <el-date-picker class="ms-date-picker" style="width:100%!important;" popper-class="ms-date-picker-popper" v-model="msForm.rtfydte" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :disabled="alldisabled"></el-date-picker>
                  </el-form-item>
                </el-col>
                <!-- 实施日期 -->
                <el-col :span="12">
                  <el-form-item label-width="70px" style="width:100%;" label="实施日期" prop="rundte">
                    <el-date-picker class="ms-date-picker" style="width:100%!important;" popper-class="ms-date-picker-popper" v-model="msForm.rundte" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :disabled="alldisabled"></el-date-picker>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="fourth">
                <!-- 标准文件 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="标准文件" prop="annexPath">
                    <div class="upload" style="width:100%!important;">
                      <ms-upload ref="uploadRef" @showFileList="showFileList" @fileUrl="fileUrl" @success="success" @error="error" accept=".pdf" :multiple="false" :limit="1" :disabled="alldisabled">
                        <el-button id="ms-button-fir" class="ms-button ms-button-text-icon-28" :disabled="alldisabled">
                          <i class="iconfont icon_op-Upload-F"></i>
                          <span style="color:rgba(0,0,0)">上传</span>
                        </el-button>
                      </ms-upload>
                      <el-button id="ms-button-sec" class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-download-F" @click="downloadTemplate" :disabled="!msForm.annexName">下载</el-button>
                      <el-button id="ms-button-thr" class="ms-button ms-button-text-icon-28 ms-button-thr" @click="viewTemplate" :disabled="!msForm.annexName">
                        <span style="display:flex;align-items:center;">
                          <img src="@/assets/images/basic/ic_preview.svg" style="width:16px;" />
                          <span style="color:rgb(0,0,0);">预览</span>
                        </span>
                      </el-button>
                      <!-- <el-input style="width:100%!important;" class="ms-input" v-model="msForm.annexName" :disabled="alldisabled" :readonly="true" @mouseenter.native="enter" @mouseleave.native="leave">
                        <span slot="suffix">
                          <i class="el-icon-error" v-show="iconShow" @click="clearDataByIcon" style="color:#a7acb3;fontSize:12px!important;cursor: pointer;" />
                        </span>
                      </el-input> -->
                      <div class="textContainer" @mouseenter="enter" @mouseleave="leave">
                        <span class="textWidth">
                          <el-tooltip :content="msForm.annexName" placement="top-start" :disabled="isShowtootip">
                            <span class="textStyle">
                              {{ msForm.annexName }}
                            </span>
                          </el-tooltip>
                        </span>
                        <i class="el-icon-error" v-show="!alldisabled && iconShow" @click="clearDataByIcon" style="color:#a7acb3;fontSize:12px!important;cursor: pointer;" />
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="fifth">
                <!-- 关联危害因素 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="关联危害因素" prop="badrsnCodeList">
                    <hazard-index innerWidth="100%" ref="hazardref" @eventConfirm="badrsnCodeListeventConfirm" :disabled="alldisabled"></hazard-index>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="fifth">
                <!-- 在岗状态 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="在岗状态">
                    <el-select style="width:100% !important;" multiple class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" placeholder="请选择" clearable :disabled="alldisabled">
                      <el-option v-for="item in workStatus" :key="item.key" :label="item.value" :value="item.key"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="sixth">
                <!-- 关联职业病 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="关联职业病" prop="aimpathermaIdList">
                    <ms-complex innerWidth="100%" :ref="aimpathermaRef" dataPyxNameFiled="pyxName" dataNameFiled="aimpathermaName" dataCodeFiled="rid" dataUpCodeFiled="" @eventConfirm="aimpathermaIdListeventConfirm" :disabled="alldisabled"></ms-complex>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="seventh">
                <!-- 关联禁忌证 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="关联禁忌证" prop="contraindicationIdList">
                    <ms-complex innerWidth="100%" :ref="contraindicationRef" dataPyxNameFiled="pyxName" dataNameFiled="contraindicationName" dataCodeFiled="rid" dataUpCodeFiled="" @eventConfirm="contraindicationIdListeventConfirm" :disabled="alldisabled"></ms-complex>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="eighth">
                <!-- 标准内容 -->
                <el-col :span="24">
                  <el-form-item label-width="85px" style="width:100%;" label="标准内容" prop="contraindicationbz">
                    <div>
                      <MsWangeditor ref="mswangeditorref" @change="contraindicationbzchange" :height="400" :disable="alldisabled" :disabledMenus="['image', 'video', 'table', 'code', 'emoticon']"></MsWangeditor>
                    </div>
                  </el-form-item>
                  <div class="tipheight"></div>
                </el-col>
              </div>
            </el-row>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MsWangeditor from '@/components/layout/wangeditor/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

export default {
  name: '',
  // 定义属性
  components: {
    MsWangeditor
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '76e38bec55af1a76',
      file: this.$store.state.file,
      uid: '',
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true }
      ],
      printList: {
        reportType: '',
        api: '',
        dataList: [{ uid: 1, name: '', chinesename: '', filepath: '', params: {} }]
      },
      input: '',
      alldisabled: true,
      defaultProps: {
        label: 'codeName'
      },
      onlyKey: 'rid',
      defaultExpandAll: false,
      iconShow: false,
      msForm: {
        stndnam: '',
        stndcod: '',
        pyxName: '',
        rtfydte: '',
        rundte: '',
        num: '',
        ifEnable: true,
        annexName: '',
        annexPath: '',
        contraindicationbz: '',
        badrsnCodeList: [],
        contraindicationIdList: [],
        aimpathermaIdList: [],
        workStateCodeList: []
      },
      maxNum: 0,
      rules: {
        stndnam: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请输入标准名称')
          },
          trigger: ['change', 'blur']
        },
        stndcod: {
          required: true,
          validator: (rule, value, callback) => {
            const arr = this.treeData.filter(obj => {
              if (obj.rid == this.checkrid) return
              return obj.stndcod === value
            })
            if (arr.length > 0) {
              return callback(new Error('标准编号不可重复'))
            }
            return this.$msValidate.message(rule, value, callback, '请输入标准编号')
          },
          trigger: ['change', 'blur']
        },
        pyxName: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请输入拼音简写')
          },
          trigger: ['change', 'blur']
        },
        num: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请输入序号')
          },
          trigger: ['change', 'blur']
        },
        badrsnCodeList: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请选择关联危害因素')
          },
          trigger: ['change', 'blur']
        }
      },
      workStatus: [],
      isShowtootip: true,
      aimpathermaRef: 'complex_' + this.$msSystem.uuid(),
      contraindicationRef: 'complex_' + this.$msSystem.uuid(),
      checkrid: null,
      ishover: false,
      ifFirst: true,
      isSave: false,
      isupload: false,
      ifOut: false
    }
  },
  // 方法集合
  methods: {
    textContainerChange(offsetWidth, offsetHeight) {
      this.textContainerOffsetWidth = offsetWidth
      if (this.textContainerOffsetWidth - this.textStyleWidth > 22) {
        this.isShowtootip = true
        // document.getElementsByClassName('textWidth')[0].style.width = this.textStyleWidth + 'px'
      } else {
        this.isShowtootip = false

        // document.getElementsByClassName('textWidth')[0].style.width = this.textContainerOffsetWidth - this.textStyleWidth + 'px'
      }
    },
    textStyleChange(offsetWidth, offsetHeight) {
      this.textStyleWidth = offsetWidth
      if (this.textContainerOffsetWidth - this.textStyleWidth > 22) {
        this.isShowtootip = true

        // document.getElementsByClassName('textWidth')[0].style.width = this.textStyleWidth + 'px'
      } else {
        this.isShowtootip = false

        // document.getElementsByClassName('textWidth')[0].style.width = this.textContainerOffsetWidth - this.textStyleWidth + 'px'
      }
    },
    clearData() {
      this.msForm = {
        stndnam: '',
        stndcod: '',
        pyxName: '',
        rtfydte: '',
        rundte: '',
        num: 0,
        ifEnable: true,
        annexName: '',
        annexPath: '',
        contraindicationbz: '',
        badrsnCodeList: [],
        contraindicationIdList: [],
        aimpathermaIdList: [],
        workStateCodeList: []
      }
      this.datEecho()
    },
    addObj() {
      if (this.checkrid) {
        this.oldRid = this.checkrid
      }
      const addObj = {
        name: '新建诊断标准',
        rid: '0000', //新建诊断标准rid
        ifEnable: true
      }
      this.checkrid = '0000'
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
      })
      this.clearData()
      this.alldisabled = false
      this.layoutActionList = [
        { name: 'xz', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: false },
        { name: 'bc', disabled: false }
      ]
      this.ifFirst = true
      this.$refs.mswangeditorref.setHtml(this.msForm.contraindicationbz)
      this.$refs.msForm.resetFields()
      this.msForm.num = this.maxNum + 1
    },
    // 新增
    xz() {
      if (!this.alldisabled) {
        if (this.isModify()) {
          this.addObj()
        } else {
          const res = this.$msSystem
            .windowTop()
            .vm.$confirm('当前诊断标准未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              this.addObj()
            })
            .catch(() => {})
          if (res !== 'confirm') {
            return
          }
        }
      } else {
        this.addObj()
      }
    },
    // 修改
    xg() {
      if (this.msForm.ifStd && !this.users.ifSuperAdmin) return this.$msSystem.message('该数据关联职业健康相关标准，不能修改！', 'error')
      this.alldisabled = false
      this.layoutActionList = [
        { name: 'xz', disabled: true },
        { name: 'xg', disabled: true },
        { name: 'quxiao', disabled: false },
        { name: 'bc', disabled: false }
      ]
    },
    // 取消
    quxiao() {
      if (this.checkrid == '0000') {
        this.checkrid = this.oldRid
        this.treeData.shift()
        this.$refs.configSearchIndex.setDataList(this.treeData)
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(this.oldRid)
        })
      }
      this.layoutActionList = [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'quxiao', disabled: true },
        { name: 'bc', disabled: true }
      ]
      this.alldisabled = true
      this.isupload = false
      this.getDgnstnd(this.checkrid)
    },
    // 富文本内容变化事件
    contraindicationbzchange(val) {
      this.msForm.contraindicationbz = val
      if (this.ifFirst) {
        this.ifFirst = false
      }
    },
    isModify() {
      return this.oldData == this.$msSm.md5(JSON.stringify(this.msForm))
    },
    // 保存
    bc() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.isSave = true
          this.submit()
        }
      })
    },
    saveData() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyDgnstnd-1',
        { ...this.msForm },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.alldisabled = true
            this.isSave = false
            this.layoutActionList = [{ name: 'xz' }, { name: 'xg', disabled: false }, { name: 'quxiao', disabled: true }, { name: 'bc', disabled: true }]
            if (this.checkrid == '0000') {
              this.checkrid = data.rid
            }
            if (data.rid) {
              this.msForm.rid = data.rid
            }
            this.getDgnstndList()
            this.$msSystem.message(data.mess, 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 关闭打印弹窗触发
    closedialog() {},
    // 退出
    eventExit() {
      if (!this.isModify()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    // 获取诊断标准最大序号
    getDgnstndMaxNum() {
      this.$msSystem.get(
        this.api + '/npe/getDgnstndMaxNum-1',
        {},
        true,
        true,
        data => {
          if (data.type == '00') {
            this.maxNum = data.maxNum
          }
        },
        this.onError
      )
    },
    // 获取左侧数据
    getDgnstndList() {
      this.$msSystem.get(this.api + '/npe/getDgnstndList1-1', { searchStr: '' }, true, true, this.getDgnstndListSuccess, this.onError)
    },
    getDgnstndListSuccess(data) {
      if (data.type === '00') {
        data.dgnstndList.forEach(obj => {
          obj.name = obj.stndcod + '  ' + obj.stndnam
          obj.ifChoose = true
        })
        if (data.dgnstndList.length <= 0) {
          this.layoutActionList = [
            { name: 'xz', disabled: false },
            { name: 'xg', disabled: true },
            { name: 'quxiao', disabled: true },
            { name: 'bc', disabled: true }
          ]
          if (this.ifOut) {
            // 外出体检禁用 新增、修改、取消、保存、删除按钮
            Tools.disabledLayoutActionBtn(this.layoutActionList)
          }
        }
        this.treeData = data.dgnstndList
        this.$refs.configSearchIndex.setDataList(this.treeData)
        if (!this.checkrid) {
          const obj = this.treeData.find(obj => {
            return obj.ifEnable
          })
          this.checkrid = obj.rid || null
          this.selectChange(obj, false)
        }
        this.$refs.configSearchIndex.setCurrentNode(this.checkrid)
        this.getDgnstndMaxNum()
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },
    // 点击树节点
    selectChange(node, bool = true) {
      if (bool && this.checkrid === node.rid) return
      if (!this.alldisabled) {
        if (this.isModify()) {
          this.checkrid = node.rid
          this.$store.commit('ROUTER_LOADING', true)
          this.getDgnstnd(node.rid)
        } else {
          const res = this.$msSystem
            .windowTop()
            .vm.$confirm('当前诊断标准未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              if (this.treeData[0].rid == '0000') {
                this.treeData.shift()
                this.$refs.configSearchIndex.setDataList(this.treeData)
              }
              if (this.checkrid) {
                this.oldRid = this.checkrid
              }
              this.checkrid = node.rid
              this.$refs.configSearchIndex.setCurrentNode(this.checkrid)

              this.$store.commit('ROUTER_LOADING', true)
              this.getDgnstnd(node.rid)
            })
            .catch(() => {
              this.$refs.configSearchIndex.setCurrentNode(this.checkrid)
            })
          if (res !== 'confirm') {
            return
          }
        }
      } else {
        this.checkrid = node.rid
        this.$store.commit('ROUTER_LOADING', true)
        this.getDgnstnd(node.rid)
      }
    },
    // 获取详情
    getDgnstnd(rid) {
      this.$msSystem.get(this.api + '/npe/getDgnstnd-1', { rid }, true, true, this.getDgnstndSuccess, this.onError)
    },
    getDgnstndSuccess(data) {
      if (data.type === '00') {
        this.isupload = false
        this.ifFirst = true
        this.msForm = { workStateCodeList: [], stndnam: '', stndcod: '', pyxName: '', rtfydte: '', rundte: '', ifEnable: true, annexName: '', annexPath: '', contraindicationbz: '', badrsnCodeList: [], contraindicationIdList: [], aimpathermaIdList: [], ...data.dgnstnd }
        if (this.msForm.contraindicationbz) this.$refs.mswangeditorref.setHtml(this.msForm.contraindicationbz)
        // 数据回显
        this.datEecho()

        this.getWorkStatusList()
        this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
        this.alldisabled = true
        this.isSave = false
        this.layoutActionList = [
          { name: 'xz', disabled: false },
          { name: 'xg', disabled: false },
          { name: 'quxiao', disabled: true },
          { name: 'bc', disabled: true }
        ]
        if (this.ifOut) {
          // 外出体检禁用 新增、修改、取消、保存、删除按钮
          Tools.disabledLayoutActionBtn(this.layoutActionList)
        }
        this.$refs.mswangeditorref.setHtml(this.msForm.contraindicationbz)
        this.printList.dataList[0].filepath = this.msForm.annexPath
        this.printList.dataList[0].chinesename = this.msForm.annexName.substring(0, this.msForm.annexName.indexOf('.'))
        this.timmer = setTimeout(() => {
          // this.$refs.msForm.clearValidate([`contraindicationbz`])
          this.$nextTick(() => {
            this.$refs.msForm.clearValidate()
          })
        }, 100)
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    TimeoutClear() {
      if (this.timmer === null) return
      clearTimeout(this.timmer)
      this.timmer = null
    },
    searchTree() {
      // this.clearData()
    },
    // 获取疑似职业病列表
    // findAimpatherma() {
    //   this.$msSystem.get(this.api + '/npe/findAimpatherma-1', {}, true, true, this.findAimpathermaSuccess, this.onError)
    // },
    // findAimpathermaSuccess(data) {
    //   if (data.type === '00') {
    //     data.contraindicationList.forEach(obj => {
    //       if (obj.upAimpathermaCode == '-1') obj.upAimpathermaCode = ''
    //     })
    //     this.$refs[this.aimpathermaRef].setLinearDataList(data.contraindicationList)
    //   }
    // },
    // // 获取职业禁忌证列表
    // findContraindicationList() {
    //   this.$msSystem.get(this.api + '/npe/findContraindicationList-1', {}, true, true, this.findContraindicationListSuccess, this.onError)
    // },
    // findContraindicationListSuccess(data) {
    //   if (data.type === '00') {
    //     this.$refs[this.contraindicationRef].setLinearDataList(data.contraindicationList)
    //   }
    // },
    // 数据回显
    datEecho() {
      this.$nextTick(() => {
        // 危害因素回显
        this.$refs.hazardref.setEchoCheckDataCodeList(this.msForm.badrsnCodeList)
        // 关联职业病回显
        this.$refs[this.aimpathermaRef].setEchoCheckDataCodeList(this.msForm.aimpathermaIdList)
        // 关联禁忌症回显
        this.$refs[this.contraindicationRef].setEchoCheckDataCodeList(this.msForm.contraindicationIdList)
      })
    },
    stndcodInput(e) {
      this.msForm.pyxName = this.$msBases.pyCamelChars(e)
    },
    // 鼠标进入
    enter() {
      if (this.msForm.annexName) {
        this.iconShow = true
        this.$forceUpdate()
      }
    },
    // 鼠标移出
    leave() {
      this.iconShow = false
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIcon() {
      this.msForm.annexName = ''
      this.msForm.annexPath = ''
      this.$refs.uploadRef.deleteIndex(0)
      this.$forceUpdate()
    },
    // 下载
    downloadTemplate() {
      this.isdownload = true
      if (this.isupload) {
        this.submit()
      } else {
        this.$refs.printer.exportpdf(this.printList)
      }
    },
    // 预览
    viewTemplate() {
      this.isdownload = false
      if (this.isupload) {
        this.submit()
      } else {
        this.$refs.printer.showpreview(this.printList)
      }
    },
    // 上传文件
    showFileList(showFileList) {
      this.isupload = true
      this.msForm.annexName = showFileList[0] || ''
      this.$forceUpdate()
    },
    fileUrl(windowUrl) {
      // this.msForm.annexPath = windowUrl
    },
    submit() {
      let folderName = ''
      if (this.msForm.annexPath !== '' && this.msForm.annexPath !== null && this.msForm.annexPath !== undefined) {
        folderName = Tools.subFolderName(this.msForm.annexPath)
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/generateUploadFileUid-1',
        { folderName, folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_1.key },
        true,
        true,
        data => {
          if (data.type === '00') {
            const uid = data.uid
            this.$refs.uploadRef.submit(uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    success(filePathList) {
      // 保存
      if (this.isSave) {
        this.msForm.annexPath = filePathList[0]?.filePath || this.msForm.annexPath
        this.saveData()
      } else {
        this.printList.dataList[0].filepath = filePathList[0]?.filePath || this.msForm.annexPath
        this.printList.dataList[0].chinesename = this.msForm.annexName.substring(0, this.msForm.annexName.indexOf('.'))
        // 下载
        if (this.isdownload) {
          this.$refs.printer.exportpdf(this.printList)
        } else {
          // 预览
          this.$refs.printer.showpreview(this.printList)
        }
      }
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    // 关联危害因素
    badrsnCodeListeventConfirm() {
      this.msForm.badrsnCodeList = []
      this.$refs.hazardref.getCheckDataList()?.forEach(obj => {
        this.msForm.badrsnCodeList.push(obj.badrsnCode)
      })
      this.getWorkStatusList()
    },
    getWorkStatusList() {
      let selectArr = this.$refs.hazardref.getCheckDataList()?.map(it => it.badrsnType)
      selectArr = [...new Set(selectArr)]
      if (selectArr.length == 0) {
        this.workStatus = []
        return
      }
      if (selectArr.length > 1) {
        this.workStatus = Tools.workStateList
      } else {
        if (selectArr[0] == 4) {
          // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
          this.workStatus = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]
        } else {
          // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
          this.workStatus = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH]
        }
      }
    },
    getJjzAndZybList() {
      this.$msSystem.postJson(
        this.api + '/npe/getJjzAndZybList-1',
        { badrsnCodeList: this.msForm.badrsnCodeList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$refs[this.aimpathermaRef].setLinearDataList(data.data.zybList)
            this.$refs[this.contraindicationRef].setLinearDataList(data.data.jjzList)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    // 关联职业病
    aimpathermaIdListeventConfirm() {
      this.msForm.aimpathermaIdList = []
      this.$refs[this.aimpathermaRef].getCheckDataList()?.forEach(obj => {
        this.msForm.aimpathermaIdList.push(obj.rid)
      })
    },
    // 关联禁忌症
    contraindicationIdListeventConfirm() {
      this.msForm.contraindicationIdList = []
      this.$refs[this.contraindicationRef].getCheckDataList()?.forEach(obj => {
        this.msForm.contraindicationIdList.push(obj.rid)
      })
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    msForm: {
      handler(newV) {
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
      }
    },
    'msForm.badrsnCodeList': {
      handler(newV) {
        this.getJjzAndZybList()
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取左侧数据
    this.getDgnstndList()
    this.$msBases.listenDocumentWH(document.getElementsByClassName('textContainer'), this.textContainerChange)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('textStyle'), this.textStyleChange)
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {
    this.TimeoutClear()
  }, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
/deep/.config-search-index {
  background: transparent;
}
/deep/ .el-tree {
  background: transparent;
}
/deep/.ms-button + .ms-button {
  margin-left: 0 !important;
}
/deep/.ms-upload {
  height: 28px !important;
}
.diagnostic-criteria-index {
  width: 100%;
  height: 100%;
  .container {
    display: flex;
    width: 100%;
    height: 100%;
    .left {
      width: 400px;
      height: calc(100% - 55px);
      .search {
        height: 100%;
        border-right: 1px solid #d1d6df;
        .searchitem {
          border-bottom: 1px solid #d1d6df;
          .searchbtn {
            width: 237px !important;
            margin: 8px 0 8px 12px;
          }
        }
        .lefttree {
          height: calc(100% - 130px);
          margin-left: -8px;
        }
      }
    }
    .right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: calc(100% - 400px);
      .formstyle {
        margin-top: 8px;
      }
      .fourth {
        /deep/#ms-button-fir {
          // border-radius: 0px !important;
        }
        /deep/#ms-button-sec {
          border-radius: 0 !important;
        }
        /deep/#ms-button-thr {
          border-radius: 0 4px 4px 0 !important;
        }
        .upload {
          display: flex;
          align-items: center;
        }
        .textContainer {
          display: inline-block;
          display: flex;
          flex: 1;
          align-items: center;
          width: 0;
          > span {
            display: flex;
            display: inline-block;
            align-items: center;
            width: calc(100% - 22px);
            margin-left: 10px;
            overflow: hidden; /* 超出部分隐藏 */
            font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
            font-size: 12px;
            color: #202937 !important;
            text-overflow: ellipsis; /* 超出部分显示省略号 */
            white-space: nowrap; /* 规定段落中的文本不进行换行 */
          }
          .textStyle {
            // width: 100%;
          }
        }
        /deep/.el-upload {
          width: 100% !important;
        }
        /deep/.ms-button-text-icon-28 {
          border-radius: 4px 0 0 4px !important;
        }
        /deep/.ms-input .el-input__inner {
          border-radius: 0 4px 4px 0 !important;
        }
      }
      .eighth {
        .tipheight {
          height: 30px;
        }
      }
    }
  }
}
</style>
<style lang="less">
.el-tooltip__popper {
  width: 250px;
}
</style>
