import assert from 'node:assert/strict'
import {selectProgressStorage} from '../src/crazygames.ts'

function storage(values={}){
 const entries=new Map(Object.entries(values))
 return {
  get length(){return entries.size},
  key:i=>[...entries.keys()][i]??null,
  getItem:key=>entries.get(key)??null,
  setItem:(key,value)=>entries.set(key,value)
 }
}

const local=storage({'runner-id':'guest','runner-coins':'21','runner-owned2':'1','runner-coins-test-v1':'100000',other:'1'})
const cloud=storage()
assert.equal(selectProgressStorage(local,cloud),cloud)
assert.equal(cloud.getItem('runner-coins'),'21')
assert.equal(cloud.getItem('runner-owned2'),'1')
assert.equal(cloud.getItem('runner-coins-test-v1'),null)
assert.equal(cloud.getItem('other'),null)
assert.equal(selectProgressStorage(local,storage()).getItem('runner-id'),null)
const existing=storage({'runner-id':'account','runner-coins':'50'})
assert.equal(selectProgressStorage(storage({'runner-id':'guest','runner-coins':'21'}),existing).getItem('runner-coins'),'50')
assert.equal(selectProgressStorage(local,{getItem(){throw Error('disabled')}}),local)
