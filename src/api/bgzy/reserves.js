import request from '@/utils/request'

// 查询原始数据-铁矿石储量列表
export function listReserves(query) {
  return request({
    url: '/bgzy/reserves/list',
    method: 'get',
    params: query
  })
}

// 查询原始数据-铁矿石储量详细
export function getReserves(PropertyID) {
  return request({
    url: '/bgzy/reserves/' + PropertyID,
    method: 'get'
  })
}

// 新增原始数据-铁矿石储量
export function addReserves(data) {
  return request({
    url: '/bgzy/reserves',
    method: 'post',
    data: data
  })
}

// 修改原始数据-铁矿石储量
export function updateReserves(data) {
  return request({
    url: '/bgzy/reserves',
    method: 'put',
    data: data
  })
}

// 删除原始数据-铁矿石储量
export function delReserves(PropertyID) {
  return request({
    url: '/bgzy/reserves/' + PropertyID,
    method: 'delete'
  })
}
