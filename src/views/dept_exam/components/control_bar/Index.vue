<template>
  <!-- 控制按钮区域 -->
  <div class="control-bar-index">
    <action-index ref="actionIndex">
      <slot />
      <el-button class="ms-button ms-button-operation-32" @click="submit" v-if="submitVisible" :disabled="submitDisabled">
        提交
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="save" v-if="saveVisible" :disabled="saveDisabled">
        保存
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="revoke" v-if="revokeVisible" :disabled="revokeDisabled">
        撤销
      </el-button>
      <el-dropdown class="ms-button-operation-split-32" split-button type="primary" trigger="click" @click="lacuna" placement="bottom" @command="switchDept" :disabled="lacunaDisabled">
        <span>{{ check ? check.name : missList[0].name }}</span>
        <el-dropdown-menu slot="dropdown">
          <template v-for="item in missList">
            <el-dropdown-item :command="item" :key="item.key">{{ item.name }}</el-dropdown-item>
          </template>
        </el-dropdown-menu>
      </el-dropdown>
      <el-button class="ms-button ms-button-operation-32" @click="recover" v-if="recoverVisible" :disabled="recoverDisabled">
        恢复
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="viewProcess" v-if="viewProcessVisible">
        查看流程
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="relatedData" v-if="relatedDataVisible">
        资料
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="inquiry" v-if="inquiryVisible" :disabled="unSelected">
        问诊情况
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="history" v-if="historyVisible">
        历史记录
      </el-button>
      <el-button class="ms-button ms-button-operation-32" @click="batchSubmit" v-if="batchSubmitVisible">
        批量合格
      </el-button>
    </action-index>
  </div>
</template>

<script>
import ActionIndex from '@/components/layout/action/Index.vue'

export default {
  name: 'ControlBarIndex',
  props: {
    saveVisible: { type: Boolean, default: false },
    submitVisible: { type: Boolean, default: true },
    submitDisabled: { type: Boolean, default: false },
    saveDisabled: { type: Boolean, default: false },
    revokeVisible: { type: Boolean, default: true },
    revokeDisabled: { type: Boolean, default: false },
    lacunaVisible: { type: Boolean, default: false },
    lacunaDisabled: { type: Boolean, default: false },
    recoverDisabled: { type: Boolean, default: false },
    recoverVisible: { type: Boolean, default: false },
    viewProcessVisible: { type: Boolean, default: true },
    relatedDataVisible: { type: Boolean, default: true },
    inquiryVisible: { type: Boolean, default: true },
    historyVisible: { type: Boolean, default: true },
    unSelected: { type: Boolean, default: true },
    batchSubmitVisible: { type: Boolean, default: false },
  },
  components: {
    ActionIndex,
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      missList: [
        { key: 1, name: '缺项' },
        { key: 2, name: '延期' },
      ],
      check: null,
    }
  },
  created() {},
  mounted() {
    if (!this.check) {
      this.check = this.missList[0]
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  methods: {
    //保存
    save() {
      this.$emit('save')
    },
    //提交
    submit() {
      this.$emit('submit')
    },
    //撤销
    revoke() {
      this.$emit('revoke')
    },
    //缺项或延期
    lacuna() {
      this.$emit('lacuna', this.check.key)
    },
    //恢复
    recover() {
      this.$emit('recover')
    },
    //流程查看
    viewProcess() {
      this.$emit('viewProcess')
    },
    //相关资料
    relatedData() {
      this.$emit('relatedData')
    },
    //问诊情况
    inquiry() {},
    //历史记录
    history() {
      this.$emit('history')
    },
    //批量合格
    batchSubmit() {
      this.$emit('batchSubmit')
    },
    recordSelected() {
      this.unSelected = false
    },
    /**
     * 缺项、延期下拉选择
     */
    switchDept(row) {
      this.check = row
      this.$emit('lacuna', this.check.key)
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
