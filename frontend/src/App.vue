<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
import { io } from 'socket.io-client'

export default {
  name: 'App',
  data() {
    return {
      isConnected: false,
      socket: null
    }
  },
  mounted() {
    this.initSocket()
  },
  methods: {
    initSocket() {
      this.socket = io('http://localhost:3000')
      
      this.socket.on('connect', () => {
        this.isConnected = true
        console.log('Socket connected')
      })
      
      this.socket.on('disconnect', () => {
        this.isConnected = false
        console.log('Socket disconnected')
      })
    }
  },
  provide() {
    return {
      socket: this.socket
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
  background-color: #f8fafc;
  color: #1e293b;
  line-height: 1.5;
}

#app {
  min-height: 100vh;
}
</style>
