<template>
  <div class="inquiry-symptom-index">
    <el-dialog custom-class="ms-dialog" title="症状选择" width="80%" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" append-to-body>
      <ms-scrollbar-y ref="dialogScrollbarRef" style="background: #f2f7f9 !important;">
        <div style="min-height: 40vh !important; max-height: 75vh !important;">
          <!-- 有无症状 -->
          <div class="inquiry-symptom-index-top">
            <span class="inquiry-symptom-index-title" style="margin-left: 18px !important;">有无症状</span>
            <el-radio-group class="ms-radio-group" style="margin-left: 4px !important;" v-model="radio">
              <el-radio class="ms-radio" :label="1" border @click.native.prevent="radioCheck(1)">有</el-radio>
              <el-radio class="ms-radio" :label="2" border @click.native.prevent="radioCheck(2)">无</el-radio>
            </el-radio-group>
          </div>
          <!-- 卡片 -->
          <div class="inquiry-symptom-index-card" v-for="upSymptom in upSymptomList" :key="upSymptom.rid">
            <div :class="upSymptom.ifSign ? 'inquiry-symptom-index-card-title triangle' : 'inquiry-symptom-index-card-title'">
              <span class="inquiry-symptom-index-title">{{ upSymptom.symptomName }}</span>
            </div>
            <div class="inquiry-symptom-index-card-content">
              <template v-for="symptom in symptomList">
                <div :class="'inquiry-symptom-index-card-item' + (symptom.ifSign ? ' triangle' : '') + (symptom.checked ? ' checked' : '')" :key="symptom.rid" v-if="symptom.upSymptomCode === upSymptom.symptomCode" @click="checkClick(symptom)">{{ symptom.symptomName }}</div>
              </template>
            </div>
          </div>
          <!-- 其他症状 -->
          <div class="inquiry-symptom-index-bottom">
            <span class="inquiry-symptom-index-title">其他症状：</span>
            <el-input class="ms-input" style="flex: 1 !important;" v-model="otherInput" maxLength="1000" clearable></el-input>
          </div>
        </div>
      </ms-scrollbar-y>
      <span slot="footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="dialogOk">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'InquirySymptomIndex',
  data() {
    return {
      dialogVisible: false,
      radio: 1,
      symptomList: [],
      otherInput: ''
    }
  },
  created() {},
  mounted() {},
  watch: {
    radio() {
      if (this.radio === 2) {
        for (let i = 0, length = this.symptomList.length; i < length; i++) {
          this.symptomList[i].checked = false
        }
        this.otherInput = ''
        this.$forceUpdate()
      }
    },
    otherInput() {
      if (this.otherInput.length > 0) return (this.radio = 1)
      if (this.symptomList.findIndex(item => item.checked) !== -1) return (this.radio = 1)
      this.radio = 2
    }
  },
  computed: {
    upSymptomList() {
      const upSymptomList = []
      for (let i = 0, length = this.symptomList.length; i < length; i++) {
        if (this.symptomList[i].upSymptomCode === undefined || this.symptomList[i].upSymptomCode === null || this.symptomList[i].upSymptomCode === '') {
          upSymptomList.push(this.symptomList[i])
        }
      }
      return upSymptomList
    }
  },
  methods: {
    // 有无症状
    radioCheck(radio) {
      if (radio === 1) return (this.radio = 1)
      if (this.symptomList.findIndex(item => item.checked) !== -1 || this.otherInput.length > 0) return this.messageBox()
      this.radio = 2
    },
    // 无症状提示对话框
    messageBox() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否确认选择无症状', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.radio = 2
        })
        .catch(() => {})
    },
    // 选中状态改变
    checkClick(symptom) {
      symptom.checked = !symptom.checked
      if (symptom.checked) {
        this.radio = 1
      } else if (this.otherInput.length === 0 && this.symptomList.findIndex(item => item.checked) === -1) {
        this.radio = 2
      }
      this.$forceUpdate()
    },
    // 显示dialog
    setDialogList(symptomList, ptnsymrcdList) {
      this.radio = ptnsymrcdList.length === 0 ? 2 : 1
      this.symptomList.splice(0, this.symptomList.length)
      this.otherInput = ''
      for (let i = 0, length = symptomList.length; i < length; i++) {
        const ptnsymrcd = ptnsymrcdList.find(item => item.sym === symptomList[i].symptomCode)
        symptomList[i].checked = ptnsymrcd !== undefined && ptnsymrcd !== null && ptnsymrcd !== ''
        this.symptomList.push(symptomList[i])
      }
      for (let i = 0, length = ptnsymrcdList.length; i < length; i++) {
        if (ptnsymrcdList[i].sym !== undefined && ptnsymrcdList[i].sym !== null && ptnsymrcdList[i].sym !== '') continue
        this.otherInput = ptnsymrcdList[i].othsym || ''
      }
      // 滚动条重置
      this.$refs['dialogScrollbarRef'] && this.$refs['dialogScrollbarRef'].scrollTop(-232)
      // 显示dialog
      this.dialogVisible = true
    },
    // 确定
    dialogOk() {
      const ptnsymrcdCheckedList = []
      for (let i = 0, length = this.symptomList.length; i < length; i++) {
        if (this.symptomList[i].checked) {
          ptnsymrcdCheckedList.push({ sym: this.symptomList[i].symptomCode })
        }
      }
      if (this.otherInput !== undefined && this.otherInput !== null && this.otherInput !== '') {
        ptnsymrcdCheckedList.push({ symptomName: this.otherInput, othsym: this.otherInput })
      }
      this.$emit('ptnsymrcdCheckedList', ptnsymrcdCheckedList)
      // 隐藏dialog
      this.dialogVisible = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.inquiry-symptom-index {
  &-top {
    width: 100% !important;
    height: 44px !important;
    line-height: 44px !important;
    background: #fff !important;
    border-bottom: 1px solid #d3dce6 !important;
  }
  &-title {
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    color: #22548c !important;
  }
  &-card {
    margin: 16px 18px 0 !important;
    background: #fff !important;
    border: 1px solid rgba(0, 0, 0, 0.1) !important;
    box-shadow: 0 1px 0 0 rgba(198, 207, 222, 0.5), 0 2px 4px 0 rgba(0, 0, 0, 0.1) !important;
    &-title {
      position: relative !important;
      height: 24px !important;
      padding-left: 18px !important;
      line-height: 24px !important;
      background: #dee6ee !important;
      box-shadow: 0 4px 15px -6px rgba(197, 196, 210, 0.5), 0 -1px 0 0 #e2e4e8 inset !important;
      &.triangle::after {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: 13px !important;
        height: 13px !important;
        content: '' !important;
        background: linear-gradient(135deg, #ff984b 50%, transparent 0%) !important;
        background-size: 13px 13px !important;
      }
    }
    &-content {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: wrap !important;
      padding: 12px 12px 12px 0 !important;
      margin-bottom: -12px !important;
    }
    &-item {
      position: relative !important;
      height: 28px !important ;
      padding: 0 16px !important;
      margin-bottom: 12px !important;
      margin-left: 12px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 28px !important;
      color: #000 !important;
      cursor: pointer !important;
      background: linear-gradient(180deg, #fff, #f2f7f9) !important;
      border: 1px solid rgba(0, 0, 0, 0.1) !important;
      border-radius: 4px !important;
      &.checked {
        color: #047338 !important;
        background-image: linear-gradient(#f7fff2, #e3fce5) !important;
        border: 1px solid #41b678 !important;
        &::before {
          position: absolute !important;
          top: -1px !important;
          right: -1px !important;
          width: 14px !important;
          height: 15px !important;
          padding-right: 2px !important;
          padding-bottom: 1px !important;
          font-family: element-icons !important;
          font-size: 9px !important;
          line-height: 16px !important;
          color: #fff !important;
          text-align: right !important;
          content: '\e6da' !important;
          background: linear-gradient(135deg, #41b678 100%, transparent 0%) !important;
          background-size: 14px 14px !important;
          border-top-right-radius: 4px !important;
          border-bottom-left-radius: 15px !important;
        }
      }
      &.triangle::after {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: 13px !important;
        height: 13px !important;
        content: '' !important;
        background: linear-gradient(135deg, #ff984b 50%, transparent 0%) !important;
        background-size: 13px 13px !important;
        border-top-left-radius: 3px !important;
      }
    }
  }
  &-bottom {
    display: flex !important;
    align-items: center !important;
    padding-bottom: 16px !important;
    margin: 16px 18px 0 !important;
  }
}
</style>
