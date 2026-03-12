<template>
  <div class="ms-code-simple-code-edit">
    <el-dialog custom-class="ms-dialog" :title="title" width="400px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag top="5vh">
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <!-- 基础信息部分 -->
        <div style="padding: 10px 0 5px 20px !important;">
          <el-form-item label-width="80px" label="工种名称：" popper-class="ms-select-popper" prop="workType">
            <el-select class="ms-select" style="width: 150px% !important;" v-model="msForm.workType" placeholder="" clearable filterable @change="activeMonitoringChange" :popper-append-to-body="false">
              <el-option v-for="item in activeMonitoringList" :key="item.rid" :label="item.codeName" :value="item.codeNo"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="80px" label="工种编码：" prop="workType2">
            <el-input class="ms-input" v-model="msForm.workType2" placeholder="" disabled />
          </el-form-item>
          <el-form-item label-width="80px" label="行业名称：" prop="induClas2">
            <el-cascader ref="cascaderRef" class="ms-cascader" popper-class="ms-cascader-popper" :options="typeCodeLists" :props="typeProps" :clearable="true" v-model="msForm.induClas2" @change="cascaderChange" filterable></el-cascader>
          </el-form-item>
          <el-form-item label-width="80px" label="行业编码：" prop="induClas">
            <el-input class="ms-input" v-model="msForm.induClas" placeholder="" disabled />
          </el-form-item>
          <el-form-item label-width="80px" label="平台编码：" prop="patformCode">
            <el-input class="ms-input" v-model="msForm.patformCode" placeholder="" />
          </el-form-item>
        </div>
      </el-form>
      <!-- 提交部分 -->
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <!-- <el-button class="ms-button ms-button-28" type="primary" @click="$msSystem.valid($refs['msForm'], '提示', '确定要提交吗？', '确定', '取消', commit)">提交</el-button> -->
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="commit()">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '@/views/basic/unit/js/tool.js'

export default {
  name: 'ActiveMonitoringEdit',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      title: '',
      dialogVisible: false,
      industryList: [],
      activeMonitoringList: [],
      msForm: {
        rid: '',
        workType: '',
        induClas: '',
        workType2: '',
        induClas2: '',
        induClasLevel: '',
        patformCode: ''
      },
      typeProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
        // label: 'codeName',
        // children: ''
      },
      rules: {
        workType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择工种')
            },
            trigger: ['change', 'blur']
          }
        ],
        workType2: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '工种编码不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        induClas2: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择行业')
            },
            trigger: ['change', 'blur']
          }
        ],
        patformCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '平台编码不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        induClas: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '行业编码不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  created() {
    this.getIndustyList()
    this.getActiveMonitoringList()
  },
  mounted() {
    // this.detail()
  },
  computed: {
    typeCodeLists() {
      return Tool.generateSimpleCodeOptions(this.industryList)
    }
  },
  methods: {
    //获取行业分类
    getIndustyList() {
      this.$msSystem.get(this.api + '/systematic/getSimpleCodeListByCodeTypeCodes-0', { codeTypeCodes: CodeEnum.CODE_CATEGORY.key }, true, false, res => {
        this.industryList = res.simpleCodeList
      })
    },

    //获取主动监测工种
    getActiveMonitoringList() {
      this.$msSystem.get(this.api + '/systematic/getSimpleCodeListByCodeTypeCodes-0', { codeTypeCodes: CodeEnum.CODE_ACTIVE_MONITORING.key }, true, false, res => {
        this.activeMonitoringList = res.simpleCodeList
      })
    },

    activeMonitoringChange(item) {
      this.msForm.workType2 = item
    },

    cascaderChange(val) {
      this.$refs.cascaderRef.dropDownVisible = false
      if (val.length === 0) {
        this.msForm.induClas2 = []
        this.msForm.induClas = ''
        this.msForm.induClasLevel = ''
        return
      }
      this.msForm.induClas2 = val
      this.msForm.induClas = val[val.length - 1]
      this.msForm.induClasLevel = val.join('.')
    },

    showEdit(row) {
      this.title = '编辑'
      this.dialogVisible = true
      this.msForm = {
        rid: row.rid,
        workType: row.workType,
        induClas: row.induClas,
        workType2: row.workType,
        induClas2: row.induClasLevel.split('.'),
        induClasLevel: row.induClasLevel,
        patformCode: row.patformCode
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    showAdd() {
      this.title = '新增'
      this.msForm = {
        rid: '',
        workType: '',
        induClas: '',
        workType2: '',
        induClas2: '',
        induClasLevel: '',
        patformCode: ''
      }
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    commit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.confirmSubmit()
        }
      })
    },

    confirmSubmit() {
      const { rid, workType, induClas, induClasLevel, patformCode } = this.msForm
      this.$msSystem.postJson(this.api + '/npe/addOrModifyTbTjActiveMonitorWork-1', { rid, workType, induClas, induClasLevel, patformCode }, true, true, this.commitSuccess, this.commitError)
    },
    commitSuccess(data) {
      if (data.type === '00') {
        this.dialogVisible = false
        this.$emit('refresh')
        this.$msSystem.message(data.mess, 'success')
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    commitError() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    back() {
      // this.$router.replace({ name: this.breadcrumbs[this.breadcrumbs.length - 2].name })
    },
    closeDialog() {
      this.$refs.msForm.resetFields()
    }
  }
}
</script>

<style lang="less" scoped>
.ms-select,
.ms-input {
  width: 260px !important;
}
.ms-select {
  /deep/ .el-select-dropdown__item {
    height: 28px !important;
    line-height: 28px !important;
    span {
      font-size: 12px !important;
    }
    &.selected {
      color: #3953b3 !important;
    }
  }
}
/deep/ .ms-cascader {
  line-height: 28px !important;
  .el-input__inner {
    height: 28px !important;
    padding: 0 26px 0 8px !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 26px !important;
    color: #202937 !important;
    background: #fcfdff !important;
    border: 1px solid #a8b6cd !important;
    border-radius: 4px !important;
    &:hover {
      border-color: #2683eb !important;
    }
  }
  .el-input__suffix {
    right: 0 !important;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px !important;
    height: 28px !important;
    transform: rotate(180deg);
    .el-icon-arrow-down {
      &::before {
        font-size: 15px !important;
        color: #9caac2 !important;
        content: '' !important;
      }
    }
    .el-icon-circle-close {
      color: #9caac2 !important;
      &::before {
        // content: '' !important;
        // font-size: 15px !important;
        color: #9caac2 !important;
      }
    }
  }
  .el-input {
    width: 260px !important;
  }
}
</style>
<style lang="less">
.ms-cascader-popper {
  .el-radio {
    position: absolute;
    z-index: 10;
    width: 100%;
    height: 100%;
  }
  .el-radio__input {
    visibility: hidden; //隐藏单选框，不隐藏就不用设置
  }
  .in-checked-path {
    span {
      color: #3953b3 !important;
    }
  }
  .el-cascader-node,
  .el-cascader__suggestion-item,
  .el-cascader__empty-text {
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
  }
}
</style>
