<template>
  <div class="hazard-factors-index">
    <el-dialog custom-class="ms-dialog" title="危害因素维护" width="680px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="dialogVisibleClose" @open="dialogVisibleOpen" v-el-drag>
      <div class="hazard-factors-index-content">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <div>
            <el-form-item label-width="60px" label="所属大类" prop="upBadrsnCode">
              <el-select popper-class="ms-select-popper" class="ms-select" v-model="msForm.upBadrsnCode" filterable placeholder="请选择" :filter-method="selectListFilter" @change="selectListFilter('')">
                <el-option v-for="item in selectBadrsnList" :key="item.badrsnCode" :label="item.badrsnName" :value="item.badrsnCode"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="58px" label="CAS号" prop="cas">
              <el-input maxlength="30" class="ms-input" v-model="msForm.cas" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="58px" label="编码" prop="badrsnCode">
              <el-input disabled class="ms-input" v-model="msForm.badrsnCode" clearable></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="60px" label="危害因素" prop="badrsnName">
              <el-tooltip :content="msForm.badrsnName" placement="top-start" :disabled="!msForm.badrsnName">
                <el-input class="ms-input" v-model.trim="msForm.badrsnName" clearable maxlength="50" @input="badrsnNameChange"></el-input>
              </el-tooltip>
            </el-form-item>
            <el-form-item label-width="58px" label="拼音" prop="pyxName">
              <el-input class="ms-input" v-model.trim="msForm.pyxName" clearable @input="pyxNameChange" maxlength="50"></el-input>
            </el-form-item>
            <el-form-item label-width="58px" label="序号" prop="num">
              <el-input class="ms-input" v-model="msForm.num" clearable @input="$msValidate.positiveInteger($data['msForm'], 'num')" maxlength="6"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="60px" label="状态">
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
            </el-form-item>
            <el-form-item label-width="60px" label="是否标准" style="margin-left:60px">
              <el-radio class="ms-radio" v-model="msForm.ifStd" :label="true">标准</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifStd" :label="false">非标准</el-radio>
            </el-form-item>
          </div>
          <el-form-item style="width:100% !important" label-width="58px" label="定义">
            <el-input style="width:100% !important" class="ms-textarea" type="textarea" :autosize="{ minRows: 2, maxRows: 5 }" :maxlength="1000" v-model.trim="msForm.define" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item style="width:100% !important" label-width="58px" label="健康危害">
            <el-input style="width:100% !important" class="ms-textarea" type="textarea" :autosize="{ minRows: 2, maxRows: 5 }" :maxlength="1000" v-model.trim="msForm.healthHarm" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item style="width:100% !important" label-width="58px" label="备注">
            <el-input style="width:100% !important" class="ms-textarea" type="textarea" :autosize="{ minRows: 2, maxRows: 5 }" :maxlength="150" v-model.trim="msForm.rmk" placeholder="请输入"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'HazardFactorsIndex',
  components: {},
  props: {
    //危害因素列表，一二级
    selectList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      msForm: {
        upBadrsnCode: '',
        badrsnType: '',
        cas: '',
        badrsnName: '',
        num: '',
        ifEnable: true,
        ifStd: true,
        define: '',
        healthHarm: '',
        rmk: '',
        pyxName: '',
        badrsnCode: ''
      },
      selectBadrsnList: [],
      rules: {
        upBadrsnCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ],
        badrsnName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {
    'msForm.upBadrsnCode'(val) {
      const obj = this.selectList.find(item => item.badrsnCode === val)
      this.msForm.badrsnType = obj ? obj.badrsnType : ''
    }
  },
  methods: {
    badrsnNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.badrsnName).toUpperCase()
    },
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    },
    //弹窗打开
    dialogVisibleOpen() {
      this.selectBadrsnList = this.selectList
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    //自定义危害因素搜素方法
    selectListFilter(val) {
      if (val === '') {
        this.selectBadrsnList = this.selectList
      } else {
        this.selectBadrsnList = this.selectList.filter(item => {
          if (item.badrsnName.indexOf(val) !== -1 || item.pyxName.indexOf(val) !== -1 || item.pyxName.indexOf(val.toUpperCase()) !== -1) {
            return item
          }
        })
      }
    },
    //确认
    sure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        const obj = { ...this.msForm }
        delete obj.badrsnCode
        this.$msSystem.postJson(this.api + '/npe/addOrModifyBadrsn-1', obj, true, true, res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dialogVisible = false
          this.$parent.reload(res.body)
        })
      })
    },
    //弹窗关闭
    dialogVisibleClose() {
      this.msForm = {
        upBadrsnCode: '',
        badrsnType: '',
        cas: '',
        badrsnName: '',
        num: '',
        ifEnable: true,
        ifStd: true,
        healthHarm: '',
        define: '',
        rmk: '',
        pyxName: '',
        badrsnCode: ''
      }
      this.$refs.msForm && this.$refs.msForm.clearValidate()
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.ms-textarea .el-textarea__inner {
  overflow-y: auto !important;
}
.ms-form {
  max-height: 500px;
  padding: 8px 10px;
  overflow-y: auto;
}
</style>
