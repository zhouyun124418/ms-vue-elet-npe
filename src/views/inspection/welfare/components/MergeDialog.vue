<template>
  <div class="merge-index">
    <el-dialog custom-class="ms-dialog" title="阳性指征合并" :visible.sync="dialogVisible" width="450px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
      <div class="content">
        <el-form style="padding-top: 12px;" class="ms-form" :rules="rules" key="msForm" ref="msForm" :model="msForm" label-position="right" submit.native.prevent>
          <el-form-item label-width="90px" label="合并后疾病">
            <el-radio class="ms-radio" v-model="selectType" :label="1" style="margin-left:10px">从现有疾病库选择</el-radio>
            <el-radio class="ms-radio" v-model="selectType" :label="0">新增</el-radio>
          </el-form-item>
          <el-form-item label-width="90px" label="阳性指征" v-if="selectType == 1" prop="sicknesCode">
            <el-select style="width:256px !important;margin-left:10px" class="ms-select" @change="eventChange" popper-class="ms-select-popper" v-model="msForm.sicknesCode" placeholder="请输入关键字检索" filterable clearable remote :remote-method="remoteMethod" :loading="loading">
              <el-option v-for="item in sicknesList" :key="item.sicknesCode" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="90px" label="阳性指征" v-if="selectType == 0" prop="sicknesName">
            <el-input class="ms-input" style="width: 256px !important;margin-left:10px" v-model="msForm.sicknesName" placeholder="请输入" clearable maxlength="50"></el-input>
          </el-form-item>
          <el-form-item label-width="90px" label="所属系统" v-if="selectType == 0" prop="upSicknesCode">
            <el-select style="width:256px !important;margin-left:10px" class="ms-select" popper-class="ms-select-popper" v-model="msForm.upSicknesCode" placeholder="请选择" filterable clearable>
              <el-option v-for="item in upSicknesList" :key="item.sicknesCode" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MergeIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      msForm: {
        sicknesCode: '',
        sicknesName: '',
        upSicknesCode: ''
      },
      selectType: 1,
      sicknesList: [],
      loading: false,
      upSicknesList: [],
      rules: {
        sicknesCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择阳性指征')
            },
            trigger: ['change', 'blur']
          }
        ],
        sicknesName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入阳性指征')
            },
            trigger: ['change', 'blur']
          }
        ],
        upSicknesCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择所属系统')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectUpObj: {},
      checkArr: []
    }
  },
  watch: {
    selectType(val) {
      if (val) {
        this.msForm.sicknesName = ''
        this.msForm.upSicknesCode = ''
      } else {
        this.msForm.sicknesCode = ''
        this.sicknesList = []
      }
    }
  },
  methods: {
    eventChange(val) {
      if (!this.msForm.sicknesCode) {
        this.sicknesList = []
      }
      this.selectUpObj = this.sicknesList.find(it => it.sicknesCode == this.msForm.sicknesCode)
    },
    setShow(checkArr = []) {
      this.checkArr = checkArr
      this.dialogVisible = true
    },
    remoteMethod(query) {
      this.msForm.sicknesCode = ''
      if (!query) {
        this.sicknesList = []
        return
      }
      this.loading = true
      this.$msSystem.get(
        this.api + '/npe/getAllSimpleSicknesList-0',
        {
          keyword: query
        },
        true,
        true,
        res => {
          this.loading = false
          if (res.type === '00') {
            this.sicknesList = res.sicknesList
          }
        }
      )
    },
    getUpSicknesList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getUpSicknesList-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          this.upSicknesList = res.sicknesList
        }
      })
    },
    sure() {
      this.$refs['msForm'].validate(valid => {
        if (!valid) return
        if (this.selectType) {
          //isYY判断是选择现有疾病库里的还是新增得
          this.$parent.updateShowList({ ...this.selectUpObj })
          this.dialogVisible = false
        } else {
          this.addMerge()
        }
      })
    },
    addMerge() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addBasicSicknes-1',
        {
          sicknesName: this.msForm.sicknesName,
          upSicknesCode: this.msForm.upSicknesCode,
          sicknesCodeList: this.checkArr
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(`${res.mess}`, 'error')
          this.$msSystem.message(`${res.mess}`, 'success')
          this.$parent.updateShowList({ ...res.sicknes })
          this.dialogVisible = false
        }
      )
    },
    dialogOpen() {
      this.getUpSicknesList()
      this.$nextTick(() => {
        this.$refs['msForm'].clearValidate()
      })
    },
    dialogClose() {
      this.selectType = 1
      this.msForm.sicknesCode = ''
      this.sicknesList = []
      this.msForm.sicknesName = ''
      this.loading = false
      this.upSicknesList = []
      this.msForm.upSicknesCode = ''
    }
  }
}
</script>

<style lang="less" scoped></style>
