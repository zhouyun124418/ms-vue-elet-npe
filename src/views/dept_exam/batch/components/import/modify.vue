<template>
  <div class="import-dialog-modify-index">
    <el-dialog v-el-drag custom-class="ms-dialog" title="修改信息" width="870px" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="openDialog" @close="closedialog" append-to-body>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" :rules="rules">
        <div class="import-dialog-modify-index-form">
          <el-form-item label-width="90px" label="编号" prop="exportCode">
            <el-input class="ms-input" v-model="msForm.exportCode" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="项目编码" prop="bhkitmCode">
            <el-input class="ms-input" v-model="msForm.bhkitmCode" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="项目名称">
            <el-input class="ms-input" v-model="msForm.bhkitmName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="符号">
            <el-input class="ms-input" v-model="msForm.exportSymbol" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="项目结果" prop="rslt">
            <el-input class="ms-input" v-model="msForm.rslt" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="计量单位">
            <el-input class="ms-input" v-model="msForm.unitMeasure" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="最大值">
            <el-input class="ms-input" v-model="msForm.maxValue" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="最小值">
            <el-input class="ms-input" v-model="msForm.minValue" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="参考值">
            <el-input class="ms-input" v-model="msForm.stnd" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="合格标记" prop="exportQualified">
            <div style="width:270px !important">
              <el-radio class="ms-radio" v-model="msForm.exportQualified" label="0">是</el-radio>
              <el-radio class="ms-radio" v-model="msForm.exportQualified" label="1">否</el-radio>
            </div>
          </el-form-item>
          <el-form-item label-width="90px" label="重大异常标记" prop="exportFollow">
            <div style="width:270px !important">
              <el-radio class="ms-radio" v-model="msForm.exportFollow" label="1">是</el-radio>
              <el-radio class="ms-radio" v-model="msForm.exportFollow" label="0">否</el-radio>
            </div>
          </el-form-item>
          <el-form-item label-width="90px" label="检查医生" prop="examDoctor">
            <el-input class="ms-input" v-model="msForm.examDoctor" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="检查时间" prop="exportExamTime">
            <el-date-picker ref="datePicker" style="width:270px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.exportExamTime" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>
          <el-form-item label-width="90px" label="审核医生">
            <el-input class="ms-input" v-model="msForm.exveDoctor" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="审核日期">
            <el-date-picker ref="datePicker" style="width:270px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.exportExveTime" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer children-modify-info-index-footer" :class="{ 'children-modify-info-index-footer-flex': errorMessage }">
        <!-- 错误提示消息 -->
        <el-popover v-show="errorMessage" placement="bottom" title="" trigger="hover" :content="errorMessage" :popper-options="boundaries">
          <span slot="reference" class="err-tip">
            <i class="iconfont icon_td-msgerror-F"></i>
            {{ errorMessage }}
          </span>
        </el-popover>
        <div>
          <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  props: {
    uid: {}
  },
  // 定义属性
  data() {
    return {
      originRow: {},
      value: '',
      api: this.$store.state.api,
      dialogVisible: false,
      msForm: {
        exportCode: '',
        bhkitmCode: '',
        bhkitmName: '',
        exportSymbol: '',
        rslt: '',
        unitMeasure: '',
        maxValue: '',
        minValue: '',
        stnd: '',
        exportQualified: '',
        exportFollow: '',
        examDoctor: '',
        exportExamTime: '',
        exveDoctor: '',
        exportExveTime: ''
      },
      rules: {
        exportCode: [
          {
            required: true,
            message: '请输入编号',
            trigger: ['change', 'blur']
          }
        ],
        bhkitmCode: [
          {
            required: true,
            message: '请输入项目编码',
            trigger: ['change', 'blur']
          }
        ],
        rslt: [
          {
            required: true,
            message: '请输入项目结果',
            trigger: ['change', 'blur']
          }
        ],
        exportQualified: [
          {
            required: true,
            message: '请输入合格标记',
            trigger: ['change', 'blur']
          }
        ],
        exportFollow: [
          {
            required: true,
            message: '请输入重大异常标记',
            trigger: ['change', 'blur']
          }
        ],
        examDoctor: [
          {
            required: true,
            message: '请输入检验医生',
            trigger: ['change', 'blur']
          }
        ],
        exportExamTime: [
          {
            required: true,
            message: '请选择检查时间',
            trigger: ['change', 'blur']
          }
        ]
      },
      dockpfUidList: [],
      dockpfContTypeList: [],
      codeTypeList: [],
      boundaries: null
    }
  },
  // 方法集合
  methods: {
    openDialog() {
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    closedialog() {
      this.dialogVisible = false
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
      this.originRow = {}
    },
    setData(row) {
      this.dialogVisible = true
      this.$nextTick(() => {
        const newOriginRow = JSON.parse(JSON.stringify(row))
        newOriginRow.verList.map(item => {
          for (const i in this.msForm) {
            if (item.key === i) {
              this.msForm[i] = item.value
            }
          }
        })
      })
    },
    // 手动验证
    validateField(name) {
      this.$nextTick(() => {
        this.$refs.msForm.validateField(name)
      })
    },
    // 平台编码
    dockpfUidChange() {
      this.msForm.dockpfUid = this.$refs.dockpfUidref.getData()?.uid
    },
    // 对照类型
    dockpfContTypeChange() {
      this.msForm.contType = this.$refs.dockpfContTypeRef.getData()?.key
      this.$nextTick(() => {
        this.$refs.typeCodeRef?.setDataList(this.codeTypeList)
        this.msForm.typeCode = this.msForm.contType == '1' ? this.codeTypeList[0].codeTypeCode : null
        this.$refs.typeCodeRef?.setEchoDataKey(this.msForm.typeCode)
        this.msForm.code = ''
        this.$refs.codeDescRef?.setEchoDataKey()
      })
    },
    // 类型编码
    typeCodeChange() {
      this.msForm.typeCode = this.$refs.typeCodeRef.getData()?.codeTypeCode
      this.msForm.code = ''
      this.$refs.codeDescRef?.setEchoDataKey()
    },
    // 对照说明
    codeDescChange() {
      this.msForm.code = this.$refs.codeDescRef.getData()?.key
      this.msForm.codeDesc = this.$refs.codeDescRef.getData()?.value
    },
    submit() {
      this.$refs.msForm.validate((val, err) => {
        if (val) {
          // 批量导入标准对照的接口
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/batchBhksubCheck-1',
            { bhksubList: [this.msForm], dockpfUid: this.uid },
            true,
            true,
            data => {
              if (data.type === '00') {
                // 校验通过
                if (data.batchVerList && data.batchVerList.length && !data.batchVerList[0].hasError) {
                  this.dialogVisible = false
                  this.$emit('updataList', data.batchVerList[0])
                  this.$store.commit('ROUTER_LOADING', false)
                  return
                }
                // 校验未通过
                this.originRow = (data.batchVerList && data.batchVerList.length && data.batchVerList[0]) || null
              } else if (data.type === '99') {
                this.$router.push({ name: 'MsError', params: { mess: data.mess } })
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        }
      })
    },
    // 获取对接平台列表
    getDockpfList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/systematic/getDockpfList1-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.dockpfUidList = data.dockpfList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    // 错误提示文字
    errorMessage() {
      if (!this.originRow || (this.originRow && !this.originRow.hasError)) return
      return this.originRow.verList
        .filter(item => item.error)
        .map(item => item.error)
        .join('、')
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    this.getDockpfList()
  }
}
</script>

<style lang="less" scoped>
.import-dialog-modify-index {
  &-form {
    display: flex;
    flex-wrap: wrap;
    padding-top: 12px;
  }
}
.children-modify-info-index-footer {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  & > span {
    display: inline-block;
    width: calc(100% - 190px);
    text-align: left;
  }
  .err-tip {
    display: inline-block;
    max-width: 100%;
    margin-left: 12px;
    overflow: hidden;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
    i {
      color: #ec5156;
    }
  }
}
.children-modify-info-index-footer-flex {
  justify-content: space-between;
}
</style>
