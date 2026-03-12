<template>
  <el-dialog v-el-drag custom-class="ms-dialog" top="5vh" title="编码规则配置" width="1000px" height="960px" :visible.sync="dialogVisible" @opened="opendialog" @close="closedialog" :close-on-click-modal="false">
    <el-container>
      <el-aside width="100%" style="border-right:1px solid #C6CFDE">
        <el-form class="ms-form" ref="msForm" :key="onlykey" label-width="80px" label-position="right" :model="msForm" :rules="rules" :inline="true">
          <div style="margin-top:8px;">
            <!-- 编码类型 -->
            <el-form-item label="编码类型" prop="paramTypeStr">
              <el-input class="ms-input" style="width:410px!important;" v-model="msForm.paramTypeStr" placeholder="" clearable :disabled="true"></el-input>
            </el-form-item>
            <!-- 状态 -->
            <el-form-item label="状态" prop="state">
              <el-radio-group v-model="msForm.state">
                <el-radio class="ms-radio" :label="true">启用</el-radio>
                <el-radio class="ms-radio" :label="false">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
          <!-- 说明 -->
          <el-form-item label="说明" prop="bsDesc">
            <el-input class="ms-input" style="width:800px!important;" v-model="msForm.bsDesc" placeholder="" clearable></el-input>
          </el-form-item>
          <!-- 编码规则 -->
          <el-form-item label="编码规则" prop="impClass" style="width:calc(100% - 20px)!important;">
            <ms-select-business innerWidth="800" ref="contraindicationRef" dataPyxNameFiled="impClass" dataKeyField="impClass" dataLabelField="desciption" @eventChange="eventChange(true)"></ms-select-business>
          </el-form-item>
          <!-- 规则描述 -->
          <!-- <el-form-item label="规则描述" prop="ruleDesc">
            <el-input class="ms-input" style="width:800px!important;" v-model="msForm.ruleDesc" placeholder="" clearable></el-input>
          </el-form-item> -->
          <div>
            <!-- 前缀 -->
            <el-form-item v-if="ifStaticPfx" label="前缀" prop="pfx">
              <el-input class="ms-input" style="width:160px!important;" v-model="msForm.pfx" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 流水号 -->
            <el-form-item label="流水号" prop="ifUnique">
              <el-radio-group v-model="msForm.ifUnique">
                <el-radio class="ms-radio" :label="false">总流水号</el-radio>
                <el-radio class="ms-radio" :label="true">独立流水号</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 流水位数 -->
            <el-form-item label="流水位数" prop="codeLenth">
              <el-input class="ms-input" style="width:160px!important;" v-model="msForm.codeLenth" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 日期 -->
            <el-form-item v-if="ifDate" label="日期" prop="dateFormat">
              <ms-select-business innerWidth="160" ref="dateRef" dataPyxNameFiled="pyxName" dataKeyField="name" dataLabelField="name" @eventChange="dateEventChange"></ms-select-business>
            </el-form-item>
            <!-- 分隔符 -->
            <el-form-item v-if="ifSplitStr" label="分隔符" prop="splitStr">
              <el-input class="ms-input" style="width:160px!important;" v-model="msForm.splitStr" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 后缀 -->
            <el-form-item v-if="ifSuf" label="后缀" prop="suf">
              <el-input class="ms-input" style="width:160px!important;" v-model="msForm.suf" placeholder="" clearable></el-input>
            </el-form-item>
          </div>
        </el-form>
      </el-aside>
    </el-container>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      rid: '',
      onlykey: this.$msSystem.uuid(),
      dateList: [],
      codeRuleBoList: [], //实现类集合
      dateFormatList: [], //日期格式集合
      ifStaticPfx: false,
      ifSplitStr: false,
      ifDate: false,
      ifSuf: false,
      msForm: {
        paramTypeStr: '',
        paramType: true,
        bsDesc: '',
        pfx: '',
        splitStr: '',
        suf: '',
        codeLenth: '',
        impClass: '',
        dateFormat: '',
        ruleDesc: '',
        state: '',
        ifUnique: false
      },
      rules: {
        impClass: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请选择编码规则')
          },
          trigger: ['change', 'blur']
        },
        codeLenth: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请输入流水位数')
          },
          trigger: ['change', 'blur']
        },
        dateFormat: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请选择日期')
          },
          trigger: ['change', 'blur']
        }
      }
    }
  },
  // 方法集合
  methods: {
    opendialog() {
      this.$nextTick(() => {
        this.onlykey = this.$msSystem.uuid()
        this.getCodeRuleImpClassList()
        this.getCodeRule()
        this.$refs.msForm.clearValidate()
      })
    },
    closedialog() {
      // this.msForm = this.$options.data.call(this).msForm
      Object.assign(this.$data, this.$options.data.call(this))
      this.$refs.contraindicationRef?.setEchoDataKey()
      this.$refs.dateRef?.setEchoDataKey()
    },
    // 编辑编码规则
    submit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(this.api + '/systematic/addOrModifyCodeRule-1', { ...this.msForm }, true, true, this.addOrModifyCodeRuleSuccess, this.error)
        }
      })
    },
    addOrModifyCodeRuleSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(`${data.mess}`, 'success')
        this.dialogVisible = false
        this.$emit('getCodeRuleList')
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取编码规则详情
    getCodeRule() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/systematic/getCodeRule-1', { rid: this.rid }, true, true, this.getCodeRuleSuccess, this.error)
    },
    getCodeRuleSuccess(data) {
      if (data.type === '00') {
        this.msForm = { ...this.msForm, ...data.codeRule }
        this.$nextTick(() => {
          this.$refs.contraindicationRef?.setEchoDataKey(this.msForm.impClass)
          this.eventChange()
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 查询编码规则实现类与日期格式
    getCodeRuleImpClassList() {
      this.$msSystem.get(this.api + '/systematic/getCodeRuleImpClassList-1', {}, true, true, this.getCodeRuleImpClassListSuccess, this.error)
    },
    getCodeRuleImpClassListSuccess(data) {
      if (data.type === '00') {
        this.codeRuleBoList = data.codeRuleBoList
        data.dateFormatList.forEach(obj => {
          this.dateFormatList.push({
            name: obj,
            pyxName: obj
          })
        })
        this.$refs.contraindicationRef?.setDataList(this.codeRuleBoList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    eventChange(bool) {
      const impClassObj = this.$refs.contraindicationRef.getData()
      this.msForm.impClass = impClassObj?.impClass
      this.ifStaticPfx = impClassObj?.ifStaticPfx
      this.ifSplitStr = impClassObj?.ifSplitStr
      this.ifDate = impClassObj?.ifDate
      this.ifSuf = impClassObj?.ifSuf
      if (bool) {
        this.msForm.pfx = ''
        this.msForm.splitStr = ''
        this.msForm.suf = ''
        this.msForm.codeLenth = ''
        this.msForm.dateFormat = ''
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate()
        })
      }
      this.$nextTick(() => {
        this.$refs.dateRef?.setDataList(this.dateFormatList)
        this.$refs.dateRef?.setEchoDataKey(this.msForm.dateFormat)
      })
    },
    dateEventChange() {
      this.msForm.dateFormat = this.$refs.dateRef.getData()?.name
    },
    err() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  components: {},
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

<style scoped></style>
