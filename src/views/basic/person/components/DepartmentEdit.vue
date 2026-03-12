<template>
  <div class="department-edit-index">
    <ms-headline title="行政科室信息"></ms-headline>
    <div class="department-info" style="padding:9px 0 0 18px">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" inline>
        <el-form-item label="科室ID">
          <el-input disabled class="ms-input" style="width:100px !important" v-model="msForm.rid"></el-input>
        </el-form-item>
        <el-form-item label="科室名称" prop="deptName">
          <el-input :disabled="isEdit" ref="departmentNameRef" class="ms-input" style="width:200px !important" v-model.trim="msForm.deptName" @input="deptNameChange"></el-input>
        </el-form-item>
        <el-form-item label="科室拼音" prop="pyxName">
          <el-input :disabled="isEdit" class="ms-input" style="width:100px !important" v-model.trim="msForm.pyxName" @input="pyxNameChange"></el-input>
        </el-form-item>
        <el-form-item label="序号" prop="num">
          <el-input :disabled="isEdit" class="ms-input" style="width:100px !important" v-model.trim="msForm.num" onkeyup="value=value.replace(/[^0-9]/g,'');"></el-input>
        </el-form-item>
        <el-form-item label="所属机构" prop="unitUid" :rules="rules.unitUid">
          <el-select :disabled="isEdit" class="ms-select" style="width:291px !important" v-model="msForm.unitUid" placeholder="请选择" filterable clearable selectUnitFilter popper-class="ms-select-popper">
            <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DepartmentEditIndex',
  components: {},
  props: {
    isEdit: {
      require: true,
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        rid: '',
        unitUid: '',
        num: '',
        deptName: '',
        pyxName: '',
        ifEnable: 1
      },
      sourceUnitList: [],
      unitList: [], //机构列表
      rules: {
        deptName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        unitUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择机构')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {},
  mounted() {
    this.getUnitList()
  },
  methods: {
    deptNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.deptName).toUpperCase()
    },
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    },
    //所属机构过滤
    selectUnitFilter(val) {
      if (val === '') {
        this.unitList = this.sourceUnitList
      } else {
        this.unitList = this.sourceUnitList.filter(item => {
          if (item.unitName.indexOf(val) !== -1) {
            return item
          }
        })
      }
    },
    //获取机构列表
    getUnitList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.sourceUnitList = res.unitList
        this.unitList = res.unitList
      })
    },
    // 获取科室信息
    getDepartmentInfo(department) {
      this.$store.commit('ROUTER_LOADING', true)
      if (department.uid === '0000') {
        this.$store.commit('ROUTER_LOADING', false)
        this.msForm = {
          unitUid: department.unitUid,
          num: '',
          deptName: '',
          pyxName: '',
          ifEnable: true
        }
      } else {
        this.msForm = department
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$emit('getScoureData', { ...this.msForm })

      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
        if (department.uid === '0000') {
          this.$refs.departmentNameRef.focus()
        }
      })
    },
    // 保存
    saveInfo() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyAdminDeptList-1',
          {
            adminDeptList: [this.msForm]
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.$msSystem.message(res.mess, 'success')
            this.$emit('reload', res.adminDept)
          }
        )
      })
    }
  }
}
</script>

<style lang="less" scoped>
.department-edit-index {
  width: 100%;
  height: 100%;
}
</style>
