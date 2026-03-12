<template>
  <div class="role-home-index">
    <el-dialog class="role-home-index-dialog" custom-class="ms-dialog standard-dialog" title="首页配置" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" top="5vh" @close="closeDialog" v-el-drag-dialog>
      <div class="report-compile-components-box">
        <!-- <div v-for="(item, index) in list" class="report-compile-components-card" :class="index + 1 < active ? (index + 2 <= active ? 'on' : '') : index + 1 <= active ? 'default' : ''" :key="index">
          <span class="report-compile-components-inde">{{ index + 1 }}</span>
          <span class="report-compile-components-step-name">{{ item.stepName }}</span>
          <span class="report-compile-components-line" v-if="list.length - 1 != index"></span>
        </div> -->
        <div class="registration-management-children-index-content-step">
          <div class="registration-management-children-index-content-step-item" v-for="(item, index) in list" :key="index" :class="{ default: active === index + 1, active: active > index + 1 || active === 3 }">
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-tip">{{ item.stepName }}</div>
            <div class="step-line" v-if="index !== list.length - 1"></div>
          </div>
        </div>
      </div>
      <ms-scrollbar-y style="width: 100%;height:calc(100% - 65px);">
        <div class="role-home-index-dialog-content">
          <SelectLayout ref="selectlayout" v-show="active == 1" @currentLayout="currentLayout"></SelectLayout>
          <SelectComponents ref="selectcomponents" v-show="active == 2" @getassemblyList="getassemblyList"></SelectComponents>
          <Complete v-show="active == 3" ref="complete" @resetconfigure="resetconfigure"></Complete>
        </div>
      </ms-scrollbar-y>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" type="primary" v-show="active == 2" @click="previous">上一步</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" v-show="active < 3" @click="next">下一步</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import SelectLayout from './components/selectlayout.vue'
import SelectComponents from './components/selectcomponents'
import Complete from './components/complete'
export default {
  name: '',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      active: 1,
      list: [{ stepName: '选择布局' }, { stepName: '配置组件' }, { stepName: '完成' }],
      currentLayoutItem: {},
      roleCode: '',
      tempId: '',
      assemblyList: []
    }
  },
  components: {
    SelectLayout,
    SelectComponents,
    Complete
  },
  // 方法集合
  methods: {
    showHome() {
      this.dialogVisible = true
      setTimeout(() => {
        this.resetconfigure()
      }, 500)
    },
    // 选择的布局模板
    currentLayout(currentLayout) {
      this.tempId = currentLayout.rid
      this.currentLayoutItem = currentLayout
    },
    getassemblyList(list) {
      this.assemblyList = list
    },
    // 重新配置
    resetconfigure() {
      this.active = 1
      this.$refs.selectlayout.clear()
      this.$refs.selectcomponents.clear()
      this.currentLayoutItem = {}
      this.assemblyList = []
    },
    // 上一步
    previous() {
      this.active -= 1
      this.$refs.selectcomponents.clear()
      this.assemblyList = []
    },
    // 下一步
    next() {
      if (this.active == 1) {
        if (JSON.stringify(this.currentLayoutItem) == '{}') {
          this.$msSystem.message('请选择一种布局', 'error')
        } else {
          this.active += 1
          this.$refs.selectcomponents.loadTemplate(this.currentLayoutItem)
        }
      } else if (this.active == 2) {
        // this.active += 1
        if (this.assemblyList.length > 0) {
          this.addOrModifyHomeDist()
        } else {
          this.$msSystem.message('模板配置不能为空', 'error')
        }
      }
    },
    // 保存角色首页模版布局信息
    addOrModifyHomeDist() {
      const params = {
        macTempId: this.currentLayoutItem.rid,
        tempContent: JSON.stringify(this.assemblyList)
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/addMacHomeConfig-1', params, true, true, this.addOrModifyYtjDistSuccess, this.error)
    },
    addOrModifyYtjDistSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.active += 1
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 关闭弹窗
    closeDialog() {
      if (this.active == 3) {
        this.$emit('changeLayout', this.currentLayoutItem.imagePath)
      }
      this.active = 1
      this.$refs.selectlayout.clear()
      this.$refs.selectcomponents.clear()
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dialogVisible: {
      handler(newV) {
        if (newV) {
          this.$nextTick(() => {
            this.$refs.selectlayout.getHomeTempList()
          })
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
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
/deep/.el-scrollbar__view {
  height: 100%;
}
.role-home-index {
  height: 100%;
  &-dialog {
    height: 100%;
    &-content {
      // height: 70vh;
      height: 100%;
    }
  }
}
.report-compile-components-box {
  display: flex;
  justify-content: center;
  width: 100%;
  height: 28px;
  padding: 30px;
  border-bottom: 1px solid rgba(198, 207, 222, 1);
  .report-compile-components-card {
    display: flex;
    align-items: center;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 500;
    line-height: 12px;
    color: #99adc5;
    text-align: left;
    cursor: pointer;
    .report-compile-components-inde {
      display: inline-block;
      width: 28px;
      height: 28px;
      margin-right: 6px;
      line-height: 28px;
      text-align: center;
      border: 1px solid #c6d1e0;
      border-radius: 50%;
    }
    .report-compile-components-step-name {
      min-width: 56px;
      margin-right: 6px;
    }
    .report-compile-components-line {
      min-width: 83px;
      height: 2px;
      margin: 0 6px;
      background: #c6d1e0;
      border-radius: 1px;
    }
  }
  .report-compile-components-card.default {
    color: rgba(28, 160, 106, 1);
    .report-compile-components-inde {
      font-family: Roboto, Roboto-Bold;
      font-size: 15px;
      background: #fff;
      border: 1px solid rgba(28, 160, 106, 1);
    }
  }
}
.registration-management-children-index {
  &-content {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: calc(100% - 34px);
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    -webkit-app-region: no-drag !important;
    &-step {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      // height: 50px;
      // border-bottom: 1px solid #c6cfde;
      &-item {
        display: flex;
        align-items: center;
        height: 50px;
        &.default {
          .step-number {
            color: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
        }
        &.active {
          .step-number {
            color: #fff;
            background: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
          .step-line {
            background: #1ca06a;
          }
        }
        .step-number {
          width: 28px;
          height: 28px;
          margin-right: 6px;
          font-family: HelveticaNeue, HelveticaNeue-Bold;
          font-size: 15px;
          font-weight: 700;
          line-height: 26px;
          color: #c6d1e0;
          text-align: center;
          border: 1px solid;
          border-radius: 50%;
        }
        .step-tip {
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 500;
          color: #99adc5;
        }
        .step-line {
          width: 83px;
          height: 2px;
          margin: 0 6px;
          background: #c6d1e0;
          border-radius: 1px;
        }
      }
    }
    &-contentner {
      height: calc(100% - 50px);
    }
  }
}
</style>
