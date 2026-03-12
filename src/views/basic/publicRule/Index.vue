<template>
  <!-- 模板管理 -->
  <div class="notice-inspection-index">
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xz="add" @xg="update" @qx="cancel" @bc="save" @sc="del" @eventExit="eventExit" @xmpz="xmpz"></action-index>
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
            label: 'dgnRuleName'
          }"
        ></config-search-index>
      </div>
      <div class="right">
        <div style="flex: 1;">
          <div style="width:100%;height:calc(100%);overflow-x: hidden;overflow-y: auto;">
            <ms-headline title="通知模板维护"></ms-headline>
            <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
              <div class="inputlist" :key="currentUid">
                <div class="time-box">
                  <el-form-item label-width="80px" label="规则名称" prop="dgnRuleName">
                    <el-input style="width:400px!important;" class="ms-input" v-model="msForm.dgnRuleName" :disabled="alldisabled" maxlength="50" clearable placeholder="请输入"></el-input>
                  </el-form-item>
                  <el-form-item label-width="40px" label="状态" prop="ifEnable">
                    <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable" :disabled="alldisabled">
                      <el-radio class="ms-radio" :label="true">启用</el-radio>
                      <el-radio class="ms-radio" :label="false">停用</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </div>
                <div class="time-box" style="width: 100%;">
                  <el-form-item label-width="80px" label="内容描述" prop="contentDesc" style="width: calc(100% - 20px);">
                    <el-input style="width:100%!important;" class="ms-textarea" type="textarea" v-model="msForm.contentDesc" :disabled="alldisabled" :autosize="{ minRows: 5 }"></el-input>
                  </el-form-item>
                </div>
                <ms-headline title="规则脚本" slotLayout="left">
                  <div v-show="!alldisabled && msForm.dgnRuleScript" style="display:flex;align-items:center;height:100%;padding-left:10px;font-size:12px;cursor: pointer" @click="testScript">
                    <span class="icon select"></span>
                    <span>运行</span>
                  </div>
                </ms-headline>
                <el-form-item label-width="0px" label="" prop="dgnRuleScript">
                  <div style="padding: 20px;">
                    <el-input style="width:100%!important;" class="ms-textarea" type="textarea" ref="msTextarea" v-model="msForm.dgnRuleScript" :disabled="alldisabled" :autosize="{ minRows: 10 }" clearable @focus="location = 1"></el-input>
                  </div>
                </el-form-item>
              </div>
              <ms-headline title="公卫主检内容"></ms-headline>
              <!-- 健康评价 -->
              <div class="inspection-public-index-health">
                <span class="inspection-public-index-health-title">健康评价</span>
                <div class="inspection-public-index-health-item">
                  <div style="padding: 5px 0;">
                    <el-form-item label-width="0px" label="" prop="adviceScript">
                      <el-input style="width:600px!important;" class="ms-textarea" ref="msTextarea2" type="textarea" v-model="msForm.adviceScript" :disabled="alldisabled" :autosize="{ minRows: 5 }" clearable @focus="location = 2"></el-input>
                    </el-form-item>
                    <InsertIndexx ref="insert" :disabled="alldisabled" style="margin-left:13px;" @eventChange="eventInsertChange($event)"></InsertIndexx>
                  </div>
                </div>
              </div>
              <!-- 健康指导 -->
              <div class="inspection-public-index-health">
                <span class="inspection-public-index-health-title">健康指导</span>
                <div class="inspection-public-index-health-item">
                  <el-checkbox class="ms-checkbox" v-model="msForm.ifCdp" :label="true" :disabled="alldisabled">纳入慢性病患者健康管理</el-checkbox>
                  <el-checkbox class="ms-checkbox" v-model="msForm.ifReview" :label="true" :disabled="alldisabled">建议复查</el-checkbox>
                  <el-checkbox class="ms-checkbox" v-model="msForm.ifRefer" :label="true" :disabled="alldisabled">建议转诊</el-checkbox>
                </div>
              </div>

              <!-- 危险因素控制 -->
              <div class="inspection-public-index-health inspection-public-index-bottom">
                <span class="inspection-public-index-health-title">危险因素控制</span>
                <div class="inspection-public-index-health-item" style=" padding: 8px 12px;border-right: none;">
                  <div>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifQsmoke" :label="true" :disabled="alldisabled">戒烟</el-checkbox>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifQdrink" :label="true" :disabled="alldisabled">健康饮酒</el-checkbox>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifQeat" :label="true" :disabled="alldisabled">饮食</el-checkbox>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifQphy" :label="true" :disabled="alldisabled">锻炼</el-checkbox>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifWeight" :label="true" :disabled="alldisabled">减体重</el-checkbox>
                    <el-form-item v-if="msForm.ifWeight" label-width="60px" label="目标至" prop="loseWeight" style="margin-right: 10px;">
                      <el-input class="ms-input ms-input-composite" style="width: 100px !important;" v-model="msForm.loseWeight" placeholder="" clearable @input="$msValidate.nonnegativeDouble($data['msForm'], 'loseWeight', 3, 0)" :disabled="alldisabled">
                        <template slot="append">Kg</template>
                      </el-input>
                    </el-form-item>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifWaistline" :label="true" :disabled="alldisabled">减腰围</el-checkbox>
                    <el-form-item v-if="msForm.ifWaistline" label-width="60px" label="目标至" prop="loseWaistline">
                      <el-input class="ms-input ms-input-composite" style="width: 100px !important;" v-model="msForm.loseWaistline" placeholder="" clearable @input="$msValidate.nonnegativeDouble($data['msForm'], 'loseWaistline', 3, 0)" :disabled="alldisabled">
                        <template slot="append">cm</template>
                      </el-input>
                    </el-form-item>
                  </div>
                  <div>
                    <el-checkbox class="ms-checkbox" v-model="msForm.ifVacc" :label="true" :disabled="alldisabled">建议接种疫苗</el-checkbox>
                    <el-form-item v-if="msForm.ifVacc" label-width="8px" label="" prop="vacc">
                      <el-tooltip class="item" :content="msForm.vacc" placement="top-start" :disabled="!msForm.vacc">
                        <ms-select-business-input :innerWidth="313" ref="vaccinationSelectRef" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="vaccinationChange()" :disabled="alldisabled" :maxLength="200"></ms-select-business-input>
                      </el-tooltip>
                    </el-form-item>
                    <el-checkbox class="ms-checkbox" style="margin-left: 8px;" v-model="msForm.ifOth" :label="true" :disabled="alldisabled">其他</el-checkbox>
                    <el-form-item v-if="msForm.ifOth" label-width="8px" label="" prop="oth">
                      <el-tooltip class="item" :content="msForm.oth" placement="top-start" :disabled="!msForm.oth">
                        <el-input class="ms-input" style="width: 312px !important;" v-model.trim="msForm.oth" placeholder="" clearable :maxlength="200" :disabled="alldisabled"></el-input>
                      </el-tooltip>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </el-form>
          </div>
        </div>
        <div style="width: 300px;border-left: 1px solid #c6cfde;">
          <ms-headline title="双击插入运行脚本变量"></ms-headline>
          <div class="search-box" style="padding: 8px 12px;">
            <div class="ms-assembly">
              <el-input class="ms-input ms-input-append-button search-input" v-model.trim="searchValue" placeholder="关键词检索" clearable @clear="fSearch" @input="fSearch" style="width: 100% !important;">
                <el-button slot="append" icon="el-icon-search" @click="fSearch"></el-button>
              </el-input>
            </div>
          </div>
          <div style="width:100%;height:calc(100% - 79px);overflow-x: hidden;overflow-y: auto;">
            <template v-for="(item, index) in variableList">
              <div class="variable-1" @dblclick="insertVariable(item)" :key="index" v-if="!searchValue || item.bhkitmName.indexOf(searchValue) > -1">
                {{ item.bhkitmName }}
              </div>
            </template>
          </div>
        </div>
        <!-- </ms-scrollbar-y> -->
      </div>
    </div>
    <ProjectConfigurationx ref="projectconfigurationrefx" @getList="getVariableList"></ProjectConfigurationx>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import InsertIndexx from './components/Insert.vue'
