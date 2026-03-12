<template>
  <div class="usb-index"></div>
</template>
<script>
import axios from 'axios'
import bus from '@/views/dept_exam/electro_audiometer/js/tool.js'

export default {
  name: 'ApiIndex',
  props: {},
  data() {
    return {
      session: [],
      api: this.$store.state.api
    }
  },
  mounted() {
    //发送病人
    this.setPatient()
    bus.$on('sendInstruction', this.receiveInstruct)
  },
  methods: {
    receiveInstruct(data) {
      if (data.type == 1) {
        this.getSession()
      } else {
        this.deleteSession()
      }
    },
    //获取xml数据
    getXml() {
      this.getSession()
    },
    deleteSession() {
      if (!this.session[0]?.Index) return
      axios({
        method: 'DELETE',
        url: 'http://localhost:47294/sessions/' + this.session[0].Index,
        headers: {
          Authorization: 'ApiKey Public'
        }
      }).then(res => {})
    },
    getSession() {
      axios({
        method: 'GET',
        url: 'http://localhost:47294/sessions',
        headers: {
          Authorization: 'ApiKey Public'
        }
      })
        .then(res => {
          if (res.data.length == 0) {
            bus.$emit('receiveDctResult', { xmlData: '' })
            return
          }
          this.session = res.data
          this.getOneSession(this.session[0].Index)
        })
        .catch(res => {
          bus.$emit('receiveDctResult', { errorMessage: '设备未连接' })
        })
    },
    getOneSession(Index) {
      axios({
        method: 'GET',
        url: 'http://localhost:47294/sessions/' + Index + '/tests',
        headers: {
          Authorization: 'ApiKey Public'
        }
      }).then(res => {
        bus.$emit('receiveDctResult', { xmlData: res.data[0].Data })
      })
    },
    addHook() {
      axios({
        method: 'POST',
        url: 'http://localhost:47294/hooks?portNumber=9999',
        headers: { Authorization: 'ApiKey Public' }
      }).then(res => {
        const eventSource = new EventSource('http://localhost:9092')
        eventSource.addEventListener('message', function(event) {})
      })
    },
    pingHook() {
      axios({
        method: 'POST',
        url: 'http://localhost:47294/hooks/ping',
        headers: { Authorization: 'ApiKey Public' }
      }).then(res => {})
    },
    getApplications() {
      axios({
        method: 'GET',
        url: 'http://localhost:47294/applications',
        headers: { Authorization: 'ApiKey Public' }
      }).then(res => {})
    },
    setPatient() {
      axios({
        method: 'POST',
        url: 'http://localhost:47294/patient',
        headers: {
          Authorization: 'ApiKey Public'
        },
        data: {
          Guid: 'fab204ee-4f52-4d9c-beff-c452e8a3f392',
          PatientId: '12',
          FirstName: '测试用户',
          LastName: '',
          BirthDate: '2023-12-18T02:39:42.221Z',
          Sessions: null
        }
      })
        .then(res => {
          //成功
          this.$emit('setCallback', 1)
        })
        .catch(() => {
          //失败
          this.$emit('setCallback', 0)
        })
    },
    getInstruments() {
      axios({
        method: 'GET',
        url: 'http://localhost:47294/instruments',
        headers: { Authorization: 'ApiKey Public' }
      }).then(res => {})
    }
  },
  beforeDestroy() {
    bus.$off('sendInstruction', this.receiveInstruct)
  }
}
</script>
