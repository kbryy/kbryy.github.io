// MSW のハンドラと同じプレフィクスで API を呼ぶためのヘルパ。
// BASE_URL は末尾 '/' を含むため、'api' をそのまま結合する。
export const apiUrl = (path: string) => `${import.meta.env.BASE_URL}api${path}`
