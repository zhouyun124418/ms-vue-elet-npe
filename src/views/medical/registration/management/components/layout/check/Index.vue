<template>
  <!-- 收费编辑 -->
  <div class="layout-check-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="主检结论修改" width="960px" :visible.sync="dateVisible" :close-on-click-modal="false" @open="openDialogCharge" @closed="cancel" top="5vh" v-el-drag>
      <div class="layout-check-index-box">
        <ms-scrollbar-y style="height:100%">
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
            <ms-tab-more v-if="dateVisible" :contentList="tabList" @eventActive="eventActive" :active="actionIndex"></ms-tab-more>
            <div class="form-box" v-for="(item, index) in msForm.dgnList" :key="index" v-show="actionIndex === index">
              <template v-if="item.mhkadvTitle">
                <ms-subtitle :title="item.mhkadvTitle">
                  <div class="ms-subtitle-checkbox" v-if="item.peType == CodeEnum.PE_PROFESSIONAL.key || item.peType == CodeEnum.PE_RADIATION.key">
                    <el-checkbox class="ms-checkbox" v-model="item.ifFocus" :disabled="btnDisabled">重点关注</el-checkbox>
                  </div>
                </ms-subtitle>
                <div class="text-box">
                  <el-form-item :prop="`dgnList.${index}.mhkadv`" :rules="rules.mhkadv" style="width:100% !important">
                    <el-input class="ms-textarea" type="textarea" v-model="item.mhkadv" placeholder="请输入" style="width:100% !important" :autosize="{ minRows: 4 }" maxlength="8000"></el-input>
                  </el-form-item>
                </div>
              </template>
              <template v-if="item.resultTitle">
                <ms-subtitle :title="item.resultTitle"></ms-subtitle>
                <div class="text-box">
                  <el-form-item :prop="`dgnList.${index}.chkcsion`" :rules="rules.chkcsion" style="width:100% !important">
                    <el-input class="ms-textarea" type="textarea" v-model="item.chkcsion" placeholder="请输入" style="width:100% !important" :autosize="{ minRows: 4 }" maxlength="8000"></el-input>
                  </el-form-item>
                </div>
              </template>
              <template v-if="item.dgnadvTitle">
                <ms-subtitle :title="item.dgnadvTitle"></ms-subtitle>
                <div class="text-box">
                  <el-form-item :prop="`dgnList.${index}.dgnadv`" style="width:100% !important" :rules="rules.dgnadv">
                    <el-input class="ms-textarea" type="textarea" v-model="item.dgnadv" placeholder="请输入" style="width:100% !important" :autosize="{ minRows: 4 }" maxlength="8000"></el-input>
                  </el-form-item>
                </div>
              </template>
              <template v-if="item.healthTitle">
                <ms-subtitle :title="item.healthTitle"></ms-subtitle>
                <div class="text-box">
                  <el-form-item :prop="`dgnList.${index}.advice`" style="width:100% !important">
                    <el-input class="ms-textarea" type="textarea" v-model="item.advice" placeholder="请输入" style="width:100% !important" :autosize="{ minRows: 4 }" maxlength="8000"></el-input>
                  </el-form-item>
                </div>
              </template>
            </div>
          </el-form>
        </ms-scrollbar-y>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dateVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="dateConfirm">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'LayoutDateIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      bhkId: '',
      msForm: {
        dgnList: []
      },
      rules: {
        mhkadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: 'blur'
          }
        ],
        chkcsion: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: 'blur'
          }
        ],
        dgnadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: 'blur'
          }
        ]
      },
      actionIndex: 0,
      dateVisible: false,
      contentList: [],
      tabList: [],
      CodeEnum: CodeEnum
    }
  },
  watch: {
    'msForm.dgnList'(list) {
      this.contentList = list.map(it => {
        return {
          name: it.title,
          type: it.peType
        }
      })
    },
    contentList: {
      handler(val) {
        this.tabList = val.map(it => it.name)
      },
      deep: true
    }
  },
  computed: {},
  created() {},
  mounted() {},
  methods: {
    openDialogCharge() {},
    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkchgList) {
      this.actionIndex = 0
      this.bhkId = bhkchgList[0]
      this.$msSystem.get(this.api + '/npe/getModifyDgnList-1', { bhkId: this.bhkId }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        res.dgnList.forEach(it => {
          if (it.peType == CodeEnum.PE_EMPLOYED.key || it.peType == CodeEnum.PE_HIRE.key) {
            //从业、招工主检
            it.mhkadvTitle = '主检结论'
            it.resultTitle = '检查结果'
          }
          if (it.peType == CodeEnum.PE_PROFESSIONAL.key || it.peType == CodeEnum.PE_RADIATION.key) {
            //职业和放射
            it.mhkadvTitle = '主检结论'
            it.dgnadvTitle = '处理建议'
            it.healthTitle = '健康建议'
            it.resultTitle = '检查结果'
          }
          if (it.peType == CodeEnum.PE_PUBLIC.key) {
            //公共卫生
            it.mhkadvTitle = '健康建议'
          }
          if (it.peType == CodeEnum.PE_WELFARE.key) {
            //福利体检
            it.mhkadvTitle = '检查结果及建议'
            it.healthTitle = '健康建议'
          }
        })
        this.msForm.dgnList = res.dgnList
        this.dateVisible = true
      })
    },
    //切换
    eventActive(val) {
      this.actionIndex = val
    },
    // 取消
    cancel() {
      this.msForm = {
        dgnList: []
      }
      this.actionIndex = 0
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    dateConfirm() {
      this.$refs.msForm.validate(res => {
        if (!res) return this.$msSystem.message('有未填写项！', 'error')
        this.$msSystem.postJson(this.api + '/npe/modifyDgn-1', this.msForm, true, true, res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dateVisible = false
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.layout-check-index-box {
  width: 100%;
  height: 100%;
  // background: #f2f7f9 !important;
}
/deep/.ms-table {
  .el-table__body tr:last-child td {
    border-bottom: 1px solid #c6cfde !important;
  }
}
.text-box {
  padding: 8px 8px 10px;
}
</style>

<style lang="less"></style>
