/**

* 全局请求函数（基于 fetch）
  */

const BASE_URL = "https://api-v2.hkgolden.com/"; // 你的接口域名

// 超时封装
const timeout = (ms) =>
    new Promise((_, reject) =>
        setTimeout(() => reject(new Error("请求超时")), ms)
    );

export async function request(url, options = {}) {
    try {
        const res = await Promise.race([
            fetch(BASE_URL + url, {
                method: options.method || "GET",
                headers: {
                    "Content-Type": "application/json",
                    ...(options.headers || {}),
                },
                body: options.body ? JSON.stringify(options.body) : undefined,
            }),
            timeout(10000), // 10 秒超时
        ]);

        if (!res.ok) {
            throw new Error(`服务器错误：${res.status}`);
        }

        const data = await res.json();
        return { success: true, data };

    } catch (err) {
        return { success: false, message: err.message };
    }
}

// GET
export function get(url, params) {
    const query = params
        ? "?" +
        Object.keys(params)
            .map((key) => `${key}=${encodeURIComponent(params[key])}`)
            .join("&")
        : "";

    return request(url + query, { method: "GET" });
}

// POST
export function post(url, body) {
    return request(url, { method: "POST", body });
}
