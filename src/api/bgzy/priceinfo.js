import request from '@/utils/request'

// 查询港口品种供货价格信息列表
export function listPriceinfo(query) {
  return request({
    url: '/bgzy/priceinfo/list',
    method: 'get',
    params: query
  })
}

// 查询港口品种供货价格信息详细
export function getPriceinfo(id) {
  return request({
    url: '/bgzy/priceinfo/' + id,
    method: 'get'
  })
}

// 新增港口品种供货价格信息
export function addPriceinfo(data) {
  return request({
    url: '/bgzy/priceinfo',
    method: 'post',
    data: data
  })
}

// 修改港口品种供货价格信息
export function updatePriceinfo(data) {
  return request({
    url: '/bgzy/priceinfo',
    method: 'put',
    data: data
  })
}

// 删除港口品种供货价格信息
export function delPriceinfo(id) {
  return request({
    url: '/bgzy/priceinfo/' + id,
    method: 'delete'
  })
}
