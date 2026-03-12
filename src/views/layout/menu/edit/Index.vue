<template>
  <div class="ms-menu-edit">
    <el-dialog v-el-drag custom-class="ms-dialog" :title="title" width="400px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" top="5vh">
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <!-- 基础信息部分 -->
        <div style="max-width: 344px; padding: 10px 0 5px 20px !important;">
          <el-form-item label-width="84px" label="菜单编号：" prop="menuNotice">
            <el-input class="ms-input" v-model="msForm.menuNotice" maxlength="30" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="84px" label="菜单标题：" prop="menuTitle">
            <el-input class="ms-input" v-model="msForm.menuTitle" maxlength="15" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="84px" label="菜单图标：" prop="menuIcon">
            <el-input class="ms-input" v-model="msForm.menuIcon" maxlength="60" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="84px" label="菜单子图标：" prop="menuChildIcon">
            <el-input class="ms-input" v-model="msForm.menuChildIcon" maxlength="60" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="84px" label="菜单类别：" prop="menuType" required>
            <el-radio-group class="ms-radio-group" v-model="msForm.menuType" @change="menuTypeChange">
              <el-radio class="ms-radio" :label="0" :key="0">目录</el-radio>
              <el-radio class="ms-radio" :label="1" :key="1">内部菜单</el-radio>
              <el-radio class="ms-radio" :label="2" :key="2">外部菜单</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label-width="84px" label="菜单URL：" prop="menuUrl" v-if="msForm.menuType !== 0">
            <el-input class="ms-input" v-model="msForm.menuUrl" maxlength="150" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="84px" label="状态：" prop="ifEnable" required>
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
  name: 'MsMenuEdit',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      dialogVisible: false,
      title: '',
      msForm: {
        menuNotice: '',
        menuTitle: '',
        menuIcon: '',
        menuChildIcon: '',
        menuUrl: '',
        menuType: 0,
        ifEnable: true,
      },
      rules: {
        menuNotice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入菜单编号')
            },
            trigger: ['change', 'blur'],
          },
        ],
        menuTitle: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入菜单标题')
            },
            trigger: ['change', 'blur'],
          },
        ],
        menuIcon: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入菜单图标')
            },
            trigger: ['change', 'blur'],
          },
        ],
        menuUrl: [
          {
            required: true,
            pattern: /(^(http|https):\/\/\S)|^\/\S/,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入以http://或https://或/开头的菜单URL')
            },
            trigger: ['change', 'blur'],
          },
        ],
      },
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
    showEdit(rid, title) {
      this.dialogVisible = true
      this.rid = rid
      this.title = title
      this.detail()
    },
    detail() {
      if (this.rid === undefined) return
      this.$store.commit('ROUTER_LOADING', true)
      let data = {
        rid: this.rid,
      }
      this.$msSystem.get(this.api + '/systematic/getMenu-1', data, true, true, this.detailSuccess, this.detailError)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.msForm.menuNotice = data.menu.menuNotice
        this.msForm.menuTitle = data.menu.menuTitle
        this.msForm.menuIcon = data.menu.menuIcon
        this.msForm.menuChildIcon = data.menu.menuChildIcon
        this.msForm.menuUrl = data.menu.menuUrl
        this.msForm.menuType = data.menu.menuType
        this.msForm.ifEnable = data.menu.ifEnable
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
    menuTypeChange(label) {
      if (label === 0) this.msForm.menuUrl = ''
    },
    commit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$msSystem
            .windowTop()
            .vm.$confirm('确定要提交吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => {
              this.$store.commit('ROUTER_LOADING', true)
              let data = {
                rid: this.rid,
                menuNotice: this.msForm.menuNotice,
                menuTitle: this.msForm.menuTitle,
                menuIcon: this.msForm.menuIcon,
                menuChildIcon: this.msForm.menuChildIcon,
                menuUrl: this.msForm.menuUrl,
                menuType: this.msForm.menuType,
                ifEnable: this.msForm.ifEnable,
              }
              this.$msSystem.postJson(this.api + '/systematic/addOrModifyMenu-1', data, true, true, this.commitSuccess, this.commitError)
            })
            .catch(() => {})
        }
      })
    },
    commitSuccess(data) {
      if (data.type === '00') {
        this.dialogVisible = false
        this.$emit('updateMenu')
        this.$msSystem.message(data.mess, 'success')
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
    closeDialog() {
      this.$refs.msForm.resetFields()
      this.msForm.menuUrl = ''
    },
  },
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
