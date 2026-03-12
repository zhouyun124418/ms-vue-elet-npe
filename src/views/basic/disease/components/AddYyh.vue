<template>
  <div class="yyh">
    <el-dialog custom-class="ms-dialog" append-to-body :title="title" :visible.sync="dialogVisible" width="600px" @close="dialogClose" @open="dialogOpen" v-el-drag>
      <div class="yyh-search">
        <el-form class="ms-form" key="msForm" ref="msForm" label-position="right">
          <el-form-item label-width="96px" label="合并后阳性指征">
            <el-select style="width:465px !important" class="ms-select" popper-class="ms-select-popper" v-model="sickCode" placeholder="请选择" filterable clearable :disabled="isDisadled">
              <el-option v-for="(item, idx) in selectSicknesList" :key="idx" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <ms-subtitle title="合并前阳性指征"></ms-subtitle>
      <div class="yyh-content">
        <ComplexTable v-if="dialogVisible" ref="complexTableRef" dataPyxNameFiled="pyxName" dataNameFiled="sicknesName" dataCodeFiled="sicknesCode" dataUpCodeFiled="upSicknesCode" placeholder="请输入" tableUpName="所属系统" @eventConfirm="eventConfirm" @eventCancel="eventCancel" @updateSelectData="updateSelectData"></ComplexTable>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ComplexTable from '@/views/basic/disease/components/ComplexTable.vue'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: '',
  components: { ComplexTable },
  data() {
    return {
      api: this.$store.state.api,
      title: '新增一元化规则',
      dialogVisible: false,
      sickCode: '',
      sicknesList: [],
      subCodeList: [],
      selectYyh: {},
      selectSicknesList: [],
      isDisadled: true,
      selectType: 1
    }
  },
  watch: {},
  methods: {
    eventRefresh() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getAllSimpleSicknesList-0',
        {
          sicknesCode: this.selectYyh.sicknesCode || ''
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$refs['complexTableRef'] && this.$refs['complexTableRef'].setClear(false)
            this.sicknesListSuccess(data.sicknesList)
          }
        }
      )
    },
    setShow(type, row) {
      this.selectType = type
      this.title = type ? '新增一元化规则' : '修改一元化规则'
      this.isDisadled = type ? true : false
      this.selectYyh = { ...row }
      this.dialogVisible = true
    },
    updateSelectData(arr) {
      this.selectSicknesList = arr
      if (arr.length == 0) {
        this.sickCode = ''
        this.isDisadled = true
      } else {
        this.isDisadled = false
        if (!this.sickCode) return
        if (!arr.some(it => it.sicknesCode == this.sickCode)) {
          this.sickCode = ''
        }
      }
    },

    eventConfirm() {
      let arr = this.$refs['complexTableRef'] && this.$refs['complexTableRef'].getCheckDataList()
      if (!this.sickCode || arr.length == 0) {
        return this.$msSystem.message('合并前阳性指征和合并后阳性指征不能为空!', 'warning')
      }
      this.subCodeList = arr.length > 0 ? arr.map(it => it.sicknesCode) : []
      this.saveOrModifySicknesUnify()
    },
    saveOrModifySicknesUnify() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifySicknesUnify-1',
        {
          lastSicknesCode: this.selectType ? null : this.selectYyh.sicknesCode,
          sicknesCode: this.sickCode,
          subCodeList: this.subCodeList
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.message(data.mess, 'success')
          this.dialogVisible = false
          this.$parent.getSicknesUnifyList()
        }
      )
    },
    eventCancel() {
      this.dialogVisible = false
    },
    dialogOpen() {
      // this.sickCode = this.selectYyh.sicknesCode || ''
      this.$nextTick(() => {
        this.eventRefresh()
      })
    },

    dialogClose() {
      this.sickCode = ''
      this.sicknesList = []
      this.subCodeList = []
    },
    // 获取所有体检疾病列表成功
    sicknesListSuccess(sicknesList) {
      this.$store.commit('ROUTER_LOADING', false)
      this.sicknesList.splice(0, this.sicknesList.length)
      for (let i = 0, length = sicknesList.length; i < length; i++) {
        this.sicknesList.push(sicknesList[i])
      }
      if (this.sicknesList.length > 0) {
        this.$refs['complexTableRef'] && this.$refs['complexTableRef'].setLinearDataList(this.sicknesList)
        if (this.selectYyh.subCodeList && this.selectYyh.subCodeList.length > 0) {
          this.sickCode = this.selectYyh.sicknesCode || ''
          this.$refs['complexTableRef'] && this.$refs['complexTableRef'].setEchoCheckDataCodeList([...this.selectYyh.subCodeList])
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.yyh-search {
  width: 100% !important;
  padding: 8px 12px !important;
}
</style>