import ProjectConfigurationx from './components/projectconfig.vue'
export default {
  name: 'NoticeInspectionIndex',
  components: { InsertIndexx, ProjectConfigurationx },
  data() {
    return {
      value1: '',
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      menuCode: 'da3113a026013df3',
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'xmpz', disabled: false }
      ],
      alldisabled: true,
      onlyKey: 'rid',
      msForm: {
        rid: '',
        ifEnable: true,
        dgnRuleName: '',
        dgnRuleScript: '',
        contentDesc: '',
        ifCdp: false, // 是否纳入慢性病患者健康管理
        ifReview: false, // 是否建议复查
        ifRefer: false, // 是否建议转诊
        ifQsmoke: false, // 是否控制戒烟
        ifQdrink: false, // 是否控制健康饮酒
        ifQeat: false, // 是否控制饮食
        ifQphy: false, // 是否需要锻炼
        ifWeight: false, // 是否需要减体重
        loseWeight: '', // 减体重
        ifVacc: false, // 是否建议接种疫苗
        vacc: '', // 接种疫苗
        ifOth: false, // 是否有其他
        oth: '', // 其他
        adviceScript: '', // 健康评价
        ifWaistline: false, // 是否控制腰围
        loseWaistline: '' // 减腰围
      },
      oldUid: '',
      rules: {
        dgnRuleName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写规则名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        dgnRuleScript: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写规则脚本')
            },
            trigger: ['change', 'blur']
          }
        ],
        adviceScript: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写健康评价')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      dialogImageUrl: '',
      currentUid: '',
      ifOut: false,
      vaccinationList: [],
      variableList: [],
      searchValue: '',
      treeData: [], //树形数据
      location: 1 //1规则 2健康评价
    }
  },
  computed: {},
  watch: {
    // 减体重
    'msForm.ifWeight'(newValue) {
      if (!newValue) this.msForm.loseWeight = ''
    },
    // 减腰围
    'msForm.ifWaistline'(newValue) {
      if (!newValue) this.msForm.loseWaistline = ''
    },

    // 接种疫苗
    'msForm.ifVacc'(newValue) {
      if (!newValue) this.msForm.vacc = ''
      this.$nextTick(() => {
        this.$refs['vaccinationSelectRef'] && this.$refs['vaccinationSelectRef'].setDataList(this.vaccinationList)
      })
    },
    // 其他
    'msForm.ifOth'(newValue) {
      if (!newValue) this.msForm.oth = ''
    }
  },
  methods: {
    // 测试脚本运行
    testScript() {
      // 脚本替换处理
      const scriptStr = this.handlerScriptReplace()
      if (!scriptStr && this.msForm.dgnRuleScript) return this.$msSystem.message('结论脚本运行报错！', 'error')
      try {
        this.$msBases.scriptStr({}, scriptStr)
        this.$msSystem.message('结论脚本运行成功！', 'success')
      } catch (error) {
        this.$msSystem.message('结论脚本运行报错！', 'error')
      }
    },

    handlerScriptReplace() {
      const scriptStr = this.msForm.dgnRuleScript
      if (!scriptStr) return ''
      // 对脚本进行正则匹配得到包含「」的数组
      const formulaMatch = scriptStr.replace(/「.*?」/g, item => {
        let item1 = ''
        if (item) {
          item1 = item.replace('「', '').replace('」', '')
          if (item1.indexOf('「') !== -1) {
            item1 = '--'
          } else if (item1.indexOf(':') >= 0 && item1.split(':').length > 1 && item1.split(':')[1].trim() !== '') {
            item1 = 1
          } else {
            if (['骨导', '气导'].includes(item1)) {
              item1 = 1
            } else {
              item1 = '--'
            }
          }
        }
        return item1
      })
      // 此时得到的脚本为没有特殊符号的脚本，如果有则代表有不完全匹配的情况。
      if (formulaMatch.indexOf('「') != -1 || formulaMatch.indexOf('」') != -1 || formulaMatch.indexOf('--') != -1) return ''
      return formulaMatch
    },

    fSearch() {},
    xmpz() {
      const chooseList = this.variableList.filter(item => item.bhkitmId).map(item => item.bhkitmId)
      this.$refs.projectconfigurationrefx.setData(chooseList)
    },
    eventInsertChange(value) {
      if (this.alldisabled) return
      const insertTxt = '「' + value + '」'
      const elInput = this.$refs.msTextarea2.$el.firstElementChild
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
      this.msForm.adviceScript = elInput.value
    },
    // 获取接种疫苗
    vaccinationChange() {
      this.msForm.vacc = this.$refs['vaccinationSelectRef'].getInput()
    },
    //获取变量
    getVariableList() {
      this.$msSystem.get(
        this.api + '/npe/getDgnexmitmphitmconfigList-1',
        {},
        true,
        true,
        res => {
          if (res.type === '00') {
            this.variableList = [...res.dgnexmitmphitmconfigList]
          }
        },
        this.onError
      )
    },

    insertVariable(item) {
      if (this.alldisabled) return
      if (this.location == 1) {
        let insertTxt = ''
        if (item.judgMode == 1 && item.ifSingle == false) {
          insertTxt = '「集合-' + item.bhkitmName + ':' + item.bhkitmCode + '」'
        } else {
          insertTxt = '「' + item.bhkitmName + ':' + item.bhkitmCode + '」'
        }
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
        this.msForm.dgnRuleScript = elInput.value
      } else {
        const insertTxt = '「' + item.bhkitmName + ':' + item.bhkitmCode + '」'
        const elInput = this.$refs.msTextarea2.$el.firstElementChild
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
        this.msForm.adviceScript = elInput.value
      }
    },
    addPackage() {
      const addObj = {
        dgnRuleName: '新建模板',
        rid: '0000', //新增机构uid
        ifEnable: true
      }
      this.checkedUid = '0000'
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.currentUid = '0000'

      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
      })
      this.layoutActionList[0].disabled = true
    },
    // 新增
    async add() {
      console.log(123)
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

      this.resetForm()
    },
    resetForm() {
      this.msForm = {
        rid: '',
        ifEnable: true,
        dgnRuleName: '',
        dgnRuleScript: '',
        contentDesc: '',
        ifCdp: false, // 是否纳入慢性病患者健康管理
        ifReview: false, // 是否建议复查
        ifRefer: false, // 是否建议转诊
        ifQsmoke: false, // 是否控制戒烟
        ifQdrink: false, // 是否控制健康饮酒
        ifQeat: false, // 是否控制饮食
        ifQphy: false, // 是否需要锻炼
        ifWeight: false, // 是否需要减体重
        loseWeight: '', // 减体重
        ifVacc: false, // 是否建议接种疫苗
        vacc: '', // 接种疫苗
        ifOth: false, // 是否有其他
        oth: '', // 其他
        adviceScript: '', // 健康评价
        ifWaistline: false, // 是否控制腰围
        loseWaistline: '' // 减腰围
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    resetData2() {
      this.alldisabled = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = true
      this.resetForm()
    },
    // 修改
    update() {
      this.alldisabled = false
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
    },
    // 取消
    cancel() {
      this.alldisabled = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = false
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = false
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
        this.api + '/npe/addOrModifyDgnexmitmphrule-1',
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
            this.alldisabled = true
            this.$msSystem.message(data.mess, 'success')
            this.currentUid = data.rule.rid
            this.checkedUid = data.rule.rid
            this.msForm.rid = data.rule.rid
            this.checkObj = data.rule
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
      console.log(this.msForm, '/npe/deleteDgnexmitmphrule-1')
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$msSystem.postJson(
            this.api + '/npe/deleteDgnexmitmphrule-1',
            { rid: this.msForm.rid },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.currentUid = ''
                this.checkedUid = ''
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
      this.$msSystem.get(this.api + '/npe/getDgnexmitmphruleList-1', {}, true, true, this.setSearchData, this.onError)
    },
    // 设置查询数据
    setSearchData(data) {
      if (data.type === '00') {
        this.treeData = data.dgnexmitmphruleList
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
      //   this.msForm.dgnRuleName = ''
      //   this.msForm.dgnRuleScript = ''
      //   return
      // }

      this.checkObj = JSON.stringify(e)
      //
      if (!this.ifModify()) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前规则未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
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
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
          })
      } else {
        this.checkedUid = e.rid
        this.currentUid = e.rid
        this.showPage(e)
        this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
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
      const { rid } = JSON.parse(JSON.stringify(e))
      this.msForm = JSON.parse(JSON.stringify(e))
      this.uid = rid || ''
      if (this.msForm.ifVacc) {
        this.$nextTick(() => {
          this.$refs['vaccinationSelectRef']?.setInput(this.msForm.vacc)
        })
      }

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
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_VACCINATION_TYPE.key, data => {
        this.vaccinationList = data
      })
    })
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
        // margin-left: 22px;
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
  .inspection-public-index {
    &-health {
      display: -webkit-box;
      overflow-y: auto;
      border-top: 1px solid rgba(198, 207, 222, 1);
      &-title {
        display: inline-block;
        padding: 8px 16px;
        font-size: 12px;
        font-weight: 400;
        color: rgba(34, 84, 140, 1) !important;
        &:first-of-type {
          width: 104px;
          text-align: center;
        }
      }
      &-item {
        padding: 2px 12px;
        border-left: 1px solid rgba(198, 207, 222, 1);
      }
      &-nonborder {
        border-right: none;
        border-left: none;
      }
    }
    &-bottom {
      border-bottom: 1px solid rgba(198, 207, 222, 1);
    }
  }
  .icon {
    display: inline-block;
    width: 17px;
    height: 17px;
    margin-right: 3px;
    vertical-align: -1px;
    &.select {
      background: url('../../../assets/ico/ic_order.svg') center center no-repeat;
    }
  }
}
</style>
