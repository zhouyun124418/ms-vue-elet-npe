<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="定时发送配置" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag top="5vh">
    <div class="container">
      <div class="aside">
        <ms-headline title="通知类型"></ms-headline>
        <el-table ref="tableType" class="ms-table" height="100%" max-height="100%" :data="typeList" :show-header="false" stripe highlight-current-row @row-click="handleRowClick">
          <template slot="empty">
            <empty-index style="margin: 50px auto !important" :type="2"></empty-index>
          </template>
          <el-table-column prop="tempTypeName" label="通知类型" min-width="100"></el-table-column>
        </el-table>
      </div>
      <div class="main">
        <ms-headline title="定时发送规则"></ms-headline>
        <el-form class="ms-form my-form" ref="msForm" :model="msForm" :rules="rules" label-width="auto" label-position="right" @submit.native.prevent :disabled="!currentType">
          <el-form-item label="定时发送" prop="ifEnable">
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="true">开启</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="false">关闭</el-radio>
          </el-form-item>
          <el-form-item label="发送规则" prop="ruleType">
            <el-select popper-class="ms-select-popper" class="ms-select" style="width:300px !important" v-model="msForm.ruleType" placeholder="请选择">
              <el-option v-for="item in ruleTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="天数设置" prop="ruleDays">
            <el-input class="ms-input" style="width:300px !important" v-model.trim="msForm.ruleDays" @input="$msValidate.number(msForm, 'ruleDays', 2, 0, 0, 99)" clearable placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label="发送模板" prop="templateId">
            <el-select popper-class="ms-select-popper" class="ms-select" style="width:300px !important" v-model="msForm.templateId" clearable filterable placeholder="请选择">
              <el-option v-for="item in sendTemplateList" :key="item.rid" :label="item.tempName" :value="item.rid"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'RegularlySend',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      currentType: null,
      typeList: [],
      msForm: {
        ifEnable: false,
        ruleType: 1,
        ruleDays: 0,
        templateId: 1
      },
      rules: {
        ruleType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发送规则')
            },
            trigger: ['change', 'blur']
          }
        ],
        ruleDays: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择天数')
            },
            trigger: ['change', 'blur']
          }
        ],
        templateId: [
          {
            required: false,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发送模板')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      ruleTypeList: [
        {
          codeNo: 1,
          codeName: '主检完成后N天，主检审核时间'
        },
        {
          codeNo: 2,
          codeName: '复查登记日期前N天，复检时间'
        },
        {
          codeNo: 3,
          codeName: '报告打印后N天，首次打印时间'
        },
        {
          codeNo: 4,
          codeName: '报告发放后N天，报告发放时间'
        },
        {
          codeNo: 5,
          codeName: '预约体检日期前N天，预约体检时间'
        }
      ],
      sendTemplateList: []
    }
  },
  computed: {},
  watch: {
    'msForm.ifEnable'(val) {
      if (val) {
        this.rules.templateId[0].required = true
      } else {
        this.rules.templateId[0].required = false
      }
    }
  },
  mounted() {},
  methods: {
    open() {
      this.getTypeList()
      this.getTypeTree()
      this.currentType = null
      this.dialogVisible = true
    },
    getTypeList() {
      this.$msSystem.get(
        this.api + '/npe/getSmsTemplateRuleList-1',
        {},
        true,
        true,
        data => {
          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          } else {
            this.typeList = data.smsTemplateRuleList.map(item => {
              item.ifEnable = item.ifEnable ?? false
              item.ruleType = item.ruleType ?? 1
              item.ruleDays = item.ruleDays ?? 0
              item.templateId = item.templateId ?? null
              return item
            })
            if (this.typeList.length > 0) {
              this.$nextTick(() => {
                this.$refs.tableType.setCurrentRow(this.typeList[0])
                this.handleRowClick(this.typeList[0])
              })
            }
          }
        },
        this.onError
      )
    },
    getTypeTree() {
      this.$msSystem.get(
        this.api + '/npe/getTbSmsTemplateList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.typeTree = data.tbSmsTemplateList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    handleRowClick(row) {
      this.currentType = row.tempType
      this.msForm = row
      const temp = this.typeTree.find(item => item.tempType === row.tempType)
      if (temp && Array.isArray(temp.childList)) {
        this.sendTemplateList = temp.childList
      } else {
        this.sendTemplateList = []
      }
    },
    // 取消
    cancel() {
      this.dialogVisible = false
    },
    // 确认
    confirm() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifySmsTemplateRule-1',
        { templateRuleList: this.typeList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message('保存成功', 'success')
            this.cancel()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.my-form {
  padding: 8px 18px;
  .el-form-item {
    display: block !important;
  }
}
</style>
