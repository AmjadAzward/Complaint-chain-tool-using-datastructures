import { build } from 'esbuild'
import axios from 'axios'
import assert from 'node:assert/strict'

global.document = {createElement: () => ({style:{}}), body:{prepend(){}}}
global.sessionStorage = {getItem(){return null}, setItem(){}}
const code = await build({entryPoints:['updated-Frontend/src/demo.js'], write:false, format:'cjs'})
new Function('require', code.outputFiles[0].text)(() => axios)
const api = 'http://localhost:8081/Complaint-chain/api/'
await axios.post(api+'auth/login', {email:'citizen@example.com', password:'demo123'})
await axios.post(api+'complaints/submit', {department:'Utilities'})
await axios.post(api+'complaints/tasks/auto-assign')
const path = api+'tasks/complaints-by-authority?email=officer@example.com'
const items = (await axios.get(path)).data
assert.equal(items.length, 1)
await axios.put(api+'complaints/resolve/'+items[0].id)
assert.equal((await axios.get(path)).data.length, 0)
console.log('Demo workflow passed')
