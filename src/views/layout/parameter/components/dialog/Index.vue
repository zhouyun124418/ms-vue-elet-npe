<template>
  <!-- 新增参数设置弹框 -->
  <el-dialog custom-class="ms-dialog" title="添加参数设置" width="480px" :visible.sync="addVisible" :close-on-click-modal="false" @closed="cancel">
    <el-form class="ms-form" style="padding: 20px 20px 0;" key="addForm" ref="addForm" :model="addForm" :rules="addRules" label-position="right" @submit.native.prevent>
      <div class="register-today-index-search">
        <el-form-item label-width="90px" label="参数名称" prop="parameterKey">
          <el-input class="ms-input" style="width:300px !important;" v-model.trim="addForm.parameterKey" @keyup.native="paramKeyUp" placeholder="" clearable :maxlengt="50"></el-input>
        </el-form-item>
        <el-form-item label-width="90px" label="参数类型" prop="parameterType">
          <el-select class="ms-select" style="width: 300px !important" popper-class="ms-select-popper" v-model="addForm.parameterType" placeholder="请选择" clearable :disabled="isEdit" @change="changeType">
            <el-option v-for="item in paramterTypeList" :key="item.key" :label="item.value" :value="item.key">{{ item.value }}</el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="addForm.parameterType" label-width="90px" label="设置内容" prop="parameterValue">
          <!-- 普通文本 -->
          <el-input v-if="~~addForm.parameterType === 1" class="ms-input" style="width:300px !important;" v-model.trim="addForm.parameterValue" placeholder="" clearable :maxlength="200"></el-input>
          <!-- 布尔值 -->
          <el-radio-group v-else-if="~~addForm.parameterType === 2" class="ms-radio-group" v-model="addForm.parameterValue">
            <el-radio class="ms-radio" label="1">是</el-radio>
            <el-radio class="ms-radio" label="0">否</el-radio>
          </el-radio-group>
          <!-- 日期 -->
          <el-date-picker v-else-if="~~addForm.parameterType === 3" class="ms-date-picker" popper-class="ms-date-picker-popper" style="width:300px !important;" v-model="addForm.parameterValue" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          <!-- 体检项目编码单选、多选 -->
          <comb-index v-else-if="~~addForm.parameterType === 4 || ~~addForm.parameterType === 5" ref="combIndex" :maxSelectCount="~~addForm.parameterType === 4 ? 1 : 0" :innerWidth="300" @eventConfirm="eventCombConfirm1"></comb-index>
          <!-- 收费项目编码单选、多选 -->
          <charg-index v-else-if="~~addForm.parameterType === 6 || ~~addForm.parameterType === 7" ref="chargIndex" :maxSelectCount="~~addForm.parameterType === 6 ? 1 : 0" :innerWidth="300" @eventConfirm="eventchargfirm1"></charg-index>
          <!-- 体检科室编码单选 -->
          <ms-select-business v-else-if="~~addForm.parameterType === 8" ref="selectDeptRef" @eventChange="changeDept1" dataPyxNameFiled="pyxName" dataKeyField="deptCode" dataLabelField="deptName" :innerWidth="300" clearable></ms-select-business>
        </el-form-item>
        <el-form-item label-width="90px" label="参数描述">
          <el-input class="ms-textarea" style="width:300px !important;" type="textarea" v-model.trim="addForm.parameterDescription" placeholder="" clearable :maxlengt="100"></el-input>
        </el-form-item>
      </div>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmAdd()">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
export default {
  data() {
    return {
      addVisible: false,
      paramterTypeList: Tools.paramterList,
      addForm: {
        parameterKey: '',
        parameterValue: '',
        parameterType: '',
        parameterDescription: ''
      },
      addRules: {
        parameterKey: [{ required: true, validator: Tool.validateParameterKey, trigger: ['change', 'blur'] }],
        parameterValue: [{ required: true, validator: Tool.validateParameterValue, trigger: ['change', 'blur'] }],
        parameterType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择参数类型')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  methods: {
    // 新增参数设置
    addParam() {
      this.addVisible = true
      this.addForm = {
        parameterKey: '',
        parameterValue: '',
        parameterType: '',
        parameterDescription: ''
      }
    },
    // 参数名称输入框校验
    paramKeyUp(e) {
      // 小写字母自动转为大写 toUpperCase()
      e.target.value = e.target.value.toUpperCase()
      // 输入框限制（只能输入字母、数字、下划线）
      e.target.value = e.target.value.replace(/[^\w_]/g, '')
      this.addForm.parameterKey = e.target.value
    },
    // 选择参数类型
    changeType(value) {
      if (~~value === 8) {
        // 设置体检类型组件下拉数据
        this.$nextTick(() => {
          this.$refs.selectDeptRef.setDataList(this.deptList)
        })
      }
    },
    // 获取体检项目单选、多选
    eventCombConfirm1() {
      const parameterBhkitmcombiIdList = (this.$refs[`combIndex`] && this.$refs[`combIndex`].getCheckDataList()) || []
      const bhkitmcombiCodes = parameterBhkitmcombiIdList.map(e => e.bhkitmcombiCode)
      this.addForm.parameterValue = bhkitmcombiCodes.join(',')
    },
    // 收费项目选择
    eventchargfirm1() {
      const parameterBhkitmcombiIdList = (this.$refs[`chargIndex`] && this.$refs[`chargIndex`].getCheckDataList()) || []
      const bhkitmcombiCodes = parameterBhkitmcombiIdList.map(e => e.rid)
      this.addForm.parameterValue = bhkitmcombiCodes.join(',')
    },
    // 体检科室选择
    changeDept1() {
      const obj = (this.$refs[`selectDeptRef`] && this.$refs[`selectDeptRef`].getData()) || []
      this.addForm.parameterValue = obj && obj.deptCode
    },
    // 弹框确认
    confirmAdd() {
      this.$refs.addForm.validate(valid => {
        if (valid) {
          this.msForm.parameterList.push(Object.assign({}, this.addForm))
          // 体检项目赋值
          Tool.setPortfolioName(this, this.msForm.parameterList.length - 1, this.addForm.parameterValue)
          // 收费项目
          Tool.setChargeName(this, this.msForm.parameterList.length - 1, this.addForm.parameterValue)
          // 体检科室
          Tool.setDeptName(this, this.msForm.parameterList.length - 1, this.addForm.parameterValue)
          // 重置
          this.$refs['addForm'].resetFields()
          this.addVisible = false
        }
      })
    },
    // 关闭弹框
    cancel() {
      // 重置
      this.$refs['addForm'].resetFields()
      this.addVisible = false
    }
  }
}
</script>

<style></style>
