<template>
  <div class="ms-code-simple-code-edit">
    <el-dialog custom-class="ms-dialog" :title="title" width="400px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag top="5vh">
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <!-- 基础信息部分 -->
        <div style="max-width: 270px; padding: 10px 0 5px 20px !important;">
          <el-form-item label-width="70px" label="名称：" prop="codeName">
            <el-input class="ms-input" v-model="msForm.codeName" maxlength="500" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="70px" label="编码：" prop="codeNo">
            <el-input class="ms-input" v-model="msForm.codeNo" maxlength="20" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="70px" label="标准编码：" prop="standardCode">
            <el-input class="ms-input" v-model="msForm.standardCode" maxlength="2000" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="70px" label="排序：" prop="num">
            <el-input class="ms-input" v-model="msForm.num" @input="$msValidate.number(msForm, 'num', -1, 0, 0, 2147483647)" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="70px" label="状态：" prop="ifEnable" required>
            <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable">
              <el-radio class="ms-radio" :label="true">启用</el-radio>
              <el-radio class="ms-radio" :label="false">停用</el-radio>
            </el-radio-group>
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

export default {
  name: 'MsCodeSimpleCodeEdit',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      codeTypeId: '',
      parentId: '',
      codeName: '',
      title: '',
      dialogVisible: false,
      msForm: {
        codeName: '',
        codeNo: '',
        standardCode: '',
        num: '1',
        ifEnable: true
      },
      rules: {
        codeName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        codeNo: [
          {
            required: true,
            pattern: /^[^.]+$/,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入不含小数点的编码')
            },
            trigger: ['change', 'blur']
          }
        ]
        // num: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请输入排序')
        //     },
        //     trigger: ['change', 'blur'],
        //   },
        // ],
      }
    }
  },
  created() {
    if (this.parentId) this.$emit('breadcrumb', '子级添加（' + this.codeName + ')', true)
  },
  mounted() {
    // this.detail()
  },
  computed: {
    breadcrumbs() {
      return this.$store.state.breadcrumbs
    }
  },
  methods: {
    showEdit({ codeTypeId, rid, parentId, codeName, title, codeTypeCode }) {
      if (!this.rid) {
        this.$msSystem.get(
          this.api + '/systematic/getSimpleMaxCode-1',
          { codeTypeCode },
          true,
          true,
          res => {
            this.msForm.codeNo = res.type !== '00' ? '' : res.codeNo
          },
          () => {}
        )
      }

      this.dialogVisible = true
      this.title = title
      this.codeTypeId = codeTypeId
      this.rid = rid || undefined
      this.parentId = parentId
      this.codeName = codeName
      this.detail()
    },
    detail() {
      if (!this.rid) return
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        rid: this.rid
      }
      this.$msSystem.get(this.api + '/systematic/getSimpleCode-1', data, true, true, this.detailSuccess, this.detailError)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.msForm.codeName = data.simpleCode.codeName
        this.msForm.codeNo = data.simpleCode.codeNo
        this.msForm.standardCode = data.simpleCode.standardCode
        this.msForm.num = data.simpleCode.num
        this.msForm.ifEnable = data.simpleCode.ifEnable
        this.$store.commit('ROUTER_LOADING', false)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    detailError() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    commit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          // this.$msSystem
          //   .windowTop()
          //   .vm.$confirm('确定要提交吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          //   .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          const data = {
            rid: this.rid,
            codeType: {
              rid: this.codeTypeId
            },
            parentId: this.parentId,
            codeName: this.msForm.codeName,
            codeNo: this.msForm.codeNo,
            standardCode: this.msForm.standardCode,
            num: this.msForm.num,
            ifEnable: this.msForm.ifEnable
          }
          if (this.rid) {
            this.$msSystem.postJson(this.api + '/systematic/modifySimpleCode-1', data, true, true, this.commitSuccess, this.commitError)
          } else if (this.parentId) {
            this.$msSystem.postJson(this.api + '/systematic/addSimpleCodeChildren-1', data, true, true, this.commitSuccess, this.commitError)
          } else {
            this.$msSystem.postJson(this.api + '/systematic/addSimpleCode-1', data, true, true, this.commitSuccess, this.commitError)
          }
          // })
          // .catch(() => {})
        }
      })
    },
    commitSuccess(data) {
      if (data.type === '00') {
        // let codeTypeCodeList = []
        // for (let key in CodeEnum) {
        //   if (CodeEnum[key].type === 'CODE_TYPE') codeTypeCodeList.push(CodeEnum[key].key)
        // }
        // const codeTypeCodes = codeTypeCodeList.join(',')
        // this.$msApiCache.simpleCodesCache(this, codeTypeCodes)
        this.dialogVisible = false
        this.$emit('updateCode')
        this.$msSystem.message(data.mess, 'success')

        // this.$router.replace({ name: this.breadcrumbs[this.breadcrumbs.length - 2].name, params: { fresh: true } })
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

<style lang="less" scoped></style>

<style lang="less"></style>
