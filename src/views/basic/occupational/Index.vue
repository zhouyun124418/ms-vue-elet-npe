<template>
  <div class="occupational-maintenance-index">
    <div class="occupational-maintenance-index-toolbar">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @xz="eventOpenDialog" @cx="eventSearch"></action-index>
    </div>
    <div class="occupational-maintenance-index-content">
      <ms-tab-more :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
      <Contraindication ref="contraindicationRef" v-show="activeIndex == 0" :totalNum.sync="total" :ifOut="ifOut" />
      <OccupationalDiseases ref="occupationalDiseasesRef" v-show="activeIndex == 1" :totalNum.sync="total" :ifOut="ifOut" />
    </div>
    <DiseaseDialog ref="diseaseDialogRef" :tip-title="tipTitle" :total="total" :activeIndex="activeIndex" />
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Contraindication from './components/Contraindication.vue'
import OccupationalDiseases from './components/OccupationalDiseases.vue'
import DiseaseDialog from '@/views/basic/occupational/components/DiseaseDialog'
export default {
  name: 'BasicOccupationalMaintenance',
  components: { Contraindication, OccupationalDiseases, DiseaseDialog },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: '10f6e78331b381e8',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false }
      ],
      contentList: ['职业病', '职业禁忌证'],
      activeIndex: 0,
      tipTitle: '职业病新增',
      total: 0,
      ifOut: false
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    // 外出体检禁用 新增、修改、取消、保存、删除按钮
    if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  watch: {},
  methods: {
    eventSearch() {
      if (!this.activeIndex) {
        this.$refs.contraindicationRef.eventSearch()
      } else {
        this.$refs.occupationalDiseasesRef.eventSearch()
      }
    },
    eventOpenDialog(row = {}) {
      this.$refs.diseaseDialogRef.sourceData = { ...row }
      if (!this.activeIndex) {
        this.tipTitle = '职业病' + (!row.rid ? '新增' : '修改')
      } else {
        this.tipTitle = '禁忌证' + (!row.rid ? '新增' : '修改')
      }
      this.$refs.diseaseDialogRef.dialogVisible = true
    },
    eventActive(idx) {
      if (this.activeIndex == idx) return
      this.activeIndex = idx
      this.$nextTick(() => {
        this.eventSearch()
      })
    },
    //退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.occupational-maintenance-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
  }
}
</style>
