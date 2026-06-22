// サイトのベースURL（オリジン + base path）を返す。
// 実アプリの getSiteUrl 相当だが、ここでは先頭セグメント前提をやめ BASE_URL 追従にしている。
// dev(base="/")        -> origin
// ghpages(base=/repo/appx/) -> origin + /repo/appx
export const buildTenantUrl = () =>
  window.location.protocol + '//' + window.location.host

export const getSiteUrl = () =>
  buildTenantUrl() + import.meta.env.BASE_URL.replace(/\/+$/, '')
