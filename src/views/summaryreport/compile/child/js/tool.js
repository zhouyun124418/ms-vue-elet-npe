import * as echarts from 'echarts'

// 报告分析内容
const reportAnalysisList = () => {
  return [
    { rid: '1', label: '受检人群分析', checked: true, disabled: false },
    { rid: '2', label: '套餐选择统计', checked: true, disabled: false },
    { rid: '3', label: '阳性指征分布', checked: true, disabled: false },
    { rid: '4', label: '历次检查对比', checked: true, disabled: false }
  ]
}

// 套餐统计列表-列选项
const tableHeaderPackageList = () => {
  return [
    { prop: 'progName', label: '套餐名称', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'agreeAmount', label: '协议金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'totalCount', label: '人数', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'bhkitmcombiName', label: '检查项目', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 人员名单汇总-列选项
const tableHeaderPersonList0 = () => {
  return [
    { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'ifRhk', label: '是否复检登记', width: '120', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'sex', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'peDate', label: '体检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'bhkrst', label: '主检体检结果', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'sicknesName', label: '阳性指征', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'advice', label: '健康建议', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'progName', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'bhkitmcombiName', label: '套餐外项目', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 缺检人员名单-列选项
const tableHeaderPersonList1 = () => {
  return [
    { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'ifRhk', label: '是否复检登记', width: '120', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'sex', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'peDate', label: '体检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'progName', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'bhkitmcombiName', label: '缺检项目组合', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 异常名单汇总-列选项
const tableHeaderPersonList2 = () => {
  return [
    { prop: 'sicknesName', label: '阳性指征', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'personName', label: '检出人姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 重大异常名单汇总-列选项
const tableHeaderPersonList3 = () => {
  return [
    { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'sex', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'peDate', label: '体检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'progName', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'bhkitmName', label: '重大异常', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 复查名单汇总-列选项
const tableHeaderPersonList4 = () => {
  return [
    { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'sex', label: '性别', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'age', label: '年龄', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'orgName', label: '部门', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'workNum', label: '工号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'peDate', label: '体检日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'progName', label: '体检套餐', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'bhkitmcombiName', label: '复检项目组合', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
  ]
}

// 套餐统计ehcart初始化
const initEcharts = that => {
  const options = {
    grid: {
      top: '15%',
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    legend: {
      show: true,
      top: 0,
      right: 0,
      itemHeight: 36, // 修改icon图形大小
      itemGap: 24, // 修改间距
      data: [
        {
          name: '男',
          icon: 'image://img/echarts/ic_nan.svg',
          padding: [0, 0, 0, -8] // 修改文字和图标距离
        },
        {
          name: '女',
          icon: 'image://img/echarts/ic_nv.svg',
          padding: [0, 0, 0, -8] // 修改文字和图标距离
        }
      ]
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
      data: that.xData,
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
        interval: 0,
        rotate: 335
      },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      show: true,
      maxNum: that.maxNum,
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
        name: '男',
        data: that.manData,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 40,
        itemStyle: {
          color: '#6c82f0'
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
      },
      {
        name: '女',
        data: that.womanData,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 40,
        itemStyle: {
          color: '#f67373'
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
  that.$refs[that.publicecharts] && that.$refs[that.publicecharts].getOption(options)
}

// 套餐统计ehcart-report初始化
const initEchartsReport = that => {
  const options = {
    grid: {
      top: '18%',
      left: '3%',
      right: '8%',
      bottom: '3%',
      containLabel: true
    },
    legend: {
      show: true,
      top: 0,
      right: 0,
      itemHeight: 36, // 修改icon图形大小
      itemGap: 24, // 修改间距
      data: [
        {
          name: '男',
          icon: 'image://img/echarts/ic_nan.svg',
          padding: [0, 0, 0, -8] // 修改文字和图标距离
        },
        {
          name: '女',
          icon: 'image://img/echarts/ic_nv.svg',
          padding: [0, 0, 0, -8] // 修改文字和图标距离
        }
      ]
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
      data: that.xData,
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
        interval: 0,
        rotate: 335
      },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      show: true,
      maxNum: that.maxNum,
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
        name: '男',
        data: that.manData,
        type: 'bar',
        barWidth: 30,
        barMaxWidth: 30,
        itemStyle: {
          color: '#6c82f0'
        },
        label: {
          // 显示折现顶部的数据
          show: true,
          position: 'top',
          textStyle: {
            color: '#666666',
            fontSize: '22'
          },
          formatter: function(params) {
            return `${params.value}`
          }
        }
      },
      {
        name: '女',
        data: that.womanData,
        type: 'bar',
        barWidth: 30,
        barMaxWidth: 30,
        itemStyle: {
          color: '#f67373'
        },
        label: {
          // 显示折现顶部的数据
          show: true,
          position: 'top',
          textStyle: {
            color: '#666666',
            fontSize: '22'
          },
          formatter: function(params) {
            return `${params.value}`
          }
        }
      }
    ]
  }
  that.$refs[that.publicEchartsReport] && that.$refs[that.publicEchartsReport].getOption(options)
}

// 历次对比图 ehcart初始化
const initCompareEcharts = that => {
  const options = {
    color: ['#FFA602', '#22DCB8', '#1D91FF'],
    grid: {
      top: '15%',
      left: '3%',
      right: '4%',
      bottom: '0%',
      containLabel: true
    },
    legend: {
      show: true,
      top: 0,
      right: 0,
      itemWidth: 8,
      itemHeight: 8, // 修改icon图形大小
      itemGap: 12, // 修改间距
      textStyle: {
        fontSize: 14,
        lineHeight: 14,
        color: '#191919'
      },
      data: that.yearList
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
        return `${that.yearList[params.seriesIndex]}-${params.name}： ${params.value * 100}%`
      }
    },
    xAxis: {
      data: that.xData,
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
        margin: 15,
        textStyle: {
          fontSize: '14',
          lineHeight: 18,
          color: 'rgba(102, 102, 102, 0.97)'
        },
        width: 120,
        overflow: 'breakAll',
        interval: 0,
        rotate: '50'
      },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      show: true,
      splitNumber: 5,
      max: 1,
      min: 0,
      interval: 0.2,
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
        interval: 0,
        formatter: function(params) {
          return `${params * 100}%`
        },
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
        name: that.yearList[0],
        data: that.sourceDataList1,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#1D91FF'
              },
              { offset: 1, color: '#80B4F0' }
            ])
          }
        }
        // label: {
        //   // 显示折现顶部的数据
        //   show: true,
        //   position: 'top',
        //   textStyle: {
        //     color: '#666666',
        //     fontSize: '14'
        //   },
        //   formatter: function(params) {
        //     return `${params.value * 100}%`
        //   }
        // }
      },
      {
        name: that.yearList[1],
        data: that.sourceDataList2,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#22DCB8'
              },
              { offset: 1, color: '#5DE9CF' }
            ])
          }
        }
      },
      {
        name: that.yearList[2],
        data: that.sourceDataList3,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#FFA602'
              },
              { offset: 1, color: '#FFDA00' }
            ])
          }
        }
      }
    ]
  }
  that.$refs[that.publiceComparEcharts] && that.$refs[that.publiceComparEcharts].getOption(options)
}

