<template>
  <div>
    <el-dialog class="role-home-index-dialog" custom-class="ms-dialog standard-dialog" title="选择组件" width="70%" :visible.sync="dialogVisible" :close-on-click-modal="false" top="5vh" @close="closeDialog" append-to-body :destroy-on-close="true" v-el-drag-dialog>
      <div class="role-home-index-dialog-container">
        <div class="role-home-index-dialog-container-left">
          <ms-headline title="组件类型"></ms-headline>
          <ms-scrollbar-y style="width: 100%; height: calc(100% - 30px);">
            <el-tree ref="eltree" class="ms-tree" :data="data" :props="defaultProps" node-key="rid" @node-click="handleNodeClick" :default-expand-all="true" :highlight-current="true"></el-tree>
          </ms-scrollbar-y>
        </div>
        <ms-scrollbar-y ref="dialogScrollbarRef" style="width: 100%; height: calc(100% - 30px);">
          <div v-show="imagePath" class="role-home-index-dialog-container-right">
            <img :src="baseUrl + 'img/ytj/' + imagePath" draggable="false" />
            <!-- <span class="role-home-index-dialog-container-right-title">组件描述：</span>
            <span style="margin:12px 30px 0;line-height:21px;">{{ assemblyDesc }}</span> -->
          </div>
        </ms-scrollbar-y>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" type="primary" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm" :disabled="!imagePath">确认</el-button>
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
      baseUrl: this.$store.state.baseUrl,
      data: [],
      defaultProps: {
        children: 'children',
        label: 'actionName'
      },
      api: this.$store.state.api,
      dialogVisible: false,
      imagePath: '',
      assemblyDesc: '',
      rid: null,
      iconPosition: '',
      actionName: '',
      type: ''
    }
  },
  // 方法集合
  methods: {
    // 显示弹窗
    showChooseComponent(rid) {
      this.dialogVisible = true
      this.rid = rid
      // this.getHomeAssemblyGroupList()
      this.setData()
    },

    setData() {
      this.data = [
        {
          actionName: '方形组件',
          rid: '1',
          children: [
            {
              rid: '1',
              actionName: '预约登记',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_1-1.png'
            },
            {
              rid: '2',
              actionName: '报告打印',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_2-1.png'
            },
            {
              rid: '3',
              actionName: '智能导检',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_3-1.png'
            },
            {
              rid: '4',
              actionName: '自助登记',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_4-1.png'
            },
            {
              rid: '5',
              actionName: '体检缴费',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_5-1.png'
            },

            {
              rid: '6',
              actionName: '健康证打印',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_6-1.png'
            },
            {
              rid: '7',
              actionName: '服务评价',
              type: 'btn',
              iconPosition: 'bottom',
              imagePath: 'img_7-1.png'
            },
            {
              rid: '8',
              actionName: '二维码',
              type: 'qrcode',
              iconPosition: 'bottom',
              imagePath: 'img_8-1.png'
            }
          ]
        },
        {
          actionName: '长条组件',
          rid: '2',
          children: [
            {
              rid: '11',
              actionName: '预约登记',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_1-2.png'
            },
            {
              rid: '12',
              actionName: '报告打印',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_2-2.png'
            },
            {
              rid: '13',
              actionName: '智能导检',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_3-2.png'
            },
            {
              rid: '14',
              actionName: '自助登记',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_4-2.png'
            },
            {
              rid: '15',
              actionName: '体检缴费',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_5-2.png'
            },

            {
              rid: '16',
              actionName: '健康证打印',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_6-2.png'
            },
            {
              rid: '17',
              actionName: '服务评价',
              type: 'btn',
              iconPosition: 'left',
              imagePath: 'img_7-2.png'
            }
          ]
        }
      ]
    },
    // 获取首页组件列表
    getHomeAssemblyGroupList() {
      this.$msSystem.get(this.api + '/npe/getHomeAssemblyGroupList-1', null, true, true, this.getHomeAssemblyGroupListSuccess, this.error)
    },
    getHomeAssemblyGroupListSuccess(data) {
      if (data.type === '00') {
        data.homeAssemblyGroupList.forEach(obj => {
          obj.assemblyTitle = obj.groupName
          obj.uid = this.$msSystem.uuid()
          obj.homeAssemblyList.forEach(item => {
            item.uid = this.$msSystem.uuid()
          })
        })
        this.data = data.homeAssemblyGroupList
        this.$nextTick(() => {
          if (this.rid) {
            this.$refs.eltree.setCurrentKey(this.rid)
            const data = this.$refs.eltree.getCurrentNode()
            this.handleNodeClick(data)
          }
        })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 点击左侧树形节点
    handleNodeClick(data) {
      this.imagePath = data.imagePath
      // this.assemblyDesc = data.assemblyDesc
      this.rid = data.rid
      this.iconPosition = data.iconPosition
      this.actionName = data.actionName
      this.type = data.type
      // iconPosition: '',
      // actionName: '',
    },
    // 确认
    confirm() {
      if (this.imagePath) {
        this.dialogVisible = false
        this.$emit('getimagePath', this.imagePath, this.rid, this.iconPosition, this.actionName, this.type)
      }
    },
    // 关闭弹窗触发事件
    closeDialog() {
      this.imagePath = ''
      this.assemblyDesc = ''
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
  mounted() {}
}
</script>

<style lang="less" scoped>
/deep/.ms-tree .el-tree-node:focus > .el-tree-node__content {
  background-color: rgba(241, 244, 249, 1) !important;
  box-shadow: 0 1px 0 0 rgba(245, 247, 251, 1) !important;
}
// /deep/.el-dialog.ms-dialog {
//   margin-top: 10vh !important;
// }
// /deep/.el-scrollbar__view {
//   height: 100% !important;
// }
.role-home-index-dialog {
  &-container {
    display: flex;
    height: 100%;
    &-left {
      width: 210px;
      height: 100%;
      border-right: 1px solid rgba(198, 207, 222, 1);
    }
    &-right {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      margin-right: 20px;
      // justify-content: flex-start;
      margin-left: 20px;
      &-title {
        font-size: 14px;
        font-weight: 700;
        color: rgba(79, 83, 115, 1);
      }
      img {
        width: 50%;
        height: 10%;
        padding: 30px 75px 40px;
      }
    }
  }
}
</style>
