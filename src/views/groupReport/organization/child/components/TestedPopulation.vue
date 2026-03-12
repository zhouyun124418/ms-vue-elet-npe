<template>
  <div class="testedPopulation">
    <div class="content">
      <el-row style="width: 100%;">
        <el-form ref="form" :model="form" label-width="120px" class="elform">
          <el-col :span="6" class="block">
            <el-form-item label="年龄下限：">
              <el-input-number v-model="form.lowerAgeLimit" size="mini" :min="0" :max="9999" @blur="valueToYxzz" @change="lowerAgeLimit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="6" class="block">
            <el-form-item label="年龄上限：">
              <el-input-number v-model="form.upperAgeLimit" size="mini" :min="0" :max="9999" @blur="valueToYxzz" @change="upperAgeLimit"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8" class="block">
            <el-form-item label="年龄段间隔：">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="form.ageInterval" placeholder="请选择" clearable @change="valueToYxzz">
                <el-option label="5" :value="5"></el-option>
                <el-option label="10" :value="10"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4" class="block">
            <el-button
              class="ms-button ms-button-primary-28"
              type="primary"
              @click="
                () => {
                  this.istempSave = true
                  this.getPopulationDistribution()
                }
              "
            >
              分析
            </el-button>
          </el-col>
        </el-form>
      </el-row>
    </div>
    <div>
      <ms-subtitle title="受检人群分布说明"></ms-subtitle>
      <div style="width: 100%!important;padding: 20px ">
        <el-form ref="ruleForm" :model="ruleForm" :rules="rules" class="ruleForm" style="width: 100% !important ">
          <el-form-item prop="frontdescription">
            <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="ruleForm.frontdescription" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <div>
      <ms-subtitle title="受检人群分布表"></ms-subtitle>
      <div style="padding: 16px 20px;">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" stripe highlight-current-row>
          <el-table-column header-align="center" prop="ageSegmentedDesc" label="年龄段" align="center"></el-table-column>
          <el-table-column header-align="center" prop="totalNum" label="总人数" align="center"></el-table-column>
          <el-table-column header-align="center" prop="totalNumRatioStr" label="占比" align="center"></el-table-column>
          <el-table-column header-align="center" prop="manNum" label="男性人数" align="center"></el-table-column>
          <el-table-column header-align="center" prop="manNumRatioStr" label="占比" align="center"></el-table-column>
          <el-table-column header-align="center" prop="womenNum" label="女性人数" align="center"></el-table-column>
          <el-table-column header-align="center" prop="womenNumRatioStr" label="占比" align="center"></el-table-column>
          <template slot="empty">
            <empty-index style="margin: 30px auto 30px -70px !important;" v-if="dataList.length == 0" :type="2"></empty-index>
          </template>
        </el-table>
      </div>
    </div>
    <div>
      <ms-subtitle title="受检人群分布图"></ms-subtitle>
      <!-- 用于报告-->
      <div id="empListPic1" style="position: fixed;top:0;z-index: -1000;width: 500px;height: 370px;">
        <PublicEcharts ref="publicecharts0" id="publicecharts0"></PublicEcharts>
      </div>
      <div style="position: fixed;top:0;z-index: -1000;width: 750px;padding:15px 15px 0;" id="empListPic2">
        <div class="legend" style="margin-left: 180px;">
          <img src="@/assets/images/group_report/nan.png" width="52" height="73" />
          <img src="@/assets/images/group_report/nv.png" width="52" height="73" />
        </div>
        <div class="progressbar" v-for="(item, index) in dataList" :key="index" style="align-items: center;margin-bottom: 36px;">
          <div>
            <span class="dot" :style="{ background: colors[index], width: '18px', height: '18px' }"></span>
            <span class="txt" style="width: 110px;font-size: 24px;">{{ item.ageSegmentedDesc }}</span>
          </div>
          <div class="bar" v-if="item.manNum == 0 && item.womenNum == 0" style="height:36px;line-height: 36px;">
            <div style="padding: 2px 10px;font-size: 20px; color:#a4a4a4; ">{{ item.manNumRatioStr }}</div>
            <div style="padding: 2px 10px;font-size: 20px;color: #a4a4a4;">{{ item.womenNumRatioStr }}</div>
          </div>
          <div class="bar" v-else style="height:36px;font-size: 20px;line-height: 36px;">
            <div :style="{ width: item.manNumRatioStr }" class="barColor1" v-if="item.manNum !== 0">{{ item.manNumRatioStr }}</div>
            <div style="flex:1" class="barColor2" v-if="item.womenNum !== 0">{{ item.womenNumRatioStr }}</div>
          </div>
        </div>
      </div>
      <!-- 用于报告 -->
      <div style="padding:16px 20px;">
        <el-row style="display: flex;align-items: center;padding: 30px ;">
          <el-col :span="12" style="height: 262px;">
            <PublicEcharts :ref="publicecharts" :id="publicecharts"></PublicEcharts>
          </el-col>
          <el-col :span="12">
            <div class="legend">
              <img src="@/assets/images/group_report/nan.png" width="26" height="36" />
              <img src="@/assets/images/group_report/nv.png" width="26" height="36" />
            </div>
            <div class="progressbar" v-for="(item, index) in dataList" :key="index">
              <div>
                <span class="dot" :style="{ background: colors[index] }"></span>
                <span class="txt">{{ item.ageSegmentedDesc }}</span>
              </div>
              <div class="bar" v-if="item.manNum == 0 && item.womenNum == 0">
                <div style="padding: 2px 10px; color:#a4a4a4; ">{{ item.manNumRatioStr }}</div>
                <div style="padding: 2px 10px;color: #a4a4a4;">{{ item.womenNumRatioStr }}</div>
              </div>
              <div class="bar" v-else>
                <div :style="{ width: item.manNumRatioStr }" class="barColor1" v-if="item.manNum !== 0">{{ item.manNumRatioStr }}</div>
                <div style="flex:1" class="barColor2" v-if="item.womenNum !== 0">{{ item.womenNumRatioStr }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>
<script>
import PublicEcharts from '@/components/layout/home/widget/publicecharts/Index'
import domtoimage from 'dom-to-image'
export default {
  name: 'TestedPopulation',
  components: { PublicEcharts },
  props: { rid: {}, saveSubmitIndex: {} },
  data() {
    return {
      api: this.$store.state.api,
      ruleForm: {
        frontdescription: ''
      },
      rules: {
        frontdescription: [{ required: true, message: '请填写受检人群分布说明', trigger: 'blur' }]
      },
      publicecharts: 'publicecharts' + this.$msSystem.uuid(),

      form: {
        lowerAgeLimit: 20,
        upperAgeLimit: 50,
        ageInterval: 5
      },
      dataList: [],
      colors: ['#faae33', '#72d2ff', '#6beb8f', '#ffea5c', '#a386d2', '#eb7e65', '#7585a2', '#83d0ef'],
      istempSave: false //是否需要自执行分析
    }
  },
  watch: {
    rid: {
      handler() {
        this.getGroupReport()
      },
      immediate: true
    },
    saveSubmitIndex: {
      handler() {
        this.$refs['ruleForm'].validate(async valid => {
          if (valid) {
            this.$emit('setSubmit', {
              populationQueryParamsBo: this.form,
              groupReportEmpAnaExp: {
                empListDec: this.ruleForm.frontdescription,
                empListPic1: await this.createImage('empListPic1'),
                empListPic2: await this.createImage('empListPic2')
              },
              testedPopulationbl: true
            })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
          }
        })
      }
    }
  },
  mounted() {},
  methods: {
    lowerAgeLimit() {
      // if (this.form.lowerAgeLimit < 20) {
      //   this.form.lowerAgeLimit = 20
      //   this.$msSystem.message('年龄下限范围在20-60', 'error')
      // } else if (this.form.lowerAgeLimit > 60) {
      //   this.form.lowerAgeLimit = 60
      //   this.$msSystem.message('年龄下限范围在20-60', 'error')
      // }
    },
    upperAgeLimit() {
      // this.$nextTick(() => {
      //   if (this.form.upperAgeLimit < 20) {
      //     this.form.upperAgeLimit = 20
      //     this.$msSystem.message('年龄上限范围在20-60', 'error')
      //   } else if (this.form.upperAgeLimit > 60) {
      //     this.form.upperAgeLimit = 60
      //     this.$msSystem.message('年龄上限范围在20-60', 'error')
      //   }
      // })
    },
    getGroupReport() {
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, res => {
        if (res.type === '00') {
          if (res.queryParamsBo && Object.keys(res?.queryParamsBo).length > 0) {
            this.form = res?.queryParamsBo?.populationQueryParamsBo != undefined ? res?.queryParamsBo?.populationQueryParamsBo : this.form
            this.ruleForm.frontdescription = res?.queryParamsBo?.distributionDesc
          } else {
            this.istempSave = true
          }
          this.getPopulationDistribution()
        }
      })
    },
    async createImage(id) {
      const node = document.getElementById(id)
      const fileData = await domtoimage.toPng(node, { bgcolor: '#fff' })
      return new Promise((resolve, reject) => {
        this.$msSystem.postJson(
          this.api + '/npe/uploadPdfOrPicBase64Data-1',
          [
            {
              fileName: '1',
              fileData
            }
          ],
          true,
          true,
          data => {
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            const fileList = data?.filePathList[0]
            resolve(fileList)
          }
        )
      })
    },
    //传值给阳性指征
    valueToYxzz() {
      this.$emit('valueToYxzz', this.form)
    },
    getPopulationDistribution() {
      this.$msSystem.postJson(
        this.api + '/npe/getPopulationDistribution-1',
        { rid: this.rid, ...this.form },
        true,
        true,
        res => {
          if (res.type === '00') {
            this.dataList = res.segmentedData
            this.ruleForm.frontdescription = this.istempSave ? res.distributionDesc : this.ruleForm.frontdescription
            this.initEcharts()
          } else if (res.type === '01') {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        err => {
          console.log(err)
        }
      )
    },
    initEcharts() {
      const data = this.dataList
        .map(item => {
          return { value: item.totalNum, name: item.ageSegmentedDesc }
        })
        .filter(item => item.value !== 0)
      const options = {
        tooltip: {
          trigger: 'item'
        },
        color: this.colors,
        series: [
          {
            name: '',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            emphasis: {
              label: {
                show: true,
                fontSize: 22,
                fontWeight: 'bold'
              }
            },
            label: {
              fontSize: 18
            },
            data
          }
        ]
      }
      this.$refs['publicecharts0'] && this.$refs['publicecharts0'].getOption(options)
      this.$refs[this.publicecharts] && this.$refs[this.publicecharts].getOption(options)
    }
  }
}
</script>
<style lang="less" scoped>
.testedPopulation {
  /deep/ .el-form-item {
    width: 100%;
    margin-bottom: 0;
  }
  /deep/.el-form-item__label {
    color: #202937;
  }
  .content {
    padding: 16px;
    .elform {
      display: flex;
      align-items: center;
      width: 100%;
    }
  }
  /deep/.ms-table thead tr th {
    color: #145d4d !important;
    background: #e7f7f6 !important;
  }
  .legend {
    display: flex;
    justify-content: space-between;
    padding: 0 10px;
    margin-bottom: 20px;
    margin-left: 110px;
  }
  .progressbar {
    display: flex;
    margin-bottom: 26px;
    .dot {
      display: inline-block;
      width: 6px;
      height: 6px;
      margin-right: 8px;
      background: #ff9d06;
      border-radius: 50%;
    }
    .txt {
      display: inline-block;
      width: 70px;
      font-size: 16px;
      font-weight: 400;
      line-height: 22px;
      color: #191919;
    }
    .bar {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: space-between;
      height: 18px;
      margin-left: 15px;
      color: #fff;
      background: #f2f7f9;
      .barColor1 {
        padding: 2px 10px;
        background: #6c82f0;
      }
      .barColor2 {
        display: flex;
        flex-direction: row-reverse;
        padding: 2px 10px;
        background: #f67373;
      }
    }
  }
}
/deep/.ms-table td,
/deep/.ms-table th {
  border: none !important;
}
/deep/.ms-table .cell {
  height: 44px !important;
  line-height: 44px !important;
}
/deep/.ms-table .el-table__body tr td .cell {
  height: 44px !important;
  line-height: 44px !important;
}
/deep/.ms-table .el-table__body tr td {
  border: none !important;
}
/deep/ .el-form-item.is-error .el-textarea__inner {
  border-color: red !important;
}
</style>
