// サイトのベースURL（オリジン + base path）を返す。base(BASE_URL)追従。
export const buildTenantUrl = () =>
  window.location.protocol + '//' + window.location.host

export const getSiteUrl = () =>
  buildTenantUrl() + import.meta.env.BASE_URL.replace(/\/+$/, '')
