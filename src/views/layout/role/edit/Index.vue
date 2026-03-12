<template>
  <div class="ms-role-edit">
    <el-dialog custom-class="ms-dialog" :title="title" width="400px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag>
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <!-- 基础信息部分 -->
        <div style="max-width: 282px; padding: 10px 0 5px 20px !important;">
          <el-form-item label-width="82px" label="角色名称：" prop="roleName">
            <el-input class="ms-input" v-model="msForm.roleName" maxlength="20" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="82px" label="角色描述：" prop="roleDesc">
            <el-input class="ms-input" v-model="msForm.roleDesc" maxlength="100" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="82px" label="状态：" prop="ifEnable" required>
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
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="commit()">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsRoleEdit',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      msForm: {
        roleName: '',
        roleDesc: '',
        ifEnable: true,
      },
      rules: {
        roleName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入角色名称')
            },
            trigger: ['change', 'blur'],
          },
        ],
      },
      dialogVisible: false,
      title: '',
    }
  },
  created() {},
  mounted() {
    // this.detail()
  },
  computed: {
    breadcrumbs() {
      return this.$store.state.breadcrumbs
    },
  },
  methods: {
    showEdit(rid) {
      this.dialogVisible = true
      if (rid) {
        this.title = '编辑'
        this.rid = rid
      } else {
        this.title = '新增'
        this.rid = undefined
      }
      this.detail()
    },
    detail() {
      if (!this.rid) return
      this.$store.commit('ROUTER_LOADING', true)
      let data = {
        rid: this.rid,
      }
      this.$msSystem.get(this.api + '/systematic/getRole-1', data, true, true, this.detailSuccess, this.detailError)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.msForm.roleName = data.role.roleName
        this.msForm.roleDesc = data.role.roleDesc
        this.msForm.ifEnable = data.role.ifEnable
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
      // this.back()
    },
    commit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          // this.$msSystem
          //   .windowTop()
          //   .vm.$confirm('确定要提交吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          //   .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          let data = {
            rid: this.rid,
            roleName: this.msForm.roleName,
            roleDesc: this.msForm.roleDesc,
            ifEnable: this.msForm.ifEnable,
          }
          this.$msSystem.postJson(this.api + (this.rid ? '/systematic/modifyRole-1' : '/systematic/addRole-1'), data, true, true, this.commitSuccess, this.commitError)
          // })
          // .catch(() => {})
        }
      })
    },
    commitSuccess(data) {
      if (data.type === '00') {
        this.dialogVisible = false
        this.$msSystem.message(data.mess, 'success')
        this.$emit('updateRole')
        // this.$router.replace({ name: this.breadcrumbs[this.breadcrumbs.length - 2].name, params: { fresh: true } })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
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
    },
  },
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
