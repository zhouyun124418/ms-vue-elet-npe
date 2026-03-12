<template>
  <div class="ms-menu-btn-edit">
    <el-dialog custom-class="ms-dialog" :title="title" width="400px" append-to-body :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog">
      <el-form class="ms-form" style="padding: 0 !important;" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <!-- 基础信息部分 -->
        <div style="max-width: 282px; padding: 10px 0 5px 20px !important;">
          <el-form-item label-width="82px" label="按钮名称：" prop="btnName">
            <el-input class="ms-input" v-model="msForm.btnName" maxlength="50" placeholder="请输入" clearable />
          </el-form-item>
          <el-form-item label-width="82px" label="状态：" required>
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
  name: 'MsMenuBtnEdit',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      menuId: '',
      title: '',
      dialogVisible: false,
      msForm: {
        btnName: '',
        ifEnable: true,
      },
      rules: {
        btnName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入按钮名称')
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
    showEdit({ rid, menuId, title }) {
      this.dialogVisible = true
      this.rid = rid
      this.menuId = menuId
      this.title = title
      this.detail()
    },
    detail() {
      if (!this.rid) return
      this.$store.commit('ROUTER_LOADING', true)
      let data = {
        rid: this.rid,
      }
      this.$msSystem.get(this.api + '/systematic/getBtn-1', data, true, true, this.detailSuccess, this.detailError)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.msForm.btnName = data.btn.btnName
        this.msForm.ifEnable = data.btn.ifEnable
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
          this.$store.commit('ROUTER_LOADING', true)
          let data = {
            rid: this.rid,
            fkByMenuId: {
              rid: this.menuId,
            },
            btnName: this.msForm.btnName,
            ifEnable: this.msForm.ifEnable,
          }
          this.$msSystem.postJson(this.api + '/systematic/addOrModifyBtn-1', data, true, true, this.commitSuccess, this.commitError)
        }
      })
    },
    commitSuccess(data) {
      if (data.type === '00') {
        this.dialogVisible = false
        this.$emit('updateEdit')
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
