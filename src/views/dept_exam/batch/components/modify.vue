<template>
  <div class="import-dialog-modify-index">
    <el-dialog v-el-drag custom-class="ms-dialog" title="修改信息" width="870px" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="openDialog" @close="closedialog" append-to-body>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" :rules="rules">
        <div class="import-dialog-modify-index-form">
          <el-form-item label-width="90px" label="体检编号" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="项目编码" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="符号" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="项目结果" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="计量单位" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="最大值" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="最小值" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="参考值" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="缺项标记" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="合格标记" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="检查医生" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="检查时间" prop="contName">
            <el-date-picker ref="datePicker" style="width:270px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="value" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>
          <el-form-item label-width="90px" label="审核医生" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="审核时间" prop="contName">
            <el-date-picker ref="datePicker" style="width:270px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="value" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>
          <!-- 对照名称 -->
          <el-form-item label-width="90px" label="对照名称" prop="contName">
            <el-input class="ms-input" v-model="msForm.contName" style="width:270px !important" placeholder="" clearable></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      msForm: { dockpfUid: '', contType: '', typeCode: '', code: '', contCode: '', contName: '', codeDesc: '' },
      rules: {
        dockpfUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择平台编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        contType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择对照类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        contCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入对照编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        codeDesc: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择对照说明')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      dockpfUidList: [],
      dockpfContTypeList: [],
      codeTypeList: [],
      titleList: ['平台编码', '对照类型', '业务类别编码', '标准编码', '对照编码']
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
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
      this.$refs.dockpfUidref?.setEchoDataKey()
      this.$refs.dockpfContTypeRef?.setEchoDataKey()
      this.$refs.typeCodeRef?.setEchoDataKey()
    },
    setData(row) {
      this.dialogVisible = true
      this.$nextTick(() => {
        const { dockpfUid, contType, typeCode, code, contCode, contName, resultMsg } = row
        this.msForm.dockpfUid = dockpfUid
        this.msForm.contType = contType
        this.msForm.typeCode = typeCode
        this.msForm.code = code
        this.msForm.contCode = contCode
        this.msForm.contName = contName
        this.$refs.dockpfUidref?.setDataList(this.dockpfUidList)
        this.$refs.dockpfContTypeRef?.setDataList(this.dockpfContTypeList)
        this.$refs.typeCodeRef?.setDataList(this.codeTypeList)
        this.$refs.dockpfUidref?.setEchoDataKey(this.msForm.dockpfUid)
        this.$refs.dockpfContTypeRef?.setEchoDataKey(this.msForm.contType)
        this.$refs.typeCodeRef?.setEchoDataKey(this.msForm.typeCode)
        this.$refs.codeDescRef?.setEchoDataKey(this.msForm.code)

        this.msForm.dockpfUid = this.$refs.dockpfUidref.getData()?.uid || ''
        this.msForm.contType = this.$refs.dockpfContTypeRef.getData()?.key || ''
        this.msForm.typeCode = this.$refs.typeCodeRef.getData()?.codeTypeCode || ''
        this.msForm.codeDesc = this.$refs.codeDescRef.getData()?.value || ''
        this.titleList.forEach((obj, index) => {
          if (resultMsg.indexOf(obj) !== -1) {
            switch (index) {
              case 0:
                this.msForm.dockpfUid = ''
                this.validateField('dockpfUid')
                this.$nextTick(() => {
                  this.$refs.dockpfUidref?.setEchoDataKey()
                })
                break
              case 1:
                this.msForm.contType = ''
                this.validateField('contType')
                this.$nextTick(() => {
                  this.$refs.dockpfContTypeRef?.setEchoDataKey()
                })
                break
              case 2:
                this.msForm.typeCode = ''
                this.validateField('typeCode')
                this.$nextTick(() => {
                  this.$refs.typeCodeRef?.setEchoDataKey()
                })
                break
              case 3:
                this.msForm.code = ''
                this.msForm.codeDesc = ''
                this.validateField('codeDesc')
                this.$nextTick(() => {
                  this.$refs.codeDescRef?.setEchoDataKey()
                })
                break
              case 4:
                this.msForm.contCode = ''
                this.validateField('contCode')
                break
            }
          }
        })
        this.getCodeListByCodeTypeAndContType()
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
        this.getCodeListByCodeTypeAndContType()
      })
    },
    // 类型编码
    typeCodeChange() {
      this.msForm.typeCode = this.$refs.typeCodeRef.getData()?.codeTypeCode
      this.msForm.code = ''
      this.$refs.codeDescRef?.setEchoDataKey()
      this.getCodeListByCodeTypeAndContType()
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
            this.api + '/npe/verificationAllDockpfCont-1',
            { tsDockpfContExpList: [this.msForm] },
            true,
            true,
            data => {
              if (data.type === '00') {
                if (data.list[0].resultMsg === '校验成功') {
                  this.dialogVisible = false
                  this.$emit('errList', data.list)
                } else {
                  this.$msSystem.message(`${data.list[0].resultMsg}`, 'error')
                }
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
    // 获取对照类型
    getDockpfContType() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfContType-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.dockpfContTypeList = data.dockpfContTypeList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 获取所有码表类型列表的接口
    getAllCodeTypeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/systematic/getAllCodeTypeList-0',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.codeTypeList = data.codeTypeList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 根据类型编码和对照类型获取所有码表信息列表的接口
    getCodeListByCodeTypeAndContType() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCodeListByCodeTypeAndContType-1',
        {
          typeCode: this.msForm.typeCode,
          contType: this.msForm.contType
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$nextTick(() => {
              const newCodeDescList = []
              // 23 定性项目描述（数据处理）
              if (~~this.msForm.contType === 23) {
                data.list.forEach(e => {
                  newCodeDescList.push({
                    key: `${e.bhkitmCode}-${e.itmrsldscCode}`,
                    value: `${e.bhkitmName}-${e.resultDesc}`
                  })
                })
                // 对照说明
                this.$refs.codeDescRef?.setDataList(newCodeDescList)
              } else {
                // 对照说明
                this.$refs.codeDescRef?.setDataList(data.list)
              }
              this.msForm.codeDesc = this.$refs.codeDescRef.getData()?.value || ''
            })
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
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getDockpfList()
    this.getDockpfContType()
    this.getAllCodeTypeList()
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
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
</style>