// 历次对比 ehcart-report初始化
const initCompareEchartsReport = that => {
  const options = {
    color: ['#FFA602', '#22DCB8', '#1D91FF'],
    grid: {
      top: '15%',
      left: '3%',
      right: '4%',
      bottom: '0%',
      containLabel: true
    },
    legend: {
      show: true,
      top: 0,
      right: 0,
      itemWidth: 8,
      itemHeight: 8, // 修改icon图形大小
      itemGap: 12, // 修改间距
      textStyle: {
        fontSize: 14,
        lineHeight: 14,
        color: '#191919'
      },
      data: that.yearList
    },
    xAxis: {
      data: that.xData,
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
        margin: 15,
        textStyle: {
          fontSize: '22',
          lineHeight: 26,
          color: 'rgba(102, 102, 102, 0.97)'
        },
        width: 160,
        overflow: 'breakAll',
        interval: 0,
        rotate: '50'
      },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      show: true,
      splitNumber: 5,
      max: 1,
      min: 0,
      interval: 0.2,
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
        interval: 0,
        formatter: function(params) {
          return `${params * 100}%`
        },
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
        name: that.yearList[0],
        data: that.sourceDataList1,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#1D91FF'
              },
              { offset: 1, color: '#80B4F0' }
            ])
          }
        }
      },
      {
        name: that.yearList[1],
        data: that.sourceDataList2,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#22DCB8'
              },
              { offset: 1, color: '#5DE9CF' }
            ])
          }
        }
      },
      {
        name: that.yearList[2],
        data: that.sourceDataList3,
        type: 'bar',
        barWidth: '20%',
        barMaxWidth: 16,
        itemStyle: {
          normal: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#FFA602'
              },
              { offset: 1, color: '#FFDA00' }
            ])
          }
        }
      }
    ]
  }
  that.$refs[that.publicCompareEchartsReport] && that.$refs[that.publicCompareEchartsReport].getOption(options)
}

// 团体报告提交获取pdf文件
const getGroupReportPdf = async (that, { RptDataRefs, rptDatas, report }) => {
  await that.$nextTick()
  that.$refs[that.msFastreport] && that.$refs[that.msFastreport].rpt31(report?.reportCode, '', that.file + report?.reportFilePath, report?.versionNumber, rptDatas, RptDataRefs)
}

// 团体报告上传到服务器
const uploadPdfFile = (that, uploadUrl) => {
  if (!uploadUrl) return
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(
    that.api + '/npe/saveGroupReportPath-1',
    { rid: that.rid, reportPath: uploadUrl },
    true,
    true,
    res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return that.$msSystem.message(res.mess, 'error')
    },
    err => {
      that.$store.commit('ROUTER_LOADING', false)
      that.$msSystem.message('网络连接失败', 'error')
    }
  )
}

export default { reportAnalysisList, tableHeaderPackageList, tableHeaderPersonList0, tableHeaderPersonList1, tableHeaderPersonList2, tableHeaderPersonList3, tableHeaderPersonList4, initEcharts, initEchartsReport, initCompareEcharts, initCompareEchartsReport, getGroupReportPdf, uploadPdfFile }
