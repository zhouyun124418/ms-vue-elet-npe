<template>
  <div class="ms-menu-detail">
    <!-- 基础信息部分 -->
    <el-dialog custom-class="ms-dialog standard-dialog" title="详情" width="960px" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag>
      <ms-subtitle title="基本信息" class="headline" />
      <div style="flex:1;height:0">
        <el-table class="ms-table" style="width: 100%;" row-key="key" height="100%" :data="dataList" :show-header="false" border stripe>
          <el-table-column prop="key" width="120" header-align="right" align="right"></el-table-column>
          <el-table-column prop="value" header-align="left" align="left"></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MsMenuDetail',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      rid: '',
      dialogVisible: false,
      menuTypes: ['目录', '内部菜单', '外部菜单'],
      dataList: [],
    }
  },
  created() {},
  mounted() {
    // this.detail()
  },
  computed: {},
  methods: {
    showDetail(rid) {
      this.dialogVisible = true
      this.rid = rid
      this.detail()
    },
    detail() {
      this.$store.commit('ROUTER_LOADING', true)
      let data = {
        rid: this.rid,
      }
      this.$msSystem.get(this.api + '/systematic/getMenu-1', data, true, true, this.detailSuccess, this.error)
    },
    detailSuccess(data) {
      if (data.type === '00') {
        this.dataList.push({ key: '菜单编号：', value: data.menu.menuNotice })
        this.dataList.push({ key: '菜单标题：', value: data.menu.menuTitle })
        this.dataList.push({ key: '菜单编码：', value: data.menu.menuCode })
        this.dataList.push({ key: '菜单图标：', value: data.menu.menuIcon })
        this.dataList.push({ key: '菜单子图标：', value: data.menu.menuChildIcon })
        this.dataList.push({ key: '菜单类别：', value: this.menuTypes[data.menu.menuType] })
        if (data.menu.menuType !== 0) this.dataList.push({ key: '菜单URL：', value: data.menu.menuUrl })
        this.$store.commit('ROUTER_LOADING', false)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeDialog() {
      this.dataList = []
    },
  },
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.el-scrollbar__view {
  height: 100% !important;
}
</style>

<style lang="less"></style>
