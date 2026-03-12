<template>
  <el-dialog custom-class="ms-dialog" title="套餐名称规则配置" :visible.sync="dialogVisible" width="600px" v-el-drag>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <el-form-item label="套餐名称规则" prop="nameRule" style="width: 100%;">
        <el-input class="ms-input" style="width:360px !important" ref="nameRuleRef" v-model="msForm.nameRule" clearable placeholder="请输入" @blur="blurEvent"></el-input>
        <div style="display: inline-block;width: 94px !important; margin-left:12px;">
          <el-dropdown class="ms-button-operation-split-32" split-button type="primary" trigger="hover" placement="bottom" @command="insertVariable">
            插入变量
            <el-dropdown-menu class="ms-button-operation-split-dropdown-32" style="min-width: 120px;" slot="dropdown">
              <el-dropdown-item v-for="item in fixedRuleList" :key="item.type" :command="item.name">{{ item.name }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'NameDialog',
  components: {},
  props: {
    fixedRuleList: {
      type: Array,
      default() {
        return []
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      dialogVisible: false,
      msForm: {
        nameRule: ''
      },
      rules: {
        nameRule: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入套餐名称规则')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      blurIndex: 0
    }
  },
  watch: {},
  methods: {
    openDialog(nameRule = '') {
      this.msForm.nameRule = nameRule
      this.dialogVisible = true
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    submit() {
      this.$refs['msForm'].validate(val => {
        if (!val) return
        this.$emit('nameRule', this.msForm.nameRule)
        this.dialogVisible = false
      })
    },
    // 套餐名称规则插入变量
    insertVariable(value) {
      // 在指定光标位置插入内容
      const str = this.msForm.nameRule || ''
      this.msForm.nameRule = `${str.slice(0, this.blurIndex)}<${value}>${str.slice(this.blurIndex)}`
    }
  }
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 15px;
}
.ms-button-operation-split-32.el-dropdown {
  /deep/.el-button--primary:first-of-type {
    padding: 0 12px !important;
  }
}
</style>
