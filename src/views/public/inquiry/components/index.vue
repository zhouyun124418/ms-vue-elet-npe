<template>
  <div class="public-unquiry-index">
    <ms-headline title="基本信息"></ms-headline>
    <empty-index style="height: 150px !important;" v-if="!show" :type="2"></empty-index>
    <!-- <ms-scrollbar-y class="scrollbarRefHeight" ref="scrollbarRef" style="height: calc(100% - 30px) !important;" v-show="show"> -->
    <div class="scrollbarRefHeight" ref="scrollbarRef" style="width:100%;height: calc(100% - 30px) !important;overflow-x: hidden; overflow-y: auto;" v-show="show">
      <el-form class="ms-form" style="padding: 8px 0 !important;" :key="msFormKey" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <div>
          <!-- 基本信息 -->
          <!-- 第一行，人员姓名…… -->
          <div class="container">
            <el-row class="public-unquiry-index-row">
              <el-col :span="5">
                <el-form-item label-width="76px" label="人员姓名">
                  <el-input class="ms-input" v-model="msForm.personName" disabled clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="34px" label="性别">
                  <ms-select-simple ref="sexRef" class="select-simple-change-style" @eventSimpleCodeChange="sexChange" :codeTypeCode="codeTypeCodeSex" disabled></ms-select-simple>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="34px" label="年龄">
                  <el-input class="ms-input" v-model="msForm.age" disabled clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="7">
                <el-form-item label-width="58px" label="证件号码">
                  <el-input class="ms-input" v-model="msForm.idc" disabled clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="34px" label="民族" prop="userNation">
                  <ms-select-simple ref="userNationRef" class="select-simple-change-style" @eventSimpleCodeChange="userNationChange" :codeTypeCode="codeTypeCodeUser" :disabled="isDisabled"></ms-select-simple>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 第二行，手机号码…… -->
            <el-row class="public-unquiry-index-row">
              <el-col :span="9">
                <el-form-item label-width="76px" label="手机号码" prop="mobileTel">
                  <el-input class="ms-input" v-model="msForm.mobileTel" :disabled="isDisabled" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="58px" label="社保编号" prop="peCode">
                  <el-input class="ms-input" v-model="msForm.peCode" :disabled="isDisabled" clearable></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label-width="58px" label="家庭地址" prop="familyAddr">
                  <el-input class="ms-input" v-model="msForm.familyAddr" :disabled="isDisabled" clearable></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 第三行，备注…… -->
            <el-row class="public-unquiry-index-row">
              <el-col :span="24">
                <el-form-item label-width="76px" label="备注">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.rmk" placeholder="" :disabled="isDisabled"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <!-- tab栏 -->
          <div class="tabheight" :class="{ tabFirst: firstError, tabSecond: secondError, tabThird: thirdError }" style="margin-top:8px;border-top:1px solid #c6cfde;" :key="key">
            <ms-tab-more id="tabIndex" :class="{ toTop: isTop }" :contentList="contentList" ref="tabIndex" @eventActive="eventActive" :active="0"></ms-tab-more>
            <div v-if="isTop" style="height:30px"></div>
            <Generalsituation :oldPeopleBhk="oldPeopleBhk" v-show="tabIndex == 0" ref="generalsituation" :age="msForm.age" :isDisabled="isDisabled" @tabIndexFirst="tabIndexFirst" @updatePage="updatePage" @setediting="setediting"></Generalsituation>
            <Lifestyle v-show="tabIndex == 1" ref="lifestyle" :age="msForm.age" :isDisabled="isDisabled" @tabIndexSecond="tabIndexSecond" @updatePage="updatePage" @setediting="setediting"></Lifestyle>
            <Healthproblem v-show="tabIndex == 2" ref="healthproblem" :age="msForm.age" :isDisabled="isDisabled" @tabIndexThird="tabIndexThird" @updatePage="updatePage" @setediting="setediting"></Healthproblem>
          </div>
        </div>
      </el-form>
    </div>
    <!-- </ms-scrollbar-y> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Generalsituation from './Generalsituation.vue'
