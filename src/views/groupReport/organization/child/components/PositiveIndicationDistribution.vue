<template>
  <div class="components-positive-indication-distribution">
    <el-form style="padding: 0 !important;" ref="msForm" :model="msForm" :rules="rules" label-position="right" label-width="100px">
      <div class="components-positive-indication-distribution-content">
        <el-form-item label-width="80px" label="阳性指征:" style=" width: 100% !important;margin-bottom: 0;">
          <el-checkbox-group v-model="msForm.allSelect" class="ms-el-checkbox-group">
            <el-checkbox class="ms-checkbox" label="1" border @click.native.prevent="clickEventAll('1')">全部</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2" border @click.native.prevent="clickEventAll('2')">检出率前10位</el-checkbox>
            <el-checkbox class="ms-checkbox specical-checkbox" label="3" border @click.native.prevent="clickEventAll('3')">
              自选指征统计
              <el-button class="ms-button ms-button-operation-32 specical-btn" @click.stop="chooseAllDistribution" :disabled="msForm.allSelect[0] != '3'">
                选择
              </el-button>
            </el-checkbox>
          </el-checkbox-group>
          <!-- <el-checkbox class="ms-checkbox" v-model="isSex" style="margin-left: 30px;">按性别分析</el-checkbox> -->
          <el-button
            class="ms-button ms-button-primary-28"
            type="primary"
            style="margin-left: 30px;"
            @click="
              () => {
                this.istempSave = true
                this.getTableData()
              }
            "
          >
            分析
          </el-button>
        </el-form-item>
        <!-- <el-form-item label-width="70px" label="男性:" style="width: 100% !important; " v-if="isSex">
          <el-checkbox-group v-model="msForm.manSelect" class="ms-el-checkbox-group">
            <el-checkbox class="ms-checkbox" label="1" border @click.native.prevent="clickEventMan('1')">全部</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2" border @click.native.prevent="clickEventMan('2')">检出率前10位</el-checkbox>
            <el-checkbox class="ms-checkbox specical-checkbox" label="3" border @click.native.prevent="clickEventMan('3')">
              自选指征统计
              <el-button class="ms-button ms-button-operation-32 specical-btn" @click.stop="chooseManDistribution" :disabled="msForm.manSelect[0] != '3'">
                选择
              </el-button>
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label-width="70px" label="女性:" style="width: 100% !important; " v-if="isSex">
          <el-checkbox-group v-model="msForm.womanSelect" class="ms-el-checkbox-group">
            <el-checkbox class="ms-checkbox" label="1" border @click.native.prevent="clickEventWoman('1')">全部</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2" border @click.native.prevent="clickEventWoman('2')">检出率前10位</el-checkbox>
            <el-checkbox class="ms-checkbox specical-checkbox" label="3" border @click.native.prevent="clickEventWoman('3')">
              自选指征统计
              <el-button class="ms-button ms-button-operation-32 specical-btn" @click.stop="chooseWomanDistribution" :disabled="msForm.womanSelect[0] != '3'">
                选择
              </el-button>
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item> -->
      </div>
      <ms-subtitle title="阳性指征分布说明"></ms-subtitle>
      <div class="components-positive-indication-distribution-content">
        <el-form-item label-width="0" label="" style="width: 100% !important;margin-bottom: 0 !important;" prop="sicknesDesc">
          <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="msForm.sicknesDesc" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
        </el-form-item>
      </div>
      <ms-subtitle title="阳性指征分布表"></ms-subtitle>
      <div class="components-positive-indication-distribution-content">
        <el-table class="ms-table ms-table2" style="width: 100%;" border row-key="rid" :data="allData1" stripe>
          <template slot="empty">
            <empty-index style="margin: 30px auto 30px -70px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="a" label="排名" header-align="center" align="center" width="80">
            <template slot-scope="scope">
              <span style=" font-weight: 700;color: #F46666;" v-if="scope.$index == 0">{{ scope.$index + 1 }}</span>
              <span style=" font-weight: 700;color: #FF9D00;" v-if="scope.$index == 1 || scope.$index == 2">{{ scope.$index + 1 }}</span>
              <span style=" font-weight: 700;color: #5E76EF;" v-if="scope.$index > 2">{{ scope.$index + 1 }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="sicknesName" label="阳性指征" header-align="left" align="left">
            <template slot-scope="scope">
              <div style="width:100%;height: 100%;">
                <div class="colunm-value-special">
                  <div>{{ scope.row.sicknesName }}</div>
                  <div class="serious" v-if="scope.row.seveLevel == '1'">严重</div>
                  <img src="@/assets/images/group_report/ic_male.png" class="people" v-if="scope.row.sicknesSex == '10010001'" />
                  <img src="@/assets/images/group_report/ic_female.png" class="people" v-if="scope.row.sicknesSex == '10010002'" />
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="ratioStr" label="检出率" header-align="center" align="center"></el-table-column>
          <el-table-column prop="count" label="检出人数" header-align="center" align="center"></el-table-column>
        </el-table>
      </div>
      <ms-subtitle title="阳性指征分析"></ms-subtitle>
      <div style="position: relative;">
        <div v-for="(item, index) in allData2" :key="index">
          <div class="second-title">{{ item.sicknesName }}</div>
          <div class="third-title">医学解释</div>
          <div class="components-positive-indication-distribution-content">
            <el-form-item label-width="0" label="" style="width: 100% !important;margin-bottom: 0 !important;">
              <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="item.medint" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
            </el-form-item>
          </div>

          <div class="third-title">健康建议</div>
          <div class="components-positive-indication-distribution-content">
            <el-form-item label-width="0" label="" style="width: 100% !important;margin-bottom: 0 !important;">
              <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="item.healthAdvice" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
            </el-form-item>
          </div>
          <!-- <el-row style="display: flex;align-items: center;padding: 30px ;">
            <el-col :span="12">
              <div class="chart-title">性别分布</div>
            </el-col>
            <el-col :span="12">
              <div class="chart-title">年龄段分布</div>
            </el-col>
          </el-row>
          <el-row style="display: flex;align-items: center;padding: 30px ;">
            <el-col :span="12" style="height: 330px;">
              <PublicEcharts :ref="'PositiveIndicationDistributionCharts' + index" :id="'PositiveIndicationDistributionCharts' + index"></PublicEcharts>
            </el-col>
            <el-col :span="12" style="height: 400px;">
              <PublicEcharts :ref="'PositiveIndicationDistributionCharts2' + index" :id="'PositiveIndicationDistributionCharts2' + index"></PublicEcharts>
            </el-col>
          </el-row> -->
        </div>
        <!-- <div style="position: absolute;top:-9999999px;left: -999999999px">
          <div v-for="(item, index) in allData2" :key="index">
            <div style="width: 640px;height: 400px;">
              <PublicEcharts :ref="'PositiveIndicationDistributionCharts-1' + index" :id="'PositiveIndicationDistributionCharts-1' + index"></PublicEcharts>
            </div>
            <div style="width: 800px;height: 400px;">
              <PublicEcharts :ref="'PositiveIndicationDistributionCharts2-2' + index" :id="'PositiveIndicationDistributionCharts2-2' + index"></PublicEcharts>
            </div>
          </div>
        </div> -->
      </div>
    </el-form>
    <SelfIndications :selfvisible="selfAllVisible" @handleClose="selfAllVisible = false" :rid="rid" @eventConfirm="getAllSicknesCode"></SelfIndications>
  </div>
</template>

<script>
import Tool from '../js/tool.js'
import SelfIndications from './SelfIndications.vue'
import domtoimage from 'dom-to-image'
import PublicEcharts from '@/components/layout/home/widget/publicecharts/Index'

export default {
  name: 'PositiveIndicationDistribution',
  components: { SelfIndications, PublicEcharts },
  props: { rid: {}, saveSubmitIndex: {} },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      publicecharts: 'publicecharts' + this.$msSystem.uuid(),
      publicecharts2: 'publicecharts2' + this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderProgList: Tool.tableHeaderPackageList(),
      tableHeader: [],
      allData1: [], //分布表数据
      allData2: [], //分布图数据
      option: {},
      isSex: true,
      msForm: {
        allSelect: ['2'],
        lowerAgeLimit: 20,
        upperAgeLimit: 50,
        ageInterval: 5,
        sicknesList: [],
        sicknesDesc: ''
      },
      rules: {
        sicknesDesc: [{ required: true, message: '请填写阳性指征分布说明', trigger: 'blur' }]
      },
      selfAllVisible: false,
      istempSave: false, //是否需要自执行分析
      editTempAllData2: []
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
        this.$refs['msForm'].validate(async valid => {
          if (valid) {
            this.$emit('setSubmit', {
              ...(await this.dealParams()),
              positiveIndicationDistributionbl: true
            })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
          }
        })
      }
    }
  },
  created() {},
  async mounted() {},
  methods: {
    getGroupReport() {
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, res => {
        if (res.type === '00') {
          if (res.queryParamsBo && Object.keys(res?.queryParamsBo).length > 0) {
            this.msForm.sicknesDesc = res?.queryParamsBo?.sicknesDesc
            this.isSex = res?.queryParamsBo?.sicknesQueryParamsBo.sicknesSexFilter
            this.editTempAllData2 = res?.queryParamsBo?.sicknesQueryParamsBo.sicknesDetailList || []
            //总
            if (res?.queryParamsBo?.sicknesQueryParamsBo.sicknesTop10 == true) {
              this.msForm.allSelect = ['2']
            } else {
              if (res?.queryParamsBo?.sicknesQueryParamsBo?.sicknesList && res?.queryParamsBo?.sicknesQueryParamsBo?.sicknesList.length > 0) {
                this.msForm.allSelect = ['3']
                this.msForm.sicknesList = res.queryParamsBo.sicknesQueryParamsBo.sicknesList
              } else {
                this.msForm.allSelect = ['1']
              }
            }
            this.msForm.lowerAgeLimit = res.queryParamsBo.populationQueryParamsBo.lowerAgeLimit
            this.msForm.upperAgeLimit = res.queryParamsBo.populationQueryParamsBo.upperAgeLimit
            this.msForm.ageInterval = res.queryParamsBo.populationQueryParamsBo.ageInterval
          } else {
            this.istempSave = true
          }
          this.getTableData()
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
    async dealParams() {
      const data = {
        lowerAgeLimit: this.msForm.lowerAgeLimit,
        upperAgeLimit: this.msForm.upperAgeLimit,
        ageInterval: this.msForm.ageInterval,
        sicknesDesc: this.msForm.sicknesDesc
      }
      const sicknesDetailList = []
      for (let i = 0; i < this.allData2.length; i++) {
        sicknesDetailList.push({
          sicknesName: this.allData2[i].sicknesName,
          healthAdvice: this.allData2[i].healthAdvice,
          medint: this.allData2[i].medint
          // sexStaPic: await this.createImage('PositiveIndicationDistributionCharts-1' + i),
          // ageStaPic: await this.createImage('PositiveIndicationDistributionCharts2-2' + i)
        })
      }

      data.sicknesDetailList = sicknesDetailList
      if (this.msForm.allSelect[0] == 2) {
        data.sicknesTop10 = true
      }

      //自选所有时参数赋值
      if (this.msForm.allSelect[0] == 3) {
        data.sicknesList = this.msForm.sicknesList
      }
      const groupReportSicknesAnaExpList = [
        {
          anaType: '1',
          sicknesDesc: this.msForm.sicknesDesc,
          sicknesDetailList: sicknesDetailList
        }
      ]

      return {
        sicknesQueryParamsBo: data,
        groupReportSicknesAnaExpList
      }
    },
    setMsFormData(data) {
      this.msForm.lowerAgeLimit = data.lowerAgeLimit
      this.msForm.upperAgeLimit = data.upperAgeLimit
      this.msForm.ageInterval = data.ageInterval
    },
    clickEventAll(value) {
      this.msForm.allSelect = [value]
    },

    getAllSicknesCode(list) {
      this.msForm.sicknesList = list
    },

    //所有人阳性指针
    chooseAllDistribution() {
      this.selfAllVisible = true
    },

    getTableData() {
      const data = {
        rid: this.rid,
        lowerAgeLimit: this.msForm.lowerAgeLimit,
        upperAgeLimit: this.msForm.upperAgeLimit,
        ageInterval: this.msForm.ageInterval
      }
      if (this.msForm.allSelect[0] == 2) {
        data.sicknesTop10 = true
      }

      //自选所有时参数赋值
      if (this.msForm.allSelect[0] == 3) {
        data.sicknesList = this.msForm.sicknesList
      }

      this.$msSystem.postJson(
        this.api + '/npe/getSicknesStatistics-1',
        data,
        true,
        true,
        res => {
          if (res.type == '00') {
            this.allData1 = res.allSicknesDataTable || []
            this.tableHeader = res.ageSegmentedData
            this.allData2 = res.allSicknesDataGraph || []
            this.msForm.sicknesDesc = this.istempSave ? res.sicknesDesc : this.msForm.sicknesDesc
            if (!this.istempSave) {
              for (let i = 0; i < this.allData2.length; i++) {
                for (let j = 0; j < this.editTempAllData2.length; j++) {
                  if (this.allData2[i].sicknesName == this.editTempAllData2[j].sicknesName) {
                    this.allData2[i].medint = this.editTempAllData2[j].medint
                    this.allData2[i].healthAdvice = this.editTempAllData2[j].healthAdvice
                  }
                }
              }
            }
            // this.$nextTick(() => {
            //   this.allData2.forEach((item, index) => {
            //     this.initEcharts('PositiveIndicationDistributionCharts' + index, item.manCount, item.womenCount)
            //     this.initEcharts2('PositiveIndicationDistributionCharts2' + index, item.ageList)
            //     this.initEchartsPrint('PositiveIndicationDistributionCharts-1' + index, item.manCount, item.womenCount)
            //     this.initEcharts2Print('PositiveIndicationDistributionCharts2-2' + index, item.ageList)
            //   })
            // })
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        err => {
          this.$msSystem.message(`网络连接失败`, 'error')
        }
      )
    },

    //性别分布图表
    initEcharts(id, manNum, womenNum) {
      const options = {
        tooltip: {
          trigger: 'item'
        },
        // color: ['#f67373','#73A0FA'],
        series: [
          {
            name: '',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            emphasis: {
              label: {
                show: true,
                fontSize: 20,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              length: 30 // 设置标签线的长度
            },
            data: [
              {
                value: manNum,
                name: '男性',
                itemStyle: { color: '#73A0FA' },
                label: {
                  formatter: params => {
                    //●
                    return '{icon|}{value|' + params.percent + '%}'
                  },
                  rich: {
                    icon: {
                      with: 100,
                      height: 40,
                      align: 'left',
                      margin: [0, 5, 0, 20],
                      backgroundColor: {
                        image: require('../../../../../assets/images/group_report/ic_nan.svg')
                      }
                    },

                    value: {
                      padding: [0, 0, 0, 15],
                      fontSize: 16
                    }
                  }
                }
              },
              {
                value: womenNum,
                name: '女性',
                itemStyle: { color: '#F67373' },
                label: {
                  formatter: params => {
                    //●
                    return '{icon|}{value|' + params.percent + '%}'
                  },
                  rich: {
                    icon: {
                      with: 100,
                      height: 40,
                      align: 'left',
                      margin: [0, 5, 0, 20],
                      backgroundColor: {
                        image: require('../../../../../assets/images/group_report/ic_nv.svg')
                      }
                    },

                    value: {
                      padding: [0, 0, 0, 15],
                      fontSize: 16
                    }
                  }
                }
              }
            ]
          }
        ]
      }
      this.$refs[id] && this.$refs[id][0].getOption(options)
    },

    //年龄段分布图表
    initEcharts2(id, list) {
      const data = list.map(item => {
        return {
          value: item.totalNum,
          name: item.ageSegmentedDesc
        }
      })
      const options = {
        grid: {
          top: '15%',
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        legend: {
          show: false
        },
        tooltip: {
          show: true,
          trigger: 'item',
          axisPointer: {
            type: 'shadow',
            textStyle: {
              color: '#fff'
            }
          },
          padding: 5,
          formatter: function(params) {
            return `${params.seriesName}： ${params.value}`
          }
        },
        xAxis: {
          data: this.tableHeader,
          position: 'bottom', // x轴的位置
          offset: 5, // x轴相对于默认位置的偏移
          type: 'category', // 轴类型， 默认为 'category'
          axisTick: {
            show: false
          },
          axisLine: {
            show: true,
            lineStyle: { color: '#e1e5f4', width: 1 }
          },
          axisLabel: {
            margin: 5,
            formatter: function(data) {
              let valueTxt = ''
              if (data.length > 6) {
                valueTxt = data.substring(0, 7) + '...'
              } else {
                valueTxt = data
              }
              return valueTxt
            },

            textStyle: {
              fontSize: '14',
              color: 'rgba(102, 102, 102, 0.97)'
            },
            interval: 0
            // rotate: 335
          },
          splitLine: { show: false }
        },
        yAxis: {
          type: 'value',
          show: true,
          splitNumber: 5,
          interval: 'auto',
          axisTick: {
            show: false
          },
          axisLine: {
            show: true,
            lineStyle: {
              type: 'solid',
              color: '#e1e5f4',
              width: '1' //坐标线的宽度
            }
          },
          axisLabel: {
            margin: 12,
            formatter: '{value}',
            textStyle: { color: 'rgba(55,55,55,0.97)', fontSize: 14 }
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#e1e5f4',
              width: 1,
              type: 'dashed' //dotted：虚线 solid:实线
            }
          }
        },
        series: [
          {
            name: '总人数',
            data,
            type: 'bar',
            barWidth: '20%',
            barMaxWidth: 40,
            itemStyle: {
              color: '#fbaa29'
            },
            label: {
              // 显示折现顶部的数据
              show: true,
              position: 'top',
              textStyle: {
                color: '#666666',
                fontSize: '14'
              },
              formatter: function(params) {
                return `${params.value}`
              }
            }
          }
        ]
      }
      this.$refs[id] && this.$refs[id][0].getOption(options)
    },

    //性别分布图表-打印
    initEchartsPrint(id, manNum, womenNum) {
      const options = {
        tooltip: {
          trigger: 'item'
        },
        // color: ['#f67373','#73A0FA'],
        series: [
          {
            name: '',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            emphasis: {
              label: {
                show: true,
                fontSize: 20,
                fontWeight: 'bold'
              }
            },
            labelLine: {
              length: 30 // 设置标签线的长度
            },
            data: [
              {
                value: manNum,
                name: '男性',
                itemStyle: { color: '#73A0FA' },
                label: {
                  formatter: params => {
                    //●
                    return '{icon|}{value|' + params.percent + '%}'
                  },
                  rich: {
                    icon: {
                      with: 100,
                      height: 40,
                      align: 'left',
                      margin: [0, 5, 0, 20],
                      backgroundColor: {
                        image: require('../../../../../assets/images/group_report/ic_nan.svg')
                      }
                    },

                    value: {
                      padding: [0, 0, 0, 15],
                      fontSize: 22
                    }
                  }
                }
              },
              {
                value: womenNum,
                name: '女性',
                itemStyle: { color: '#F67373' },
                label: {
                  formatter: params => {
                    //●
                    return '{icon|}{value|' + params.percent + '%}'
                  },
                  rich: {
                    icon: {
                      with: 100,
                      height: 40,
                      align: 'left',
                      margin: [0, 5, 0, 20],
                      backgroundColor: {
                        image: require('../../../../../assets/images/group_report/ic_nv.svg')
                      }
                    },

                    value: {
                      padding: [0, 0, 0, 15],
                      fontSize: 22
                    }
                  }
                }
              }
            ]
          }
        ]
      }
      this.$refs[id] && this.$refs[id][0].getOption(options)
    },

    //年龄段分布图表-打印
    initEcharts2Print(id, list) {
      const data = list.map(item => {
        return {
          value: item.totalNum,
          name: item.ageSegmentedDesc
        }
      })
      const options = {
        grid: {
          top: '10%',
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        legend: {
          show: false
        },
        tooltip: {
          show: true,
          trigger: 'item',
          axisPointer: {
            type: 'shadow',
            textStyle: {
              color: '#fff'
            }
          },
          padding: 5,
          formatter: function(params) {
            return `${params.seriesName}： ${params.value}`
          }
        },
        xAxis: {
          data: this.tableHeader,
          position: 'bottom', // x轴的位置
          offset: 5, // x轴相对于默认位置的偏移
          type: 'category', // 轴类型， 默认为 'category'
          axisTick: {
            show: false
          },
          axisLine: {
            show: true,
            lineStyle: { color: '#e1e5f4', width: 1 }
          },
          axisLabel: {
            margin: 5,
            formatter: function(data) {
              let valueTxt = ''
              if (data.length > 6) {
                valueTxt = data.substring(0, 7) + '...'
              } else {
                valueTxt = data
              }
              return valueTxt
            },

            textStyle: {
              fontSize: '22',
              color: 'rgba(102, 102, 102, 0.97)'
            },
            interval: 0
            // rotate: 335
          },
          splitLine: { show: false }
        },
        yAxis: {
          type: 'value',
          show: true,
          splitNumber: 5,
          interval: 'auto',
          axisTick: {
            show: false
          },
          axisLine: {
            show: true,
            lineStyle: {
              type: 'solid',
              color: '#e1e5f4',
              width: '1' //坐标线的宽度
            }
          },
          axisLabel: {
            margin: 12,
            formatter: '{value}',
            textStyle: { color: 'rgba(55,55,55,0.97)', fontSize: 22 }
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#e1e5f4',
              width: 1,
              type: 'dashed' //dotted：虚线 solid:实线
            }
          }
        },
        series: [
          {
            name: '总人数',
            data,
            type: 'bar',
            barWidth: '20%',
            barMaxWidth: 40,
            itemStyle: {
              color: '#fbaa29'
            },
            label: {
              // 显示折现顶部的数据
              show: true,
              position: 'top',
              textStyle: {
                color: '#666666',
                fontSize: '22 '
              },
              formatter: function(params) {
                return `${params.value}`
              }
            }
          }
        ]
      }
      this.$refs[id] && this.$refs[id][0].getOption(options)
    }
  },
  destroy() {}
}
</script>

<style lang="less" scoped>
.components-positive-indication-distribution {
  background: #fff;
  &-content {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 100%;
    padding: 20px;
  }
  /deep/.ms-table2 thead tr th {
    color: #145d4d !important;
    background: #e7f7f6 !important;
  }
  /deep/.ms-table2 td,
  /deep/.ms-table2 th {
    border: none !important;
  }
  /deep/.ms-table2 .cell {
    width: 100%;
    min-height: 44px !important;
    line-height: 44px !important;
  }
  /deep/.ms-table2 tbody tr td:nth-child(2) .cell {
    display: flex;
    align-items: center;
  }
  /deep/.ms-table2 .el-table__body tr.el-table__row--striped td {
    background-color: #f9fafa !important;
  }
  /deep/.ms-checkbox.is-bordered .el-checkbox__input > .el-checkbox__inner {
    border-color: #2683eb !important;
  }
  /deep/.ms-checkbox.is-bordered .el-checkbox__input.is-checked > .el-checkbox__inner {
    background-color: #2683eb !important;
  }
  /deep/ .el-form-item__content {
    display: flex !important;
    align-items: center;
  }
  .specical-checkbox {
    padding-right: 0 !important;
  }
  .specical-btn {
    height: 25px !important;
    margin-left: 5px;
    line-height: 26px !important;
    border: none !important;
    border-left: 1px solid #c6cfde !important;
    border-radius: 0 4px 4px 0 !important;
  }
  .specical-btn:hover {
    background: none !important;
  }
  .colunm-value-special {
    display: flex;
    align-items: center;
    height: 100%;
    & > div:first-child {
      max-width: calc(100% - 60px);
      line-height: 22px;
    }
    .serious {
      width: 32px;
      height: 18px;
      margin-left: 15px;
      line-height: 18px;
      color: #e75d55;
      text-align: center;
      background: #fce8e8;
      border: 1px dashed #fad7d7;
      border-radius: 2px;
    }
    .people {
      display: block;
      width: 10px;
      height: 16px;
      margin-left: 15px;
    }
  }
  .colunm-value-bg {
    width: 100%;
    height: 100%;
    margin-bottom: 1px;
    background: #e8f6ff;
  }
  .table-tip {
    display: flex;
    align-items: center;
    margin: 10px 0 0;
    img {
      width: 18px;
      height: 19px;
    }
    .tip-words {
      margin-left: 10px;
      font-size: 14px;
      color: #5c5c5c;
    }
  }
  .second-title {
    padding-left: 14px;
    margin: 20px 0 20px 24px;
    font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans SC-Medium';
    font-size: 16px;
    font-weight: 500;
    color: #2683eb;
    text-align: left;
    background: url('../../../../../assets/images/group_report/second_title_bg.png') no-repeat left center;
    background-size: 6px 9px;
  }
  .third-title {
    padding-left: 40px;
    font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans SC-Medium';
    font-size: 14px;
    font-weight: 500;
    line-height: 14px;
    color: #333e4f;
  }
  .chart-title {
    margin-top: 20px;
    font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans SC-Medium';
    font-size: 14px;
    font-weight: 500;
    color: #333e4f;
  }
}
/deep/ .el-form-item.is-error .el-textarea__inner {
  border-color: red !important;
}
</style>
<style lang="less"></style>
