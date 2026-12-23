import request from '@/utils/request'

// 查询铁矿石消费列表
export function listProduction(query) {
  return request({
    url: '/bgzy/production/list',
    method: 'get',
    params: query
  })
}

// 查询铁矿石消费详细
export function getProduction(PropertyID) {
  return request({
    url: '/bgzy/production/' + PropertyID,
    method: 'get'
  })
}

// 新增铁矿石消费
export function addProduction(data) {
  return request({
    url: '/bgzy/production',
    method: 'post',
    data: data
  })
}

// 修改铁矿石消费
export function updateProduction(data) {
  return request({
    url: '/bgzy/production',
    method: 'put',
    data: data
  })
}

// 删除铁矿石消费
export function delProduction(PropertyID) {
  return request({
    url: '/bgzy/production/' + PropertyID,
    method: 'delete'
  })
}