import Healthproblem from './Healthproblem.vue'
import Lifestyle from './Lifestyle.vue'
export default {
  name: '',
  props: ['isShowTabTwo', 'isShowTabOne'],
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      first: true,
      oldPeopleBhk: false,
      codeTypeCodeSex: CodeEnum.CODE_SEX.key, //性别
      codeTypeCodeUser: CodeEnum.CODE_NATIONAL.key, //民族
      show: false,
      msFormKey: this.$msSystem.uuid(),
      isDisabled: false,
      rid: '',
      flowId: '',
      timeer: null,
      msForm: {
        rid: '',
        personName: '',
        sex: '',
        age: '',
        idc: '',
        userNation: '',
        mobileTel: '',
        peCode: '',
        familyAddr: '',
        rmk: ''
      },
      rules: {
        userNation: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择民族')
            },
            trigger: ['change', 'blur']
          }
        ],
        mobileTel: [
          {
            required: true,
            trigger: ['change', 'blur'],
            validator: this.$msValidate.mobilePhone
          }
        ],
        peCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入社保编号')
            },
            trigger: ['change', 'blur']
          }
        ]
        // familyAddr: [{ required: true, validator: (rule, value, callback) => {
        //   return this.$msValidate.message(rule, value, callback, '请输入家庭住址')
        // },trigger: ['change', 'blur'] }],
      },
      contentList: ['一般情况', '生活方式', '健康问题'],
      tabIndex: 0,
      ifHistory: false,
      currentRow: {},
      key: this.$msSystem.uuid(),
      isFirst: true,
      firstError: false,
      secondError: false,
      thirdError: false,
      isTop: false,
      containerheight: 0,
      tabheight: 0,
      scrollbarrefheight: 0,
      isFlag: false
    }
  },
  // 方法集合
  methods: {
    updatePage() {
      this.$nextTick(() => {
        // this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
        this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRefHeight`))
        this.$emit('scrollbarRef')
      })
    },
    tabIndexFirst(bool) {
      this.firstError = bool
    },
    tabIndexSecond(bool) {
      this.secondError = bool
    },
    tabIndexThird(bool) {
      this.thirdError = bool
    },
    // 提交或保存
    async submitOrSave(type) {
      if (type == 1) {
        this.bool = true
      } else {
        this.$refs.msForm.validate(val => {
          if (val) {
            this.bool = true
          } else {
            this.bool = false
          }
        })
      }
      const generalsituationData = await this.$refs.generalsituation.saveData(type)
      const lifestyleData = await this.$refs.lifestyle.saveData(type)
      const healthproblemData = await this.$refs.healthproblem.saveData(type)
      if (this.bool && generalsituationData && lifestyleData && healthproblemData) {
        const exmitmphDetail = {
          operateType: type,
          flowId: this.flowId,
          rid: this.rid,
          bhkInfo: this.msForm,
          ...generalsituationData,
          ...lifestyleData,
          ...healthproblemData
        }
        this.$store.commit('ROUTER_LOADING', true)

        this.$msSystem.postJson(
          this.api + '/npe/savePublicHealthConsultationDetail-1',
          { ...exmitmphDetail },
          true,
          true,
          data => {
            if (data.type === '00') {
              this.$msSystem.message(data.mess, 'success')
              if (type == 1) {
                this.$emit('getediting', false)
                this.deptSearchTableCurrent(this.currentRow)
              }
              if (type == 2) {
                this.$emit('getediting', false)
                this.$emit('cx')
              }
              if (type == 3) {
                this.$emit('getediting', false)
                this.$emit('closedialog')
              }
            } else {
              this.$msSystem.message(data.mess, 'error')
            }
            this.$store.commit('ROUTER_LOADING', false)
          },
          this.onError
        )
      }
    },
    // 撤销
    chex() {
      this.$msSystem.post(
        this.api + '/npe/revokePublicHealthConsultation-1',
        { rid: this.rid, bhkId: this.currentRow.rid, flowId: this.flowId },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.$emit('cx')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 页面是否修改过
    isModify() {
      const isModify0 = this.firstData == this.$msSm.md5(JSON.stringify(this.msForm))
      const isModify1 = this.$refs.generalsituation.isModify()
      const isModify2 = this.$refs.lifestyle.isModify()
      const isModify3 = this.$refs.healthproblem.isModify()
      if (!isModify0 || !isModify1 || !isModify2 || !isModify3) {
        return true
      } else {
        return false
      }
    },
    setediting() {
      const bool = this.isModify()
      this.$emit('getediting', bool)
    },
    // 历史导入
    lsdr() {
      const bool = this.isModify()
      // let { userNation, mobileTel, peCode, familyAddr, rmk } = this.msForm
      if (bool) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('历史导入将覆盖当前填写内容，请确认是否导入？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.ifHistory = true
            this.deptSearchTableCurrent(this.currentRow)
            this.isFlag = true
          })
          .catch(() => {})
      } else {
        this.ifHistory = true
        this.deptSearchTableCurrent(this.currentRow)
        this.isFlag = true
      }
    },
    // 打印
    dy() {},
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    showRight() {
      this.show = true
    },
    getDataListLength(length) {
      if (length == 0) {
        this.show = false
        this.$emit('setBtnIsDisabled', false, true, true, true, true, true, true, true, true)
      } else {
        this.show = true
      }
    },
    // 获取症状数据
    getDataList(row) {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_SYMPTOM.key, success => {
        this.dataList = success
        const arr = this.dataList.filter(obj => {
          return obj.codeName == '无症状'
        })
        this.codeNo = arr[0].codeNo
        this.gettabledataList(row)
        // this.$emit('getCodeNo', arr[0].codeNo)
      })
    },
    // 获取公卫问诊能力评估事项信息以及选项信息
    gettabledataList(row) {
      this.$msSystem.get(
        this.api + '/npe/getParameterPgsxList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.tabledataList = data.parameterPgsxList || []
            this.tabledataList.forEach(obj => {
              this.$set(obj, 'checkedpgsxdesc', '')
              this.$set(obj, 'checkedCell', -10)
            })
            this.getCurrentRowData(row)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    getCurrentRowData(row) {
      this.$refs.tabIndex.setActiveIndex(0)
      this.isDisabled = row.ifExve
      if (row?.ifExve) {
        this.isFirst = true
        this.$emit('setBtnIsDisabled', false, true, false, true, true, false, false, false, false)
        this.getData(row)
      } else {
        this.$emit('setBtnIsDisabled', false, false, true, false, true, false, false, false, false)
        if (this.isFirst) {
          this.getData(row)
          this.isFirst = false
        } else {
          this.getData(row)
        }
      }
    },
    // 表格选中项事件
    deptSearchTableCurrent(row) {
      if (!row) return
      this.isFlag = false
      this.getDataList(row)
    },
    getData(row) {
      this.key = this.$msSystem.uuid()
      this.tabIndex = 0
      // this.isDisabled = false

      this.$store.commit('ROUTER_LOADING', true)

      this.currentRow = row
      this.$msSystem.get(
        this.api + '/npe/getPublicHealthConsultationDetail-1',
        { bhkId: row?.rid, ifHistory: this.ifHistory },
        true,
        true,
        data => {
          if (data.type === '00') {
            if (!data.ifSett) {
              this.$msSystem.message('该人员未缴费，请完成缴费后录入', 'error')
            }
            this.oldPeopleBhk = data?.exmitmphDetail?.oldPeopleBhk
            this.first = true
            this.$emit('getediting', false)
            this.tabIndexFirst(false)
            this.tabIndexSecond(false)
            this.tabIndexThird(false)
            //一般情况
            //exmsymList:症状集合
            //jkztzwpg:老年人健康状态自我评估
            //rznl:老年人认知功能
            //jyzlztjc:老年人认知功能简易智力状态检查总分
            //qgzt:老年人情感状态
            //yypfjc:老年人情感状态抑郁评分检查总分
            //exmitmphpgsxList:问诊公卫老年人生活自理能力自我评估结果集合
            //ifHaveHistory:
            // 生活方式
            //dlpl:体育锻炼锻炼频率
            //mcdlsj:体育锻炼每次锻炼时间
            //jcdlsj:体育锻炼坚持锻炼时间
            //dlfs:体育锻炼锻炼方式
            //exmitmyssgList:问诊项目记录饮食习惯集合
            //exmitmphitmsmkwinInfo:问诊项目记录公卫烟酒史
            //exmzybwhysjcsInfo:问诊公卫职业病危害因素接触史
            // 健康问题
            //exmhealproInfo:问诊公卫健康问题
            //exmhospitalizationList:问诊项目记录住院史
            //exmfmlysckbdhstryList:问诊项目记病床史
            //exmdrugsList:问诊项目记录主要用药情况
            //exmnonimprvathstryList:问诊项目记录非免疫规划预防接种史
            const { rid, flowId, jkztzwpg, rznl, jyzlztjc, qgzt, yypfjc, dlpl, mcdlsj, jcdlsj, dlfs, ifHaveHistory, bhkInfo, exmsymList, exmitmphpgsxList, exmitmyssgList, exmitmphitmsmkwinInfo, exmzybwhysjcsInfo, exmhealproInfo, exmhospitalizationList, exmfmlysckbdhstryList, exmdrugsList, exmnonimprvathstryList } = data.exmitmphDetail
            if (ifHaveHistory || this.isFlag) {
              this.$emit('setBtnDisabled', 4, { name: 'lsdr', disabled: this.isDisabled, istwinkle: !this.isDisabled })
              if (this.isFlag) {
                this.$emit('setBtnDisabled', 4, { name: 'lsdr', disabled: false, istwinkle: false })
              }
            } else {
              this.$emit('setBtnDisabled', 4, { name: 'lsdr', disabled: true, istwinkle: false })
            }
            this.$emit('setBtnDisabled', 6, { name: 'wz', disabled: !data.exmitmphDetail.ifHisExmitmblas })
            this.$emit('setBtnDisabled', 7, { name: 'ls', disabled: !data.exmitmphDetail.ifExamRecord })
            this.$emit('update:isShowTabOne', data.exmitmphDetail.ifHisExmitmblas)
            this.$emit('update:isShowTabTwo', data.exmitmphDetail.ifExamRecord)
            this.rid = rid || ''
            this.flowId = flowId || ''
            bhkInfo.idc = this.$msSm.sm4JsDecrypt(bhkInfo.idc)
            bhkInfo.mobileTel = this.$msSm.sm4JsDecrypt(bhkInfo.mobileTel)
            bhkInfo.peCode = this.$msSm.sm4JsDecrypt(bhkInfo.peCode)
            // 基本信息
            if (this.ifHistory) {
              this.msForm.userNation = bhkInfo.userNation || ''
              this.msForm.mobileTel = bhkInfo.mobileTel || ''
              this.msForm.peCode = bhkInfo.peCode || ''
              this.msForm.familyAddr = bhkInfo.familyAddr || ''
              this.msForm.rmk = bhkInfo.rmk || ''
            } else {
              this.msForm.rid = bhkInfo.rid || ''
              this.msForm.personName = bhkInfo.personName || ''
              this.msForm.sex = bhkInfo.sex || ''
              this.msForm.age = bhkInfo.age || ''
              this.msForm.idc = bhkInfo.idc || ''
              this.msForm.userNation = bhkInfo.userNation || ''
              this.msForm.mobileTel = bhkInfo.mobileTel || ''
              this.msForm.peCode = bhkInfo.peCode || ''
              this.msForm.familyAddr = bhkInfo.familyAddr || ''
              this.msForm.rmk = bhkInfo.rmk || ''
            }
            this.firstData = this.$msSm.md5(JSON.stringify(this.msForm))
            this.$refs.sexRef.setEchoCodeNo(this.msForm.sex)
            this.$refs.userNationRef.setEchoCodeNo(this.msForm.userNation)
            // 一般情况
            this.generalsituationList = {
              exmsymList: exmsymList || [{ sym: this.codeNo }],
              jkztzwpg: jkztzwpg,
              rznl: rznl || 1,
              jyzlztjc: jyzlztjc || '',
              qgzt: qgzt || 1,
              yypfjc: yypfjc || '',
              exmitmphpgsxList,
              othsym: ''
            }
            // 生活方式
            this.LifestyleList = {
              dlpl: dlpl || null,
              mcdlsj,
              jcdlsj,
              dlfs,
              exmitmyssgList: exmitmyssgList || [],
              exmitmphitmsmkwinInfo: exmitmphitmsmkwinInfo || {},
              exmzybwhysjcsInfo: exmzybwhysjcsInfo || {}
            }

            // 健康问题
            this.healthproblemList = {
              exmhealproInfo: exmhealproInfo || { ifNxggb: false, ifSzgb: false, ifXzgb: false, ifXggb: false, ifYbgb: false, ifSjxtgb: false, sjxtgb: '', ifGxy: data.ifGxy ?? false, ifTnb: data.ifTnb ?? false, ifQtxtgb: false, qtxtgb: '', exmitmnxggbList: [], exmitmszgbList: [], exmitmybgbList: [], exmitmxzgbList: [], exmitmxggbList: [] },
              exmhospitalizationList: exmhospitalizationList || [],
              exmfmlysckbdhstryList: exmfmlysckbdhstryList || [],
              exmdrugsList: exmdrugsList || [],
              exmnonimprvathstryList: exmnonimprvathstryList || [],
              birthday: bhkInfo.birthday
            }
            const tabledataList = JSON.parse(JSON.stringify(this.tabledataList))
            this.$refs.generalsituation.getDataList(this.generalsituationList, tabledataList, this.dataList)

            this.$refs.lifestyle.getDataList(this.LifestyleList)
            this.$refs.healthproblem.getDataList(this.healthproblemList)
            this.ifHistory = false
            this.$nextTick(() => {
              // DOM 更新了
              this.$refs.msForm.clearValidate()
            })
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // tab切换
    eventActive(index) {
      this.tabIndex = index
    },
    // 性别
    sexChange() {
      this.msForm.sex = this.$refs.sexRef?.getSimpleCode()?.codeNo
    },
    // 民族
    userNationChange() {
      this.msForm.userNation = this.$refs.userNationRef?.getSimpleCode()?.codeNo
    },
    scrollToTop() {
      // let scrollTop = this.$refs.scrollbarRef.getTop()
      const scrollTop = this.$refs.scrollbarRef.scrollTop
      // 为了计算距离顶部的高度
      if (scrollTop >= this.containerheight) {
        this.isTop = true
      } else {
        this.isTop = false
      }
    },
    containerHeight(offsetWidth, offsetHeight) {
      this.containerheight = offsetHeight + 16
    },
    tabHeight(offsetWidth, offsetHeight) {
      this.tabheight = offsetHeight - 30
    },
    scrollbarRefHeight(offsetWidth, offsetHeight) {
      this.scrollbarrefheight = offsetHeight
    },
    TimeoutClear() {
      if (this.timeer === null) return
      clearTimeout(this.timeer)
      this.timeer = null
    }
  },
  components: {
    Generalsituation,
    Lifestyle,
    Healthproblem
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    tabIndex: {
      handler(newVal) {
        this.$nextTick(() => {
          if (newVal == 0) {
            this.$refs.generalsituation.setPage()
          }
          if (newVal == 1) {
            this.$refs.lifestyle.setPage()
          }
          if (newVal == 2) {
            this.$refs.healthproblem.setPage()
          }
        })
        this.TimeoutClear()
        this.timeer = setTimeout(() => {
          if (this.tabheight < this.scrollbarrefheight) {
            this.isTop = false
          }
        }, 0)
      }
      // immediate: true,
    },
    msForm: {
      handler(newV) {
        if (!this.first) {
          this.setediting()
        } else {
          this.first = false
        }
      },
      deep: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    // document.body.style.zoom = 1 / window.devicePixelRatio
    const selectSimpleChangeStyleList = document.getElementsByClassName('select-simple-change-style')
    for (let i = 0, length = selectSimpleChangeStyleList.length; i < length; i++) {
      selectSimpleChangeStyleList[i].style.cssText = 'width: 100% !important;'
      selectSimpleChangeStyleList[i].getElementsByClassName('ms-select')[0].style.cssText = 'width: 100% !important;'
    }
    window.addEventListener('scroll', this.scrollToTop, true)

    this.$msBases.listenDocumentWH(document.getElementsByClassName('container'), this.containerHeight)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('scrollbarRefHeight'), this.scrollbarRefHeight)
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {
    this.$nextTick(() => {
      this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
    })
    this.$emit('scrollbarRef')
    this.$msBases.listenDocumentWH(document.getElementsByClassName('tabheight'), this.tabHeight)
  }, // 生命周期 - 更新之后
  beforeDestroy() {
    this.TimeoutClear()
  }, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
// /deep/.ms-table .el-table__body tr td {
//   border-bottom: 1px solid #ebeef5 !important;
// }
.tabFirst {
  /deep/.ms-tab-more div:nth-child(1) {
    color: red !important;
  }
}
.tabSecond {
  /deep/.ms-tab-more div:nth-child(2) {
    color: red !important;
  }
}
.tabThird {
  /deep/.ms-tab-more div:nth-child(3) {
    color: red !important;
  }
}
.public-unquiry-index {
  width: 100% !important;
  height: 100% !important;
  /deep/.dept-search-index-right {
    height: 100% !important;
    background: #f2f7f9 !important;
    border-left: 1px solid #c6cfde !important;
  }
  /deep/.ms-cascader-area .ms-input {
    width: 100% !important;
  }
  .el-form-item {
    width: 100% !important;
    margin-bottom: 0 !important;
    /deep/.el-form-item__label::before {
      display: none !important;
    }
  }
  &-row {
    box-sizing: border-box !important;
    width: 100% !important;
    padding: 0 18px !important;
    & + & {
      margin-top: 8px !important;
    }
    .ms-input {
      width: 100% !important;
    }
    .ms-textarea {
      width: 100% !important;
    }
    .ms-date-picker {
      width: 100% !important;
    }
    .ms-select {
      width: 100% !important;
    }
  }
  .toTop {
    position: fixed;
    top: 84px;
    z-index: 99;
    width: 100% !important;
    border-top: 1px solid #c6cfde;
  }
}
</style>
